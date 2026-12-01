/* ============================================================
   electron/main.js — pembungkus desktop POS Warung
   Windows · macOS · Linux
   ============================================================ */
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const WEBSITE = 'https://github.com/';

let win = null;

/* ------------------------------------------------------------
   Jendela utama
------------------------------------------------------------ */
function createWindow() {
  win = new BrowserWindow({
    width: 440,
    height: 880,
    minWidth: 360,
    minHeight: 560,
    backgroundColor: '#0B2F6B',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    title: 'POS Warung',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  loadApp(win);

  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; });

  // link luar dibuka di browser sistem, bukan di dalam aplikasi
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
}

/* ------------------------------------------------------------
   Lokasi aplikasi web (www/):
   1. produksi  : <resources>/www   (dikirim via extraResources)
   2. cadangan  : www/ di dalam app.asar
   3. dev       : ../www di sebelah folder electron/
------------------------------------------------------------ */
function resolveWww() {
  const candidates = [];
  if (process.resourcesPath) candidates.push(path.join(process.resourcesPath, 'www'));
  candidates.push(path.join(__dirname, '..', 'www'));            // dev & asar
  for (const dir of candidates) {
    try {
      if (fs.existsSync(path.join(dir, 'index.html'))) return dir;
    } catch (e) { /* asar tidak terbaca → lanjut */ }
  }
  return candidates[0];
}

function loadApp(win) {
  const dir = resolveWww();
  const file = path.join(dir, 'index.html');
  win.loadFile(file, { query: { native: '1' } });

  win.webContents.on('did-fail-load', (_e, code, desc, url, isMainFrame) => {
    if (!isMainFrame) return;
    console.error('[POS] gagal memuat ' + url + ' (' + code + ' ' + desc + ')');
    if (win.__shownError) return;
    win.__shownError = true;
    dialog.showErrorBox(
      'POS Warung — gagal memuat aplikasi',
      'Berkas aplikasi tidak ditemukan di:\n' + dir +
      '\n\nCoba pasang ulang aplikasi. Kode: ' + code + ' ' + desc
    );
  });

  win.webContents.on('did-finish-load', () => console.log('[POS] aplikasi dimuat dari ' + dir));
}

// menu ringkas (Ctrl+P untuk cetak, Ctrl+R reload, zoom)
function buildMenu() {
  const template = [
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    {
      label: 'Aplikasi',
      submenu: [
        { label: 'Muat Ulang', accelerator: 'CmdOrCtrl+R', click: () => win && win.reload() },
        { label: 'Cetak Struk (Ctrl+P)', accelerator: 'CmdOrCtrl+P', click: () => win && win.webContents.print({ silent: false, printBackground: true }) },
        { type: 'separator' },
        { label: 'Perbesar', accelerator: 'CmdOrCtrl+Plus', click: () => win && win.webContents.setZoomLevel(win.webContents.getZoomLevel() + 0.5) },
        { label: 'Perkecil', accelerator: 'CmdOrCtrl+-', click: () => win && win.webContents.setZoomLevel(win.webContents.getZoomLevel() - 0.5) },
        { label: 'Normal', accelerator: 'CmdOrCtrl+0', click: () => win && win.webContents.setZoomLevel(0) },
        { type: 'separator' },
        { role: process.platform === 'darwin' ? 'close' : 'quit', label: 'Keluar' }
      ]
    },
    {
      label: 'Bantuan',
      submenu: [
        { label: 'Panduan Usaha', click: () => shell.openExternal(WEBSITE) },
        {
          label: 'Tentang',
          click: () => dialog.showMessageBox(win, {
            type: 'info',
            title: 'POS Warung',
            message: 'POS Warung ' + app.getVersion(),
            detail: 'Aplikasi kasir warung kopi & usaha kecil.\nBerjalan offline, data tersimpan di perangkat ini.\n\nCetak: Ctrl+P (printer 58mm / driver sistem).'
          })
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  createWindow();
  buildMenu();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('second-instance', () => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
