use axum::{
    Json, Router,
    extract::State,
    http::{StatusCode, header},
    response::{IntoResponse, Response},
    routing::get,
};
use serde::Serialize;
use sqlx::{PgPool, postgres::PgPoolOptions};
use std::{env, time::Duration};
use tokio::net::TcpListener;
use tower_http::cors::{AllowOrigin, CorsLayer};
mod admin;
mod editorial_ai;
mod media;
mod reactions;

fn local_development() -> bool {
    env::var("APP_ENV").as_deref() == Ok("development")
        && env::var_os("RAILWAY_ENVIRONMENT").is_none()
        && env::var_os("RAILWAY_PROJECT_ID").is_none()
}

#[derive(Serialize, sqlx::FromRow)]
struct News {
    slug: String,
    title: String,
    summary: String,
    url: String,
}

async fn ready(State(pool): State<PgPool>) -> StatusCode {
    match sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(&pool)
        .await
    {
        Ok(_) => StatusCode::OK,
        Err(_) => StatusCode::SERVICE_UNAVAILABLE,
    }
}

async fn news(State(pool): State<PgPool>) -> Result<Json<Vec<News>>, StatusCode> {
    sqlx::query_as(
        "SELECT slug, title, summary, url FROM news
         WHERE published_at <= now()
         ORDER BY published_at DESC, slug LIMIT 30",
    )
    .fetch_all(&pool)
    .await
    .map(Json)
    .map_err(|_| StatusCode::SERVICE_UNAVAILABLE)
}

async fn news_snapshot(State(pool): State<PgPool>) -> Response {
    let cached = sqlx::query_as::<_, (String, bool)>(
        "SELECT payload, updated_at > now() - interval '15 minutes'
         FROM news_snapshots WHERE name = 'news'",
    )
    .fetch_optional(&pool)
    .await
    .ok()
    .flatten();
    let fresh = cached.as_ref().is_some_and(|(_, fresh)| *fresh);
    let payload = if fresh {
        cached.map(|(payload, _)| payload)
    } else {
        let result = sqlx::query_as::<_, News>(
            "SELECT slug, title, summary, url FROM news
             WHERE published_at <= now() ORDER BY published_at DESC, slug LIMIT 30",
        )
        .fetch_all(&pool)
        .await;
        match result {
            Ok(items) => match serde_json::to_string(&items) {
                Ok(json) => {
                    let _ = sqlx::query(
                        "INSERT INTO news_snapshots (name, payload) VALUES ('news', $1)
                         ON CONFLICT (name) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()"
                    ).bind(&json).execute(&pool).await;
                    Some(json)
                }
                Err(_) => cached.map(|(payload, _)| payload),
            },
            Err(_) => cached.map(|(payload, _)| payload),
        }
    };
    match payload {
        Some(json) => (
            [
                (header::CONTENT_TYPE, "application/json; charset=utf-8"),
                (
                    header::CACHE_CONTROL,
                    "public, max-age=60, s-maxage=900, stale-while-revalidate=3600",
                ),
            ],
            json,
        )
            .into_response(),
        None => StatusCode::SERVICE_UNAVAILABLE.into_response(),
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    if env::var("APP_ENV").as_deref() == Ok("development") && !local_development() {
        return Err("Development mode is forbidden on Railway".into());
    }
    let database_url = env::var("DATABASE_URL")?;
    let pool = PgPoolOptions::new()
        .min_connections(0)
        .max_connections(5)
        .acquire_timeout(Duration::from_secs(3))
        .idle_timeout(Duration::from_secs(60))
        .connect_lazy(&database_url)?;
    sqlx::migrate!().run(&pool).await?;
    if env::var("EDITORIAL_WORKER").as_deref() == Ok("1")
        || env::args().any(|arg| arg == "--editorial-worker")
    {
        let result = editorial_ai::run_worker(&pool).await;
        pool.close().await;
        result.map_err(|status| format!("Editorial worker failed: {status}"))?;
        return Ok(());
    }
    admin::seed(&pool).await?;

    let port = env::var("PORT").unwrap_or_else(|_| "8080".into()).parse()?;
    let address = if local_development() {
        std::net::IpAddr::V4(std::net::Ipv4Addr::LOCALHOST)
    } else {
        std::net::IpAddr::V6(std::net::Ipv6Addr::UNSPECIFIED)
    };
    let listener = TcpListener::bind((address, port)).await?;
    let origins = if local_development() {
        AllowOrigin::predicate(|origin, _| {
            origin
                .to_str()
                .ok()
                .and_then(|s| reqwest::Url::parse(s).ok())
                .is_some_and(|url| {
                    url.scheme() == "http"
                        && matches!(url.host_str(), Some("localhost" | "127.0.0.1" | "[::1]"))
                })
        })
    } else {
        AllowOrigin::any()
    };
    let app = Router::new()
        .route("/healthz", get(|| async { StatusCode::NO_CONTENT }))
        .route("/readyz", get(ready))
        .route("/v1/news", get(news))
        .route("/v1/snapshots/news", get(news_snapshot))
        .route("/v1/posts", get(admin::public_list))
        .route(
            "/v1/posts/{slug}/reaction",
            axum::routing::post(reactions::vote),
        )
        .route(
            "/v1/posts/{slug}/reaction/status",
            axum::routing::post(reactions::status),
        )
        .route("/admin/login", axum::routing::post(admin::login))
        .route("/admin/logout", axum::routing::post(admin::logout))
        .route("/admin/posts", get(admin::list).post(admin::create))
        .route("/admin/posts/{slug}", axum::routing::put(admin::update))
        .route("/admin/token", axum::routing::put(admin::save_token))
        .route("/admin/ai/gemini", axum::routing::put(editorial_ai::save_key))
        .route("/admin/automation/example", axum::routing::post(editorial_ai::generate_example))
        .route("/internal/editorial/tick", axum::routing::post(editorial_ai::tick))
        .route("/admin/automation", get(editorial_ai::get_config).put(editorial_ai::save_config))
        .route("/admin/translate", axum::routing::post(admin::translate))
        .route(
            "/admin/translations/validate",
            axum::routing::post(admin::validate_translation),
        )
        .route(
            "/admin/translations/validate-batch",
            axum::routing::post(admin::validate_translation_batch),
        )
        .route(
            "/admin/media",
            get(media::list)
                .post(media::upload)
                .layer(axum::extract::DefaultBodyLimit::max(8 * 1024 * 1024)),
        )
        .route("/media/{id}/{size}", get(media::serve))
        .route("/dev-media/{id}/{size}", get(media::local_serve))
        .layer(axum::extract::DefaultBodyLimit::max(1_000_000))
        .layer(
            CorsLayer::new()
                .allow_origin(origins)
                .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE])
                .allow_methods([
                    axum::http::Method::GET,
                    axum::http::Method::POST,
                    axum::http::Method::PUT,
                ]),
        )
        .with_state(pool);
    println!("portfolio-api listening on port {port}");
    axum::serve(listener, app).await?;
    Ok(())
}
