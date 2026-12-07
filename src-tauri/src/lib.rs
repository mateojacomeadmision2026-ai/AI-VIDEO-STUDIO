//! CORPUS 3D — núcleo nativo (Tauri 2).
//!
//! Responsabilidades del lado Rust (mínimas, justificadas por capacidades nativas):
//!   * Base de datos SQLite local con migraciones (`store`).
//!   * Copias de seguridad y exportación de archivos al disco del usuario.
//! Todo lo demás (visor 3D, catálogo, tutor, cuestionarios) vive en el frontend y
//! se distribuye dentro del ejecutable: no hay servidores ni dependencias remotas.

mod store;

use base64::Engine;
use serde::Serialize;
use serde_json::{Map, Value};
use std::path::PathBuf;
use std::sync::Mutex;
use store::{ExecResult, Statement, Store};
use tauri::{Manager, State};

struct AppState {
    store: Mutex<Store>,
    data_dir: PathBuf,
}

type CmdResult<T> = Result<T, String>;

fn lock<'a>(s: &'a State<AppState>) -> CmdResult<std::sync::MutexGuard<'a, Store>> {
    s.store.lock().map_err(|_| "La base de datos está bloqueada".to_string())
}

#[tauri::command]
fn db_query(state: State<AppState>, sql: String, params: Vec<Value>) -> CmdResult<Vec<Map<String, Value>>> {
    lock(&state)?.query(&sql, &params).map_err(|e| e.to_string())
}

#[tauri::command]
fn db_execute(state: State<AppState>, sql: String, params: Vec<Value>) -> CmdResult<ExecResult> {
    lock(&state)?.execute(&sql, &params).map_err(|e| e.to_string())
}

#[tauri::command]
fn db_batch(state: State<AppState>, statements: Vec<Statement>) -> CmdResult<usize> {
    lock(&state)?.batch(&statements).map_err(|e| e.to_string())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DbInfo {
    path: String,
    data_dir: String,
    schema_version: i64,
    size_bytes: u64,
    app_version: String,
}

#[tauri::command]
fn db_info(app: tauri::AppHandle, state: State<AppState>) -> CmdResult<DbInfo> {
    let s = lock(&state)?;
    let size = std::fs::metadata(s.path()).map(|m| m.len()).unwrap_or(0);
    Ok(DbInfo {
        path: s.path().to_string_lossy().into(),
        data_dir: state.data_dir.to_string_lossy().into(),
        schema_version: s.schema_version().map_err(|e| e.to_string())?,
        size_bytes: size,
        app_version: app.package_info().version.to_string(),
    })
}

fn timestamp() -> String {
    chrono::Local::now().format("%Y%m%d-%H%M%S").to_string()
}

#[tauri::command]
fn backup_create(state: State<AppState>) -> CmdResult<String> {
    let dest = state.data_dir.join("backups").join(format!("corpus3d-{}.sqlite", timestamp()));
    lock(&state)?.backup_to(&dest).map_err(|e| e.to_string())?;
    Ok(dest.to_string_lossy().into())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct BackupEntry {
    name: String,
    path: String,
    size_bytes: u64,
}

#[tauri::command]
fn backup_list(state: State<AppState>) -> CmdResult<Vec<BackupEntry>> {
    let dir = state.data_dir.join("backups");
    let mut out = Vec::new();
    if let Ok(rd) = std::fs::read_dir(&dir) {
        for e in rd.flatten() {
            let p = e.path();
            if p.extension().and_then(|x| x.to_str()) == Some("sqlite") {
                out.push(BackupEntry {
                    name: e.file_name().to_string_lossy().into(),
                    path: p.to_string_lossy().into(),
                    size_bytes: e.metadata().map(|m| m.len()).unwrap_or(0),
                });
            }
        }
    }
    out.sort_by(|a, b| b.name.cmp(&a.name));
    Ok(out)
}

fn sanitize(name: &str) -> String {
    let s: String = name
        .chars()
        .map(|c| if c.is_alphanumeric() || "-_. ".contains(c) { c } else { '_' })
        .collect();
    let s = s.trim_matches('.').trim().to_string();
    if s.is_empty() { "archivo".into() } else { s }
}

fn export_dir(app: &tauri::AppHandle, sub: &str) -> CmdResult<PathBuf> {
    let base = app
        .path()
        .document_dir()
        .or_else(|_| app.path().home_dir())
        .map_err(|e| e.to_string())?;
    let dir = base.join("CORPUS 3D").join(sub);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// Escribe un archivo de texto (p. ej. exportación de progreso en JSON) en
/// Documentos/CORPUS 3D/Exportaciones y devuelve la ruta completa.
#[tauri::command]
fn export_text_file(app: tauri::AppHandle, file_name: String, contents: String) -> CmdResult<String> {
    let p = export_dir(&app, "Exportaciones")?.join(sanitize(&file_name));
    std::fs::write(&p, contents).map_err(|e| e.to_string())?;
    Ok(p.to_string_lossy().into())
}

/// Guarda una captura PNG (data URL o base64) en Documentos/CORPUS 3D/Capturas.
#[tauri::command]
fn save_screenshot(app: tauri::AppHandle, file_name: String, data: String) -> CmdResult<String> {
    let b64 = data.split_once("base64,").map(|(_, d)| d).unwrap_or(&data);
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(b64)
        .map_err(|e| format!("Imagen no válida: {e}"))?;
    let p = export_dir(&app, "Capturas")?.join(sanitize(&file_name));
    std::fs::write(&p, bytes).map_err(|e| e.to_string())?;
    Ok(p.to_string_lossy().into())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&data_dir)?;
            let store = Store::open(&data_dir.join("corpus3d.sqlite"))
                .map_err(|e| Box::<dyn std::error::Error>::from(e.to_string()))?;
            app.manage(AppState { store: Mutex::new(store), data_dir });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            db_query,
            db_execute,
            db_batch,
            db_info,
            backup_create,
            backup_list,
            export_text_file,
            save_screenshot
        ])
        .run(tauri::generate_context!())
        .expect("error al iniciar CORPUS 3D");
}
