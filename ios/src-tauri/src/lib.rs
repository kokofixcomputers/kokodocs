use tauri::{WebviewUrl, WebviewWindowBuilder};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      // The interface is packed inside the app (www/), so it opens with no connection; shim.js sends /api and /ws to the server.
      let w = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
        .title("KokoDocs")
        .initialization_script(include_str!("../../shim.js"));
      w.build()?;
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
