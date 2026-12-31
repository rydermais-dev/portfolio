use axum::{
    Json,
    body::Bytes,
    extract::{Path as RoutePath, Query, State},
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Redirect},
};
use image::{ImageDecoder, ImageFormat, ImageReader};
use object_store::{
    Attribute, Attributes, ObjectStore, ObjectStoreExt, PutOptions,
    aws::AmazonS3Builder,
    path::Path,
    signer::{Method, Signer},
};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use sqlx::PgPool;
use std::{
    collections::HashSet,
    env,
    io::Cursor,
    sync::{Arc, OnceLock},
    time::Duration,
};
type Error = StatusCode;
const UNAVAILABLE: Error = StatusCode::SERVICE_UNAVAILABLE;
const BAD: Error = StatusCode::BAD_REQUEST;
static SLOTS: OnceLock<Arc<tokio::sync::Semaphore>> = OnceLock::new();

#[derive(Clone, Serialize, Deserialize)]
struct Variant {
    size: u32,
    width: u32,
    height: u32,
    key: String,
    bytes: usize,
}
#[derive(Serialize)]
pub struct Media {
    id: String,
    filename: String,
    url: String,
    preview_url: String,
    variants: Vec<Variant>,
}
#[derive(Deserialize)]
pub struct UploadQuery {
    filename: String,
}

fn base() -> Result<String, Error> {
    env::var("MEDIA_PUBLIC_BASE_URL")
        .map(|s| s.trim_end_matches('/').to_owned())
        .map_err(|_| UNAVAILABLE)
}
fn store() -> Result<impl ObjectStore + Signer, Error> {
    let var = |name| env::var(name).map_err(|_| UNAVAILABLE);
    AmazonS3Builder::new()
        .with_bucket_name(var("MEDIA_BUCKET")?)
        .with_endpoint(var("MEDIA_ENDPOINT")?)
        .with_region(var("MEDIA_REGION")?)
        .with_access_key_id(var("MEDIA_ACCESS_KEY")?)
        .with_secret_access_key(var("MEDIA_SECRET_KEY")?)
        .with_virtual_hosted_style_request(true)
        .build()
        .map_err(|_| UNAVAILABLE)
}
fn valid_id(id: &str) -> bool {
    id.len() == 64
        && id
            .bytes()
            .all(|c| c.is_ascii_digit() || (b'a'..=b'f').contains(&c))
}
pub fn references<'a>(bodies: impl Iterator<Item = &'a str>) -> Result<Vec<String>, Error> {
    use pulldown_cmark::{Event, Options, Parser, Tag};
    let prefix = format!("{}/media/", base()?);
    let mut ids = HashSet::new();
    for body in bodies {
        for event in Parser::new_ext(body, Options::all()) {
            if let Event::Start(Tag::Image { dest_url, .. }) = event {
                let rest = dest_url.strip_prefix(&prefix).ok_or(BAD)?;
                let (id, size) = rest.split_once('/').ok_or(BAD)?;
                if !valid_id(id) || !["480", "960", "1600"].contains(&size) {
                    return Err(BAD);
                }
                ids.insert(id.to_owned());
            }
        }
    }
    let mut ids: Vec<_> = ids.into_iter().collect();
    ids.sort();
    Ok(ids)
}
fn optimize(data: &[u8], id: &str) -> Result<(Vec<Variant>, Vec<Vec<u8>>), Error> {
    let fmt = image::guess_format(data).map_err(|_| BAD)?;
    if !matches!(
        fmt,
        ImageFormat::Jpeg | ImageFormat::Png | ImageFormat::WebP
    ) {
        return Err(BAD);
    }
    if fmt == ImageFormat::Png
        && image::codecs::png::PngDecoder::new(Cursor::new(data))
            .map_err(|_| BAD)?
            .is_apng()
            .map_err(|_| BAD)?
    {
        return Err(BAD);
    }
    if fmt == ImageFormat::WebP
        && image::codecs::webp::WebPDecoder::new(Cursor::new(data))
            .map_err(|_| BAD)?
            .has_animation()
    {
        return Err(BAD);
    }
    let reader = ImageReader::with_format(Cursor::new(data), fmt);
    let (w, h) = reader.into_dimensions().map_err(|_| BAD)?;
    if w == 0 || h == 0 || w > 12000 || h > 12000 || u64::from(w) * u64::from(h) > 24_000_000 {
        return Err(BAD);
    }
    let mut decoder = ImageReader::with_format(Cursor::new(data), fmt)
        .into_decoder()
        .map_err(|_| BAD)?;
    let orientation = decoder.orientation().map_err(|_| BAD)?;
    let mut image = image::DynamicImage::from_decoder(decoder).map_err(|_| BAD)?;
    image.apply_orientation(orientation);
    let mut variants = Vec::new();
    let mut outputs = Vec::new();
    for size in [480u32, 960, 1600] {
        let scale = (f64::from(size) / f64::from(image.width().max(image.height()))).min(1.0);
        let width = (f64::from(image.width()) * scale).round().max(1.0) as u32;
        let height = (f64::from(image.height()) * scale).round().max(1.0) as u32;
        let resized = if scale == 1.0 {
            image.clone()
        } else {
            image.resize_exact(width, height, image::imageops::FilterType::Lanczos3)
        };
        let encoded = webp::Encoder::from_image(&resized)
            .map_err(|_| BAD)?
            .encode(82.0)
            .to_vec();
        variants.push(Variant {
            size,
            width,
            height,
            key: format!("editorial/images/{}/{}/{}.webp", &id[..2], id, size),
            bytes: encoded.len(),
        });
        outputs.push(encoded);
        if scale == 1.0 {
            break;
        }
    }
    Ok((variants, outputs))
}
type Row = (String, String, String, bool);
async fn view(row: Row) -> Result<Media, Error> {
    let (id, filename, raw, ready) = row;
    if !ready {
        return Err(UNAVAILABLE);
    }
    let variants: Vec<Variant> = serde_json::from_str(&raw).map_err(|_| UNAVAILABLE)?;
    let last = variants.last().ok_or(UNAVAILABLE)?;
    let preview_url = store()?
        .signed_url(
            Method::GET,
            &Path::from(last.key.as_str()),
            Duration::from_secs(900),
        )
        .await
        .map_err(|_| UNAVAILABLE)?
        .to_string();
    let url = format!("{}/media/{}/{}", base()?, id, last.size);
    Ok(Media {
        id,
        filename,
        url,
        preview_url,
        variants,
    })
}
pub async fn list(
    State(pool): State<PgPool>,
    headers: HeaderMap,
) -> Result<Json<Vec<Media>>, Error> {
    crate::admin::authorize(&pool, &headers).await?;
    let cleanup_pool = pool.clone();
    tokio::spawn(async move {
        let _ = cleanup_unused(&cleanup_pool).await;
    });
    let rows: Vec<Row> = sqlx::query_as("SELECT id,filename,variants::text,ready FROM editorial_media WHERE ready ORDER BY created_at DESC LIMIT 200").fetch_all(&pool).await.map_err(|_| UNAVAILABLE)?;
    let mut result = Vec::new();
    for row in rows {
        result.push(view(row).await?);
    }
    Ok(Json(result))
}
pub async fn upload(
    State(pool): State<PgPool>,
    headers: HeaderMap,
    Query(query): Query<UploadQuery>,
    data: Bytes,
) -> Result<Json<Media>, Error> {
    crate::admin::authorize(&pool, &headers).await?;
    if data.is_empty() || data.len() > 8 * 1024 * 1024 {
        return Err(BAD);
    }
    let id = hex::encode(Sha256::digest(&data));
    if let Some(row) = sqlx::query_as::<_, Row>(
        "SELECT id,filename,variants::text,ready FROM editorial_media WHERE id=$1 AND ready",
    )
    .bind(&id)
    .fetch_optional(&pool)
    .await
    .map_err(|_| UNAVAILABLE)?
    {
        return view(row).await.map(Json);
    }
    let permit = SLOTS
        .get_or_init(|| Arc::new(tokio::sync::Semaphore::new(2)))
        .clone()
        .try_acquire_owned()
        .map_err(|_| StatusCode::TOO_MANY_REQUESTS)?;
    let digest = id.clone();
    let (variants, outputs) = tokio::task::spawn_blocking(move || {
        let _permit = permit;
        optimize(&data, &digest)
    })
    .await
    .map_err(|_| UNAVAILABLE)??;
    let filename: String = query
        .filename
        .split(['/', '\\'])
        .last()
        .unwrap_or("imagem")
        .chars()
        .filter(|c| !c.is_control())
        .take(120)
        .collect();
    let raw = serde_json::to_string(&variants).map_err(|_| UNAVAILABLE)?;
    sqlx::query("INSERT INTO editorial_media(id,filename,variants,ready) VALUES($1,$2,$3::jsonb,false) ON CONFLICT(id) DO NOTHING")
        .bind(&id).bind(filename).bind(raw).execute(&pool).await.map_err(|_| UNAVAILABLE)?;
    let storage = store()?;
    for (variant, output) in variants.iter().zip(outputs) {
        let mut attributes = Attributes::new();
        attributes.insert(Attribute::ContentType, "image/webp".into());
        storage
            .put_opts(
                &Path::from(variant.key.as_str()),
                output.into(),
                PutOptions {
                    attributes,
                    ..Default::default()
                },
            )
            .await
            .map_err(|_| UNAVAILABLE)?;
    }
    sqlx::query("UPDATE editorial_media SET ready=true WHERE id=$1")
        .bind(&id)
        .execute(&pool)
        .await
        .map_err(|_| UNAVAILABLE)?;
    let row = sqlx::query_as::<_, Row>(
        "SELECT id,filename,variants::text,ready FROM editorial_media WHERE id=$1",
    )
    .bind(id)
    .fetch_one(&pool)
    .await
    .map_err(|_| UNAVAILABLE)?;
    view(row).await.map(Json)
}
pub async fn serve(
    State(pool): State<PgPool>,
    RoutePath((id, size)): RoutePath<(String, u32)>,
) -> Result<impl IntoResponse, Error> {
    if !valid_id(&id) {
        return Err(StatusCode::NOT_FOUND);
    }
    let raw: String = sqlx::query_scalar("SELECT m.variants::text FROM editorial_media m WHERE m.id=$1 AND m.ready AND EXISTS(SELECT 1 FROM editorial_post_media pm JOIN editorial_posts p ON p.slug=pm.slug WHERE pm.media_id=m.id AND p.published)")
        .bind(id).fetch_optional(&pool).await.map_err(|_| UNAVAILABLE)?.ok_or(StatusCode::NOT_FOUND)?;
    let variants: Vec<Variant> = serde_json::from_str(&raw).map_err(|_| UNAVAILABLE)?;
    let v = variants
        .iter()
        .find(|v| v.size == size)
        .ok_or(StatusCode::NOT_FOUND)?;
    let url = store()?
        .signed_url(
            Method::GET,
            &Path::from(v.key.as_str()),
            Duration::from_secs(300),
        )
        .await
        .map_err(|_| UNAVAILABLE)?;
    Ok(Redirect::temporary(url.as_str()))
}

async fn cleanup_unused(pool: &PgPool) -> Result<(), Error> {
    let mut tx = pool.begin().await.map_err(|_| UNAVAILABLE)?;
    let rows: Vec<(String,String)> = sqlx::query_as(
        "SELECT m.id,m.variants::text FROM editorial_media m WHERE m.created_at < now() - interval '7 days' AND NOT EXISTS (SELECT 1 FROM editorial_post_media pm WHERE pm.media_id=m.id) ORDER BY m.created_at LIMIT 20 FOR UPDATE OF m SKIP LOCKED"
    ).fetch_all(&mut *tx).await.map_err(|_| UNAVAILABLE)?;
    if rows.is_empty() {
        return Ok(());
    }
    let storage = store()?;
    for (id, raw) in rows {
        let variants: Vec<Variant> = serde_json::from_str(&raw).map_err(|_| UNAVAILABLE)?;
        for v in variants {
            storage
                .delete(&Path::from(v.key.as_str()))
                .await
                .map_err(|_| UNAVAILABLE)?;
        }
        sqlx::query("DELETE FROM editorial_media WHERE id=$1")
            .bind(id)
            .execute(&mut *tx)
            .await
            .map_err(|_| UNAVAILABLE)?;
    }
    tx.commit().await.map_err(|_| UNAVAILABLE)
}
