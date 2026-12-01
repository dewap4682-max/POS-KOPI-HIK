/* ================================================================
   cetak.js — Cetak struk 58mm + Printer Bluetooth (ESC/POS)
   Dipakai oleh BONE KOPI POS. Tanpa library luar (vanilla JS).
   ================================================================ */

/* ---------- 1. FORMAT TEKS 58mm (32 karakter / baris) ---------- */
let PAPER_COLS = 32;

function padLine(left, right, cols = PAPER_COLS) {
  left = String(left); right = String(right);
  const space = cols - left.length - right.length;
  if (space < 1) return left.slice(0, cols - right.length - 1) + ' ' + right;
  return left + ' '.repeat(space) + right;
}
function wrapText(t, cols = PAPER_COLS) {          // pecah teks panjang jadi beberapa baris
  const words = String(t).split(/\s+/), lines = [];
  let cur = '';
  words.forEach(w => {
    if ((cur + ' ' + w).trim().length <= cols) cur = (cur ? cur + ' ' : '') + w;
    else { if (cur) lines.push(cur); cur = w; }
  });
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}
function centerText(t, cols = PAPER_COLS) {
  return wrapText(t, cols).map(l => {
    if (l.length >= cols) return l;
    return ' '.repeat(Math.floor((cols - l.length) / 2)) + l;
  }).join('\n');
}
function lineText(ch = '-', cols = PAPER_COLS) { return ch.repeat(cols); }

/* Susun teks struk 58mm dari objek transaksi */
function struk58Text(o) {
  const s = o.shop || {};
  const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const L = [];
  L.push(centerText(String(s.name || '').toUpperCase()));
  if (s.sub) L.push(centerText(String(s.sub).toUpperCase()));
  if (s.tag) L.push(centerText(s.tag));
  if (s.addr) L.push(centerText(s.addr));
  L.push(lineText('-'));
  L.push(padLine('No. Nota', o.id));
  L.push(padLine('Tanggal', (o.date || '') + ' ' + (o.time || '')));
  if (o.customer && o.customer !== '-') L.push(padLine('Pelanggan', o.customer));
  if (o.cashier) L.push(padLine('Kasir', o.cashier));
  L.push(lineText('-'));
  (o.items || []).forEach(i => {
    const nm = i.qty + 'x ' + i.name + (i.variant ? ' (' + i.variant + ')' : '');
    wrapText(nm, PAPER_COLS).forEach(l => L.push(l));
    L.push(padLine('   ' + rp(i.price), rp(i.price * i.qty)));
    if (i.note) L.push('   * ' + i.note);
  });
  L.push(lineText('-'));
  L.push(padLine('TOTAL', rp(o.total)));
  L.push(padLine('Bayar (' + (o.pay || 'Tunai') + ')', rp(o.cash)));
  L.push(padLine('Kembali', rp(o.change)));
  if (o.discount) L.push(padLine('Diskon', '-' + rp(o.discount)));
  L.push(lineText('-'));
  L.push(centerText(s.thanks || 'Terima kasih sudah mampir!'));
  if (s.footer) L.push(centerText(s.footer));
  L.push(centerText('~ ' + new Date().toLocaleString('id-ID') + ' ~'));
  L.push(''); L.push('');
  return L.join('\n');
}

/* ---------- 2. ESC/POS: teks -> byte ---------- */
const ESC = 0x1b, GS = 0x1d;
function encText(str) {                       // ASCII aman untuk printer thermal
  return Array.from(String(str)).map(ch => {
    const c = ch.codePointAt(0);
    if (c === 10) return [10];
    if (c < 128) return [c];
    return [63];                              // '?' untuk karakter non-ASCII
  }).flat();
}
function escPosBytes(text) {
  const out = [];
  out.push(ESC, 0x40);                        // init
  out.push(ESC, 0x61, 0x00);                  // align kiri
  out.push(ESC, 0x21, 0x00);                  // font normal
  out.push(...encText(text));
  out.push(10, 10, 10);
  out.push(GS, 0x56, 0x42, 0x00);             // potong kertas (feed + cut)
  return new Uint8Array(out);
}
function escPosTestBytes(nama) {
  const L = [centerText('*** TEST PRINT ***'), lineText('='),
             centerText(nama || 'BONE KOPI POS'), centerText('Printer Bluetooth OK'),
             lineText('='), '', '0123456789012345678901234567890123', ''];
  return escPosBytes(L.join('\n'));
}

/* ---------- 3. DUKUNGAN & PENYIMPANAN ---------- */
const BT = {
  dev: null,
  charsetOK: false,
  supported() { return typeof navigator !== 'undefined' && !!navigator.bluetooth; },
  async init() {
    if (!this.supported()) return false;
    try { this.charsetOK = await navigator.bluetooth.getAvailability(); } catch (e) { this.charsetOK = true; }
    return this.charsetOK;
  },
  /* Printer thermal umumnya pakai service 18f0 / ff00 / e7810a71 */
  async connect() {
    if (!this.supported()) throw new Error('Browser ini belum mendukung Web Bluetooth (pakai Chrome di Android).');
    this.dev = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [0x18f0, 0xff00, 0xffe0, 0x18f0,
        '000018f0-0000-1000-8000-00805f9b34fb',
        '0000ff00-0000-1000-8000-00805f9b34fb',
        '0000ffe0-0000-1000-8000-00805f9b34fb',
        '49535343-fe7d-4ae5-8fa9-9fafd205e455',
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2']
    });
    const server = await this.dev.gatt.connect();
    return { server, name: this.dev.name || 'Printer' };
  },
  async write(bytes) {
    if (!this.dev || !this.dev.gatt.connected) throw new Error('Printer belum terhubung.');
    const server = this.dev.gatt.connected ? this.dev.gatt : await this.dev.gatt.connect();
    const services = await server.getPrimaryServices();
    const chunk = 100;                        // kirim per 100 byte (aman untuk BLE)
    for (const svc of services) {
      let chars = [];
      try { chars = await svc.getCharacteristics(); } catch (e) { continue; }
      for (const ch of chars) {
        if (!ch.properties.write && !ch.properties.writeWithoutResponse) continue;
        for (let i = 0; i < bytes.length; i += chunk) {
          const part = bytes.slice(i, i + chunk);
          try {
            if (ch.properties.writeWithoutResponse && ch.writeValueWithoutResponse) await ch.writeValueWithoutResponse(part);
            else await ch.writeValue(part);
          } catch (err) { if (ch.properties.write) await ch.writeValue(part); }
          await new Promise(r => setTimeout(r, 40));
        }
        return true;
      }
    }
    throw new Error('Printer tidak punya jalur tulis yang cocok. Coba printer thermal BLE/SPP.');
  },
  disconnect() { try { this.dev && this.dev.gatt.connected && this.dev.gatt.disconnect(); } catch (e) {} this.dev = null; }
};

/* ---------- 4. EKSPOR: modul + global ---------- */
if (typeof window !== 'undefined') {
  window.Cetak58 = { get PAPER_COLS(){return PAPER_COLS}, set COLS(v){PAPER_COLS=v},  padLine, centerText, lineText, struk58Text, escPosBytes, escPosTestBytes, BT };
}
if (typeof module !== 'undefined') module.exports = { PAPER_COLS, padLine, centerText, lineText, struk58Text, escPosBytes };
