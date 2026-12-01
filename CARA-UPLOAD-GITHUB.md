# 🚀 Upload ke GitHub — 5 Menit, Dapat Semua Installer

## A. Cara cepat (lewat web, tanpa Git)

1. Buka **https://github.com/new**
2. Repo **sudah ada**: `dewap4682-max/POS-KOPI-HIK` (kosong) → langsung upload ke situ
3. Buka repo kosong itu → klik **“uploading an existing file”**
4. **Seret semua isi folder `pos-warung/`** (bukan foldernya — isinya) ke halaman itu
   > Penting: folder `.github/` ikut terkirim. Kalau tersembunyi, aktifkan
   > “Show hidden files” di file manager. Bila tidak ikut, workflow tidak muncul.
5. Klik **Commit changes**

## B. Cara Git (lebih rapi)

```bash
cd pos-warung
git init
git add .
git commit -m "POS Warung — installer lintas platform"
git branch -M main
git remote add origin https://github.com/dewap4682-max/POS-KOPI-HIK.git
git push -u origin main
```

## C. Ambil installer-nya

1. Buka tab **Actions** di repo
2. Klik workflow **“Build Installer Lintas Platform”**
3. Tombol **Run workflow** ▸ **Run workflow** (branch `main`)
4. Tunggu ±8–12 menit (job macOS paling lama)
5. Buka run yang selesai → scroll ke bawah → **Artifacts**:

   | Artifact | Isi |
   |---|---|
   | `installer-windows` | `.exe` installer + portable |
   | `installer-macos` | `.dmg` + `.zip` (Intel & Apple Silicon) |
   | `installer-linux` | `.AppImage` + `.deb` |
   | `installer-android` | `.apk` + `.aab` |
   | `pwa-web` | folder web untuk Pages/Netlify |

## D. Bikin halaman Release (opsional, lebih enak dibagikan)

```bash
git tag v1.0.0
git push origin v1.0.0
```
Semua installer otomatis digabung ke **Releases** dengan tabel cara pasang.

## E. Aktifkan web/PWA (GitHub Pages)

1. Repo → **Settings** → **Pages**
2. Source: **GitHub Actions**
3. Setelah workflow “Deploy PWA ke GitHub Pages” jalan, aplikasi bisa dibuka di
   `https://dewap4682-max.github.io/POS-KOPI-HIK/`
4. Di HP: Chrome → menu → **Install app** · iPhone: Safari → **Bagikan → Tambahkan ke Layar Utama**

## F. Kalau ada yang gagal

| Gejala | Penyebab & solusi |
|---|---|
| Tab Actions kosong | folder `.github/` tidak terupload → upload ulang |
| Job `windows` gagal di NSIS | biasanya sementara, klik **Re-run failed jobs** |
| Job `android` gagal di `cap add android` | pastikan `capacitor.config.json` ada di root repo |
| Release tidak terbentuk | Release hanya jalan bila memakai **tag `v*`** |
| macOS “app is damaged” | belum ditandatangani Apple → `xattr -cr "/Applications/POS Warung.app"` |
