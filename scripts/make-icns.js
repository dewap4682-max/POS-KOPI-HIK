/* ============================================================
   scripts/make-icns.js
   Membuat build/icon.icns (ikon macOS) tanpa dependensi tambahan.
   Format ICNS = header 'icns' + panjang total + beberapa blok PNG.
   Dijalankan otomatis di GitHub Actions (runner macOS) atau lokal:
       node scripts/make-icns.js
   ============================================================ */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'build', 'icon.png');       // 1024x1024 PNG transparan
const OUT = path.join(ROOT, 'build', 'icon.icns');
const TMP = path.join(ROOT, 'build', '.icns-tmp');

// tipe blok ICNS yang didukung Finder/Preview
// ic07=128 ic08=256 ic09=512 ic10=1024 ic11=32(16@2x) ic12=64 ic13=256@2x ic14=512@2x
const MAP = [
  ['ic07', 128],
  ['ic08', 256],
  ['ic09', 512],
  ['ic10', 1024],
  ['ic11', 32],
  ['ic12', 64],
  ['ic13', 256],
  ['ic14', 512]
];

function pngAtSize(size) {
  // pakai sips (macOS) kalau ada, kalau tidak pakai modul sharp-free: baca ulang
  const out = path.join(TMP, `icon_${size}.png`);
  try {
    execFileSync('sips', ['-z', String(size), String(size), SRC, '--out', out], { stdio: 'ignore' });
    return fs.readFileSync(out);
  } catch (e) {
    // fallback: pakai sharp kalau terpasang (opsional)
    try {
      const sharp = require('sharp');
      return sharp(SRC).resize(size, size).png().toBuffer();
    } catch (e2) {
      throw new Error('Butuh "sips" (macOS) atau "sharp": npm i -D sharp');
    }
  }
}

function main() {
  if (!fs.existsSync(SRC)) throw new Error('build/icon.png tidak ada');
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(TMP, { recursive: true });

  const blocks = [];
  for (const [type, size] of MAP) {
    const png = pngAtSize(size);
    const header = Buffer.alloc(8);
    header.write(type, 0, 4, 'ascii');
    header.writeUInt32BE(png.length + 8, 4);
    blocks.push(header, png);
  }

  const body = Buffer.concat(blocks);
  const head = Buffer.alloc(8);
  head.write('icns', 0, 4, 'ascii');
  head.writeUInt32BE(body.length + 8, 4);
  fs.writeFileSync(OUT, Buffer.concat([head, body]));
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('✅ build/icon.icns dibuat:', (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB');
}

main();
