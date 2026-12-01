# ☕ POS Warung — Installer Lintas Platform

Aplikasi kasir warung kopi & usaha kecil. Satu basis kode web (PWA), dibungkus menjadi
**aplikasi native** untuk Android, iOS, Windows, macOS, dan Linux.

> 🌐 **Web / PWA**: bisa langsung dibuka & di-install dari browser (GitHub Pages — otomatis aktif)
> 📦 **Installer native**: dibangun otomatis oleh GitHub Actions, tanpa perlu komputer developer.

---

## 🚀 Cara Mendapatkan Installer (tanpa install apa pun)

1. Upload repo ini ke GitHub
2. Buka tab **Actions** → pilih **“Build Installer Lintas Platform”** → **Run workflow**
3. Tunggu ±5–10 menit
4. Buka halaman run tersebut → bagian **Artifacts**, unduh:

| Artifact | Isi |
|---|---|
| `installer-windows` | `.exe` (installer NSIS + versi portable) |
| `installer-macos` | `.dmg` + `.zip` (Intel & Apple Silicon) |
| `installer-linux` | `.AppImage` + `.deb` |
| `installer-android` | `.apk` (langsung pasang) + `.aab` |
| `pwa-web` | folder web siap deploy |

### Mau jadi 1 halaman rilis yang rapi?
Buat tag versi:
```bash
git tag v1.0.0
git push origin v1.0.0
```
Semua installer otomatis digabung ke **Releases** dengan tabel cara pasang.

---

## ✅ Sudah Diuji di Sini (bukan sekadar teori)

| Yang diuji | Hasil |
|---|---|
| Build Electron Linux (`--linux dir`) | ✅ aplikasi terbuka, memuat POS |
| Installer nyata `.AppImage` + `.deb` | ✅ terbangun (110 MB / 78 MB), metadata paket benar |
| Transaksi di aplikasi native | ✅ 13 kartu menu, keranjang, bayar → nota `01-011226` total Rp 7.000 tersimpan |
| Struk 58mm di app native | ✅ teks `WARUNG SAYA / No. Nota 01-011226 / Kasir Kasir 1` |
| Error console | ✅ `errors: []` |
| Service worker di mode native | ✅ otomatis nonaktif (tidak bentrok dengan `file://`) |

![Aplikasi desktop](docs/desktop-app.png)

> Windows & macOS tidak bisa dibangun dari sandbox Linux (butuh wine/Xcode),
> tetapi konfigurasinya sudah lengkap dan dibangun di GitHub Actions (runner Windows & macOS asli).

## ⚙️ Sudah Dikonfigurasi untuk Repo Ini

Semua metadata sudah diarahkan ke **`dewap4682-max/POS-KOPI-HIK`**:

| Field | Nilai |
|---|---|
| `homepage` | https://github.com/dewap4682-max/POS-KOPI-HIK |
| `repository` | https://github.com/dewap4682-max/POS-KOPI-HIK.git |
| `build.linux.maintainer` | dewap4682-max (wajib untuk paket `.deb`) |
| Bundle ID (`appId`) | `id.poswarung.app` — ubah di `capacitor.config.json` bila mau |

Tidak ada yang perlu diedit lagi — langsung upload.

## 📥 Tabel Pemasangan

| Perangkat | File | Cara pasang |
|---|---|---|
| **Windows 10/11** | `POS-Warung-*-Windows-x64.exe` | klik 2× → Next → Selesai. Shortcut muncul di Desktop & Start Menu |
| **macOS** (Intel / M1–M4) | `POS-Warung-*-macOS-*.dmg` | buka → seret **POS Warung** ke Applications |
| **Linux** | `.AppImage` / `.deb` | AppImage: `chmod +x` lalu klik 2× · deb: `sudo dpkg -i *.deb` |
| **Android** | `POS-Warung-Android.apk` | izinkan “sumber tidak dikenal” → pasang |
| **iPhone / iPad** | — | buka link GitHub Pages → Safari → **Bagikan → Tambahkan ke Layar Utama** |
| **Windows/macOS (tanpa install)** | link GitHub Pages | Edge/Chrome → ikon **Install** di address bar |

> ⚠️ **macOS:** belum ditandatangani Apple (butuh akun developer $99/tahun).
> Saat pertama dibuka: **klik kanan → Open**, atau jalankan
> `xattr -cr "/Applications/POS Warung.app"`.
>
> ⚠️ **Android:** APK ini bertanda *debug* — aman untuk dipakai sendiri.
> Untuk Play Store, buat keystore lalu build `bundleRelease`.

---

## 🗂 Struktur Repo

```
pos-warung/
├── www/                     ← aplikasi web (PWA) — SATU-SATUNYA sumber kode
│   ├── index.html           (kasir, riwayat, menu, toko, struk 58mm)
│   ├── cetak.js             (struk teks + ESC/POS + Bluetooth)
│   ├── sw.js                (service worker, update otomatis)
│   ├── manifest.json        (13 ikon, 3 shortcut)
│   ├── icon-*.png           (48–1024 px, maskable, transparan)
│   ├── icons/{ios,win,mac}/ (ikon khusus per sistem)
│   └── splash/              (10 splash screen)
├── electron/
│   └── main.js              ← pembungkus desktop (Windows/macOS/Linux)
├── build/                   ← ikon build: icon.ico, icon.png, icons/ (Linux)
├── assets/                  ← sumber ikon & splash untuk generator Capacitor
├── capacitor.config.json    ← konfigurasi Android & iOS
├── package.json             ← skrip build + konfigurasi electron-builder
├── scripts/make-icns.js     ← pembuat ikon macOS .icns
└── .github/workflows/
    ├── build-installers.yml ← Windows + macOS + Linux + Android + Release
    └── deploy-pages.yml     ← publikasi PWA ke GitHub Pages
```

---

## 🔧 Build Manual di Komputer Sendiri

```bash
npm install

# Desktop
npm run electron:start                      # coba langsung
npm run dist:win                            # → dist/*.exe
npm run dist:mac                            # → dist/*.dmg (butuh macOS)
npm run dist:linux                          # → dist/*.AppImage, *.deb

# Android
npm run cap:android
npx cap open android                        # Android Studio → Run / Build APK

# iOS (butuh Mac + Xcode)
npm run cap:ios
npx cap open ios
```

Mengubah aplikasi: edit `www/` saja → jalankan `npm run cap:sync` untuk Android/iOS,
dan `npm run dist:*` untuk desktop. **Tidak ada kode yang terduplikasi.**

---

## 📱 Catatan Cetak Struk per Platform

| Platform | Printer 58mm | Keterangan |
|---|---|---|
| Android (PWA/Chrome) | ✅ Bluetooth langsung | Web Bluetooth didukung |
| Android (APK) | 🖨️ dialog print / plugin BT | WebView tidak punya Web Bluetooth |
| iOS (PWA & native) | 🖨️ AirPrint | iOS tidak mendukung Web Bluetooth |
| Windows / macOS / Linux | ✅ driver printer | printer thermal dikenali sebagai printer sistem, `Ctrl+P` |

Izin Bluetooth Android sudah otomatis disuntikkan ke `AndroidManifest.xml` oleh workflow.

---

## 🔐 Data & Privasi
- 100% offline, tidak ada server, tidak ada akun
- Data tersimpan di perangkat (localStorage)
- Cadangkan dari tab **Toko → Cadangkan Data** (file JSON) sebelum ganti perangkat

## 🩺 Troubleshooting

| Masalah | Solusi |
|---|---|
| Actions gagal di job `macos` | Runner macOS kadang antre lama — jalankan ulang |
| `.exe` diblokir SmartScreen | Normal untuk aplikasi tanpa sertifikat; klik *More info → Run anyway* |
| APK “App not installed” | Hapus versi lama dulu (beda tanda tangan) |
| Ikon Android masih default | Jalankan `npm run assets` lalu build ulang |
| Halaman putih di Electron | Pastikan folder `www/` ikut ter-package (`build.files` sudah mengatur) |

## Lisensi
MIT — bebas dipakai, diubah, dan dijual kembali.
