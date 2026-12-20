# AGENTS.md — LocalAgent Printer

Panduan untuk agen AI (dan manusia) yang bekerja di repo ini. Baca seluruh file ini sebelum mengubah apa pun.

## ⚠️ Aturan wajib

### 1. DESIGN.md dulu, baru kode

**Dilarang menyentuh kode sebelum rancangannya ditulis di [DESIGN.md](DESIGN.md).**

"Kode" berarti semua yang bukan dokumentasi: `index.js`, `example.COM_PORT.manual.index.js`, `start.bat`, `package.json`, `package-lock.json`, `.env.example`, `.github/workflows/**`.

Alur kerja:

1. **Pahami dulu.** Baca `index.js` dan bagian terkait di file ini.
2. **Tulis entri di `DESIGN.md`** memakai template di sana, status `Draft`. Isi minimal: konteks/masalah, tujuan & non-tujuan, pendekatan, perubahan protokol WebSocket (jika ada), file terdampak, rencana pengujian, risiko.
3. **Minta persetujuan user** bila entri mengubah protokol WebSocket, cara instalasi/konfigurasi di PC kasir, menambah dependency (terutama native), mengubah CI/rilis, atau masih ada pertanyaan terbuka. Untuk perbaikan kecil yang jelas, cukup tunjukkan ringkasan entri lalu lanjut.
4. **Ubah status menjadi `Disetujui`/`Dikerjakan`, baru tulis kode.**
5. **Jika implementasi menyimpang dari desain, perbarui `DESIGN.md` dulu**, baru lanjutkan kode.
6. **Selesai:** `node --check index.js`, uji cetak bila memungkinkan, ubah status menjadi `Selesai`, isi bagian "Hasil".

Pengecualian hanya untuk perubahan murni dokumentasi (`*.md`). Perubahan "satu baris" tetap butuh entri (format ringkas).

Perubahan protokol WebSocket (`register`, `print`, auth, `printer_id`) dimiliki backend: entri utama di `../Backend API - SaungKpSawah/DESIGN.md`, entri di sini merujuk ke ID-nya.

### 2. Jangan commit otomatis

**Agen tidak boleh menjalankan `git commit`, `git push`, membuat tag, atau membuka PR** kecuali user memintanya secara eksplisit di pesan itu juga. Biarkan semua perubahan di working tree agar user meninjau dan meng-commit sendiri. Hindari juga `git add`/stage dan perintah yang mengubah riwayat tanpa izin.

## Ringkasan proyek

Program Node.js yang dipasang di **komputer kasir (Windows)** Saung Kampung Sawah. Ia membuka koneksi WebSocket keluar ke API SaungKpSawah, menerima gambar invoice, lalu mencetaknya ke printer thermal ESC/POS lewat port COM (USB-serial atau Bluetooth SPP). Tidak punya UI dan tidak di-deploy ke server.

- Node.js 22, ESM (`"type": "module"`).
- Dependency: `ws`, `@node-escpos/core`, `@node-escpos/serialport-adapter`, `serialport`, `sharp`, `dotenv`. `@node-escpos/usb-adapter` terpasang tapi **tidak dipakai**.
- Modul native (`sharp`, `serialport`) → binary berbeda per OS; paket rilis dibuat di runner Windows.

## Perintah

```bash
npm install
npm run dev          # node --watch index.js
npm start            # node index.js
node --check index.js
start.bat            # launcher Windows: cek Node & .env, npm ci bila perlu, loop auto-restart
```

Tidak ada unit test (`npm test` adalah placeholder bawaan dan selalu gagal).

## Alur di `index.js`

| Baris (±) | Perilaku |
|---|---|
| 10 | `WS_URL = process.env.WS_URL` (wajib; `undefined` → crash saat start) |
| 15–27 | `getPrinterPort()`: `SerialPort.list()`, ambil port **terakhir** |
| 30–44 | `initPrinter()`: `PRINTER_COM` atau auto-detect, `new Serial(port, { baudRate: 9600 })`, device dipakai ulang |
| 47–58 | `connect()`: WebSocket, saat `open` kirim `{ type: "register", printer_id: "kasir-1" }` |
| 60–89 | Pesan `print`: decode data URL base64 → `sharp().resize({ width: 384 })` → `Image.load` → `align("ct").raster().cut().flush()` |
| 91–94 | `close` → `setTimeout(connect, 5000)` |
| 98–102 | Tutup port saat `exit` / `SIGINT` |

## Protokol WebSocket (kontrak dengan backend)

| Arah | Pesan |
|---|---|
| Agent → API | `{ "type": "register", "printer_id": "kasir-1" }` |
| API → Agent | `{ "type": "print", "image": "data:image/png;base64,..." }` |
| API → semua klien | `NEW_ORDER`, `UPDATE_ORDER`, `USER_ORDER_UPDATED` (diabaikan agent) |

Sisi backend: `src/config/websocketserver.js` (`sendToPrinter`) dan `src/services/Invoices/InvoicesController.js` (render PNG via Puppeteer, `printer_id` juga di-hardcode `kasir-1`). Frontend tidak pernah berbicara langsung dengan agent.

## Konvensi

- Satu file utama `index.js`; pertahankan agar mudah dipasang. Pisahkan modul hanya bila ada entri DESIGN.md.
- Log ke konsol dalam bahasa Inggris singkat seperti yang sudah ada (`Connected to server`, `Printed successfully`) karena README/troubleshooting merujuk ke teks itu. Ubah README bila teks log berubah.
- Konfigurasi baru lewat `.env` + `.env.example` + contoh `.env` di langkah instalasi README.
- Dependency native baru wajib dicek bisa di-install di Windows x64 tanpa build tools.
- Commit (dilakukan user): Conventional Commits (`feat(print): ...`, `fix(ws): ...`). Versi & changelog dihitung otomatis.

## Hal yang perlu diketahui (kondisi saat ini)

- **Tidak ada `ws.on("error")`**: bila API tidak bisa diakses, event `error` tanpa listener membuat proses crash sebelum reconnect. `start.bat` menutupinya dengan loop restart.
- `JSON.parse(data)` di luar `try/catch` → pesan rusak = unhandled rejection → proses keluar.
- `printer_id` `kasir-1`, baud rate `9600`, lebar `384` px (58 mm) di-hardcode. Kertas 80 mm butuh ±576 px.
- Auto-detect memilih port COM **terakhir**, bisa salah bila ada beberapa port.
- Bila printer dicabut, `device` yang rusak tidak di-reset; perlu restart agent.
- `flush()` tidak di-`await`, jadi log `Printed successfully` muncul sebelum data benar-benar terkirim.
- WebSocket tanpa auth (lihat backend).
- `package.json` berlisensi `ISC`, sedangkan file `LICENSE` AGPL-3.0.
- `.env` lama di beberapa mesin masih berisi `PORT`/`BACKEND_URL` (tidak dipakai); yang benar `WS_URL` + `PRINTER_COM`.

## CI/CD

| Event | Workflow | Langkah |
|---|---|---|
| PR ke `main` | `pr-check.yml` | `npm ci` → `node --check index.js` |
| push `main` | `release.yml` | check → versioning (`Indah-Berbagi-Foundation/ci-workflows`) → `npm ci --omit=dev` di `windows-latest` → zip `LocalAgent-Printer-vX.Y.Z-win-x64.zip` → GitHub Release |

Isi zip: `index.js`, `package.json`, `package-lock.json`, `.env.example`, `start.bat`, `readme.md`, `LICENSE`, `node_modules/`. Belum ada branch `dev`. Tidak ada deploy ke Dokploy.
