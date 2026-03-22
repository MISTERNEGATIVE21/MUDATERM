use portable_pty::{CommandBuilder, NativePtySystem, PtySize, PtySystem};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager, State};
use std::io::{Read, Write};

#[derive(Serialize, Deserialize, Clone)]
pub struct PtyPayload {
    pub session_id: String,
    pub payload: String,
}

pub struct AppState {
    pub ptys: Mutex<HashMap<String, Box<dyn portable_pty::MasterPty + Send>>>,
}

#[tauri::command]
pub fn create_pty(
    session_id: String,
    cols: u16,
    rows: u16,
    command: String,
    args: Vec<String>,
    app_handle: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let pty_system = NativePtySystem::default();
    
    let pair = pty_system
        .openpty(PtySize {
            rows,
            cols,
            pixel_width: 0,
            pixel_height: 0,
        })
        .map_err(|e| e.to_string())?;

    let mut cmd_builder = CommandBuilder::new(&command);
    cmd_builder.args(&args);

    let _child = pair.slave.spawn_command(cmd_builder).map_err(|e| e.to_string())?;

    let reader = pair.master.try_clone_reader().map_err(|e| e.to_string())?;
    
    let session_clone = session_id.clone();
    std::thread::spawn(move || {
        let mut reader = reader;
        let mut buf = [0; 1024];
        while let Ok(n) = reader.read(&mut buf) {
            if n == 0 {
                break;
            }
            let text = String::from_utf8_lossy(&buf[..n]).to_string();
            let _ = app_handle.emit("pty-data", PtyPayload {
                session_id: session_clone.clone(),
                payload: text,
            });
        }
    });

    state.ptys.lock().unwrap().insert(session_id, pair.master);
    Ok(())
}

#[tauri::command]
pub fn write_pty(
    session_id: String,
    input: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let ptys = state.ptys.lock().unwrap();
    if let Some(master) = ptys.get(&session_id) {
        let mut writer = master.take_writer().map_err(|e| e.to_string())?;
        writer.write_all(input.as_bytes()).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
pub fn resize_pty(
    session_id: String,
    cols: u16,
    rows: u16,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let ptys = state.ptys.lock().unwrap();
    if let Some(master) = ptys.get(&session_id) {
        master
            .resize(PtySize {
                rows,
                cols,
                pixel_width: 0,
                pixel_height: 0,
            })
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
pub fn close_pty(
    session_id: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let mut ptys = state.ptys.lock().unwrap();
    if let Some(_) = ptys.remove(&session_id) {
        // master is dropped, which sends SIGHUP to the slave and kills the process
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_sql::Builder::default().build())
        .manage(AppState {
            ptys: Mutex::new(HashMap::new()),
        })
        .invoke_handler(tauri::generate_handler![create_pty, write_pty, resize_pty, close_pty])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
