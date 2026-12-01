# 📘 Panduan untuk Pelaku Usaha — BONE KOPI POS

Panduan praktis memakai & membagikan aplikasi ini ke warung lain, plus cara memperbaruinya.

---

## 1. Apa keunggulan untuk usaha lain?
| Keunggulan | Artinya bagi pemilik warung |
|---|---|
| **PWA — tidak perlu Play Store** | Cukup buka link, tekan "Install", muncul ikon di layar HP seperti aplikasi biasa |
| **Ringan & offline** | Jalan tanpa internet setelah dibuka sekali (data lokal di HP) |
| **Bisa diganti identitasnya** | Nama warung, logo (upload foto), tagline, warna tema, ucapan struk — semua dari dalam aplikasi |
| **Menu & harga fleksibel** | 13 menu contoh, bisa tambah/hapus/ubah, harga bisa ditulis `7K` |
| **Siap printer thermal 58mm** | Cetak via dialog print atau **Bluetooth ESC/POS** (Chrome Android) |
| **Pembukuan sederhana** | Omzet, pengeluaran, saldo, menu terlaris, nomor nota otomatis |
| **Tanpa biaya server** | Bisa di-host gratis (Netlify/Vercel/GitHub Pages/Cloudflare Pages) |

---

## 2. Cara memasang untuk 1 warung (pemilik warung)
1. Pemilik membuka **link aplikasi** di **Chrome Android**.
2. Tekan tombol **⬇️ Install** di kanan atas (atau menu ⋮ → "Instal aplikasi").
3. Buka aplikasi dari ikon di layar utama.
4. Masuk tab **🏪 Toko** → isi:
   - Nama warung & nama pendamping & tagline
   - Logo (upload foto / emoji / inisial)
   - Nama kasir
   - Ucapan di struk
   - Format harga (7K / Rp 7K / Rp 7.000)
5. Tab **☕ Menu** → sesuaikan menu & harga warungnya.
6. Tab **🏪 Toko → 💾 Backup** → simpan file cadangan (kirim ke WhatsApp diri sendiri / Google Drive).

> ⚠️ **Tanpa langganan apa pun.** Data tersimpan di HP masing-masing warung.

---

## 3. Cara memperbarui aplikasi (paling ditanyakan)
### A. Otomatis (disarankan)
- Aplikasi sudah memakai **service worker network-first**: setiap kali dibuka dengan internet, ia mengambil `index.html` terbaru dari server.
- Ada juga pengecekan otomatis tiap 6 jam dan saat aplikasi dibuka kembali.
- Jika ada versi baru, muncul **banner hijau** di bawah: **“🔄 Versi baru tersedia — Perbarui”**. Tekan **Perbarui** → aplikasi memuat ulang versi baru.
- Data (nota, pengeluaran, menu, setelan) **tidak hilang** karena tersimpan di localStorage, bukan di cache.

### B. Manual (kalau banner tidak muncul)
1. Buka **🏪 Toko → 🔄 Versi & Update**
2. Lihat **Versi terpasang** (mis. `v2.0`)
3. Tekan **🔄 Cek Update**
   - `✅ Sudah versi terbaru` → tidak ada yang perlu dilakukan
   - `Versi server vX tersedia` → tekan **Perbarui** pada banner hijau
4. Jika masih membandel: tutup aplikasi → buka lagi → tarik-refresh (pull to refresh).

### C. Untuk pemilik/developer yang mengelola server
1. Ubah file di hosting (Netlify/Vercel/GitHub Pages).
2. **Naikkan versi** di dua tempat:
   - `index.html` → `const APP_VERSION='v2.1';`
   - `sw.js` → `const CACHE_VERSION='bonekopi-v22';`
3. Deploy. Semua HP pengguna akan mendapat banner "Versi baru tersedia" saat online.
4. Tidak perlu menyuruh pengguna install ulang.

---

## 4. Cara membagikan ke warung lain (skala banyak)
Pilih salah satu model:

### Model A — Satu aplikasi, tiap warung atur sendiri (paling mudah, gratis)
- Bagikan **satu link** ke banyak warung.
- Tiap warung mengisi nama, logo, menu, harga sendiri lewat tab **Toko** & **Menu**.
- Data tiap warung terpisah otomatis (tersimpan di HP masing-masing).
- Cocok untuk komunitas UMKM / koperasi / pendampingan usaha.

### Model B — Satu warung satu alamat (lebih rapi, tetap gratis)
- **Fork/duplikat** folder `bone-kopi-pos` per warung di GitHub.
- Deploy tiap duplikat ke Netlify/Vercel → dapat link berbeda (mis. `warung-sari.netlify.app`).
- Bisa ganti nama & logo bawaan di `index.html` (`DEFAULT_SHOP`) supaya langsung sesuai warungnya.

### Model C — Jadikan produk berlangganan (kalau mau dikomersialkan)
- Butuh **backend** (login per warung, database, lisensi) — di luar cakupan PWA ini.
- Fitur yang perlu ditambah: akun pengguna, sinkronisasi cloud, pembatasan lisensi, dashboard admin.

---

## 5. Deployment cepat (gratis, https = syarat Bluetooth printer)
### Netlify (paling simpel, tanpa terminal)
1. Buat akun gratis di [netlify.com](https://netlify.com)
2. Menu **Sites → Add new site → Deploy manually**
3. **Tarik (drag & drop)** seluruh isi folder `bone-kopi-pos` ke area upload
4. Dapat link `https://xxxx.netlify.app` → bagikan ke warung
5. Setiap update: drag & drop lagi (atau hubungkan ke GitHub agar otomatis)

### GitHub Pages
1. Upload isi folder ke repository GitHub (public)
2. **Settings → Pages → Deploy from branch → main /root**
3. Link: `https://username.github.io/nama-repo/`
4. Update: commit file baru → tunggu 1–2 menit

### Vercel / Cloudflare Pages
Sama seperti Netlify: hubungkan repo atau upload, otomatis https.

> 🔒 **Penting:** tombol **Bluetooth printer** hanya aktif di **https** (atau localhost). Link gratis di atas sudah https.

---

## 6. Backup & pindah HP (wajib diajarkan ke pengguna)
- **Backup:** 🏪 Toko → 💾 Backup → file `.json` terunduh (kirim ke WhatsApp/Drive).
- **Restore:** di HP baru → install aplikasi → 🏪 Toko → 💾 Restore → pilih file backup.
- Semua nota, pengeluaran, menu, setelan, nama kasir ikut pindah.
- Anjurkan backup **setiap tutup toko / tiap minggu**.
- ⚠️ Menghapus data browser / "clear storage" akan menghapus data jika belum dibackup.

---

## 7. Checklist sebelum diserahkan ke warung
- [ ] Deploy ke hosting https (Netlify/GitHub Pages)
- [ ] Buka di Chrome Android → Install → cek ikon muncul
- [ ] Isi nama warung, logo, tagline, ucapan struk
- [ ] Sesuaikan menu & harga
- [ ] Tambah nama kasir
- [ ] Tes 1 transaksi → struk 58mm tercetak benar
- [ ] Tes printer Bluetooth (kalau ada printer thermal)
- [ ] Tes mode pesawat (offline) → aplikasi tetap terbuka
- [ ] Ajarkan Backup → beri contoh file backup
- [ ] Beri panduan singkat 1 halaman (bisa dicetak)

---

## 8. Pertanyaan umum
**Apakah data warung tercampur dengan warung lain?**
Tidak. Data disimpan di HP masing-masing (localStorage), tidak ada server pusat.

**Kalau HP hilang?**
Data hilang kecuali ada file backup. Karena itu Backup rutin penting.

**Bisa dipakai di iPhone?**
Bisa dibuka & di-install (Safari → Share → Add to Home Screen), **kecuali** cetak Bluetooth — Web Bluetooth belum ada di iOS. Cetak via dialog print tetap bisa.

**Butuh internet terus?**
Tidak. Internet hanya untuk update & install pertama.

**Kalau update, apakah nota lama hilang?**
Tidak. Update hanya mengganti file aplikasi, bukan data.

**Bisa dipakai 2 HP sekaligus untuk 1 warung?**
Bisa, tapi datanya terpisah (belum ada sinkronisasi cloud). Untuk satu warung sebaiknya satu HP kasir.
