use axum::{
    Json,
    extract::{Path, State},
    http::{HeaderMap, StatusCode, header},
    response::{IntoResponse, Response},
};
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::Sha256;
use sqlx::PgPool;
use std::{collections::BTreeMap, env, net::IpAddr};

type Error = StatusCode;
const KINDS: [&str; 9] = [
    "like",
    "useful",
    "insightful",
    "exciting",
    "love",
    "laugh",
    "wow",
    "brilliant",
    "curious",
];

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct StatusInput {
    visitor: String,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct VoteInput {
    visitor: String,
    kind: String,
    turnstile_token: String,
}

#[derive(Serialize)]
pub struct ReactionState {
    counts: BTreeMap<String, i64>,
    kind: Option<String>,
}

fn digest(domain: &str, value: &str) -> Result<String, Error> {
    let key = env::var("ADMIN_ENCRYPTION_KEY").map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    let mut mac = Hmac::<Sha256>::new_from_slice(key.as_bytes())
        .map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    mac.update(domain.as_bytes());
    mac.update(&[0]);
    mac.update(value.as_bytes());
    Ok(hex::encode(mac.finalize().into_bytes()))
}

fn visitor_hash(visitor: &str) -> Result<String, Error> {
    if visitor.len() != 64
        || !visitor
            .bytes()
            .all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase())
    {
        return Err(StatusCode::BAD_REQUEST);
    }
    digest("reaction-visitor", visitor)
}

async fn state(pool: &PgPool, slug: &str, visitor: &str) -> Result<ReactionState, Error> {
    if slug.len() > 160 {
        return Err(StatusCode::NOT_FOUND);
    }
    let exists: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM editorial_posts WHERE slug=$1 AND published)",
    )
    .bind(slug)
    .fetch_one(pool)
    .await
    .map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    if !exists {
        return Err(StatusCode::NOT_FOUND);
    }
    let rows: Vec<(String, i64)> =
        sqlx::query_as("SELECT kind,count(*) FROM editorial_reactions WHERE slug=$1 GROUP BY kind")
            .bind(slug)
            .fetch_all(pool)
            .await
            .map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    let kind = sqlx::query_scalar(
        "SELECT kind FROM editorial_reactions WHERE slug=$1 AND visitor_hash=$2",
    )
    .bind(slug)
    .bind(visitor)
    .fetch_optional(pool)
    .await
    .map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    Ok(ReactionState {
        counts: rows.into_iter().collect(),
        kind,
    })
}

fn response(value: ReactionState) -> Response {
    ([(header::CACHE_CONTROL, "private, no-store")], Json(value)).into_response()
}

pub async fn status(
    State(pool): State<PgPool>,
    Path(slug): Path<String>,
    Json(input): Json<StatusInput>,
) -> Result<Response, Error> {
    Ok(response(
        state(&pool, &slug, &visitor_hash(&input.visitor)?).await?,
    ))
}

async fn limit(pool: &PgPool, identity: &str, max: i32) -> Result<(), Error> {
    let attempts: i32 = sqlx::query_scalar(
        "INSERT INTO reaction_limits(identity,bucket,attempts)
         VALUES($1,floor(extract(epoch from now()) / 600)::bigint,1)
         ON CONFLICT(identity,bucket) DO UPDATE SET attempts=LEAST(reaction_limits.attempts+1,10000)
         RETURNING attempts",
    )
    .bind(identity)
    .fetch_one(pool)
    .await
    .map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    if attempts > max {
        return Err(StatusCode::TOO_MANY_REQUESTS);
    }
    Ok(())
}

pub async fn vote(
    State(pool): State<PgPool>,
    Path(slug): Path<String>,
    headers: HeaderMap,
    Json(input): Json<VoteInput>,
) -> Result<Response, Error> {
    let visitor = visitor_hash(&input.visitor)?;
    if !KINDS.contains(&input.kind.as_str()) {
        return Err(StatusCode::BAD_REQUEST);
    }
    let ip: IpAddr = headers
        .get("x-real-ip")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.parse().ok())
        .or_else(|| crate::local_development().then_some(IpAddr::V4(std::net::Ipv4Addr::LOCALHOST)))
        .ok_or(StatusCode::SERVICE_UNAVAILABLE)?;
    limit(&pool, "global", 3000).await?;
    limit(&pool, &digest("reaction-ip", &ip.to_string())?, 60).await?;
    sqlx::query("DELETE FROM reaction_limits WHERE bucket < floor(extract(epoch from now()) / 600)::bigint - 144")
        .execute(&pool).await.map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    crate::admin::verify_turnstile(&input.turnstile_token, ip, "post_reaction").await?;
    let result = sqlx::query(
        "INSERT INTO editorial_reactions(slug,visitor_hash,kind)
         SELECT slug,$2,$3 FROM editorial_posts WHERE slug=$1 AND published
         ON CONFLICT(slug,visitor_hash) DO UPDATE SET kind=EXCLUDED.kind,updated_at=now()",
    )
    .bind(&slug)
    .bind(&visitor)
    .bind(&input.kind)
    .execute(&pool)
    .await
    .map_err(|_| StatusCode::SERVICE_UNAVAILABLE)?;
    if result.rows_affected() == 0 {
        return Err(StatusCode::NOT_FOUND);
    }
    Ok(response(state(&pool, &slug, &visitor).await?))
}
