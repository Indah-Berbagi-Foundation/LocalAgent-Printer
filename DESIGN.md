# DESIGN.md — LocalAgent Printer

Catatan desain sebelum implementasi. **Setiap perubahan kode wajib punya entri di sini sebelum kodenya ditulis** (lihat [AGENTS.md](AGENTS.md)).

- Entri terbaru di **paling atas** (di bawah bagian "Entri").
- Satu entri per perubahan/fitur. Jangan menghapus entri lama; tandai `Dibatalkan` bila tidak jadi.
- Status: `Draft` → `Disetujui` → `Dikerjakan` → `Selesai` (atau `Dibatalkan`).
- Perubahan protokol WebSocket: entri utama di `../Backend API - SaungKpSawah/DESIGN.md`, entri di sini merujuk ke ID-nya.
- ID entri: `AGENT-YYYYMMDD-<slug>`, mis. `AGENT-20261220-ws-error-handler`.

---

## Template entri lengkap

Pakai untuk fitur baru, perubahan protokol WebSocket, perubahan instalasi/konfigurasi, dependency baru, perubahan CI/rilis.

```markdown
### AGENT-YYYYMMDD-<slug> — <judul singkat>

- **Status:** Draft
- **Tanggal:** YYYY-MM-DD
- **Terkait:** BE-YYYYMMDD-<slug> / tidak ada

**Konteks / masalah**
Apa yang terjadi sekarang dan kenapa perlu diubah.

**Tujuan**
- ...

**Non-tujuan**
- ...

**Pendekatan**
Rancangan solusi dan alasannya. Alternatif yang dipertimbangkan.

**Perubahan protokol / konfigurasi**
Pesan WebSocket, variabel `.env`, langkah instalasi yang berubah — sebelum vs sesudah. Tulis "Tidak ada" bila tidak ada.

**File terdampak**
- `index.js` — apa yang berubah

**Rencana pengujian**
- `node --check index.js`
- Uji cetak: printer (58/80 mm, Bluetooth/USB), API mati/hidup, printer dicabut

**Risiko & pertanyaan terbuka**
- ...

**Hasil** (diisi setelah selesai)
Apa yang benar-benar diimplementasikan, penyimpangan dari desain, hasil uji.
```

## Template entri ringkas

Untuk perbaikan kecil yang tidak mengubah protokol maupun cara instalasi.

```markdown
### AGENT-YYYYMMDD-<slug> — <judul singkat>

- **Status:** Draft
- **Masalah:** ...
- **Perubahan:** ... (file: `index.js`)
- **Verifikasi:** ...
- **Hasil:** (diisi setelah selesai)
```

---

## Entri

### AGENT-20270101-license-proprietary — Lisensi proprietary (All Rights Reserved) milik Genius Capture

- **Status:** Selesai (belum di-commit)
- **Tanggal:** 2027-01-01
- **Latar:** keputusan user: proyek dibuat tim Genius Capture (2 orang: developer dan desainer) untuk dijual ke pihak lain, bukan open source. Lisensi sebelumnya AGPL-3.0 (open source copyleft) di `LICENSE`, dan `package.json` tidak konsisten (ISC / kosong). Frontend mungkin kelak dibuka publik untuk portofolio, tetap dengan lisensi proprietary; backend tetap private.
- **Rancangan:** `LICENSE` diganti teks proprietary "Copyright (c) <tahun> Genius Capture. All rights reserved." (tidak ada izin pakai/salin/ubah/jual tanpa perjanjian lisensi tertulis; repo yang terlihat publik tidak memberi hak pakai; komponen pihak ketiga tetap mengikuti lisensinya). `package.json`: `"license": "UNLICENSED"`, `"private": true`. Dokumentasi yang menyebut AGPL/ISC disesuaikan. Repo ini juga direncanakan diarsipkan bila cetak langsung dari browser berhasil.
- **Catatan:** versi yang pernah dipublikasikan dengan AGPL tetap AGPL bagi yang sudah mengambilnya; lisensi baru berlaku ke depan. TinyMCE (GPL-2.0-or-later) di frontend dibiarkan dulu atas keputusan user.
- **Hasil:** `LICENSE` diganti teks proprietary (Copyright (c) 2024-2027 Genius Capture); `package.json` + root `package-lock.json` `"license": "UNLICENSED"`, `"private": true`; bagian License/Lisensi di `readme.md` & `readme.id.md`; catatan lisensi di `AGENTS.md`.

### AGENT-20261229-readme — Tampilan README lebih rapi

- **Status:** Selesai (belum di-commit; working tree `main`)
- **Tanggal:** 2026-12-29
- **Terkait:** BE-20261229-readme, FE-20261229-readme
- **Perubahan:** header logo + badge (Node.js, Windows, rilis terbaru, CI), diagram alur cetak (Mermaid), langkah instalasi bernomor, troubleshooting dan pengembangan dalam `<details>`. Isi teknis tetap.
- **Hasil:** badge rilis & status workflow `release.yml` dinamis (repo publik, URL badge dicek 200), tombol unduh, diagram alur cetak dirender tanpa error, peringatan token dan tips dalam blok `[!WARNING]`/`[!TIP]`.

---

### AGENT-20261229-ws-token — Register ke API memakai `AGENT_TOKEN`

- **Status:** Selesai (belum di-commit; perubahan ada di working tree `main`, pindahkan ke branch mis. `feat/agent/security` sebelum commit)
- **Terkait:** BE-20261229-security-a (kontrak WS lengkap di sana)
- **Masalah:** siapa pun bisa register sebagai `kasir-1` dan menerima gambar invoice. API kini menolak `register` tanpa token yang cocok dengan env `AGENT_TOKEN` di server.
- **Perubahan:**
  - `index.js`: baca `AGENT_TOKEN` dari `.env`; kirim `{type:"register", printer_id:"kasir-1", token}`; log jelas bila server membalas `{type:"error"}` (mis. token salah); peringatan saat start bila `AGENT_TOKEN` kosong.
  - Tambah `ws.on("error")` dan `try/catch` di `JSON.parse` agar pesan baru dari server (mis. `error`) tidak menjatuhkan proses.
  - `.env.example`: `AGENT_TOKEN=`.
  - `readme.md`: langkah isi `AGENT_TOKEN`.
- **Verifikasi:** bersama backend lokal: token benar → menerima `print`; token salah/kosong → log error, tidak menerima `print`; `node --check index.js`.
- **Catatan instalasi:** PC kasir wajib menambah `AGENT_TOKEN` di `.env` saat update ke versi ini, bila tidak printer berhenti mencetak.
- **Hasil:** sesuai rencana, plus log `err.message || err.code` (koneksi ditolak sebelumnya mencetak pesan kosong). Uji ke backend lokal: token benar → `Connected to server` + `Printer registered`; salah/kosong → `Server error: register: token agent tidak valid` (+ peringatan saat start bila kosong); API mati → `WebSocket error: ECONNREFUSED` lalu reconnect, tidak crash. `node --check index.js` lolos. Cetak fisik belum diuji (tidak ada printer di mesin uji).

### AGENT-20261220-bat-crlf — `start.bat` selalu ber-line ending CRLF

- **Status:** Selesai (belum di-commit)
- **Masalah:** `start.bat` tersimpan dengan line ending LF dan repo belum punya `.gitattributes`. Zip rilis dibuat dari checkout di runner Windows; bila `start.bat` di zip tetap LF, `cmd.exe` bisa gagal menemukan label (`goto loop` → "The system cannot find the batch label specified"), sehingga restart otomatis rusak di PC kasir.
- **Perubahan:** tambah `.gitattributes`: `* text=auto`, `*.bat text eol=crlf`, `*.cmd text eol=crlf`; ubah `start.bat` lokal ke CRLF.
- **Verifikasi:** `git ls-files --eol start.bat` menunjukkan `w/crlf` dan atribut `eol=crlf`; `start.bat` dijalankan di `cmd` tanpa error label.
- **Hasil:** `start.bat` sekarang CRLF; `git check-attr` → `eol: crlf`. Uji `goto` label di `cmd` dengan file CRLF lolos. Zip dari runner Windows akan ikut CRLF.

### AGENT-20261220-ci-workflows-yib — Pakai reusable workflow milik YIB

- **Status:** Selesai (belum di-commit; repo `Indah-Berbagi-Foundation/ci-workflows` sudah publik)
- **Masalah:** `release.yml` bergantung pada `SuikaStudio/ci-workflows` (org lain).
- **Perubahan:** `uses:` versioning di `.github/workflows/release.yml` diganti ke `Indah-Berbagi-Foundation/ci-workflows/...@main`; rujukan di `readme.md` & `AGENTS.md` ikut diganti. Detail di BE-20261220-ci-workflows-yib.
- **Verifikasi:** YAML valid. Run nyata menunggu repo `ci-workflows` di-push (publik).
- **Hasil:** sesuai rencana.

### AGENT-20261220-release-zip — CI rilis zip Windows + `start.bat` + dokumentasi

- **Status:** Dikerjakan (file sudah dibuat, belum di-commit; menunggu rilis pertama)
- **Tanggal:** 2026-12-20
- **Terkait:** BE-20261220-cicd-dokploy

**Konteks / masalah**
Belum ada CI, paket siap pakai, maupun panduan instalasi (`readme.md` hanya "Menyusul..."). Memasang agent di PC kasir masih manual (clone + `npm install`). `.env.example` tidak sesuai kebiasaan (semua baris dikomentari).

**Tujuan**
- Setiap push ke `main`: cek → versioning → zip Windows x64 berisi `node_modules` → GitHub Release.
- `start.bat`: launcher sekali klik dengan pengecekan Node/.env dan auto-restart.
- README panduan instalasi untuk admin/kasir, AGENTS.md, DESIGN.md.

**Non-tujuan**
- Deploy ke Dokploy (agent berjalan di PC kasir).
- Memperbaiki temuan di `index.js`; dicatat sebagai kandidat entri di bawah.
- Membundel `node.exe` portabel (user tetap install Node.js 22).

**Pendekatan**
- Versioning memakai workflow reusable publik `SuikaStudio/ci-workflows/versioning.yml`, sama dengan API & web.
- Paket dibuat di `windows-latest` (`npm ci --omit=dev`) karena `sharp`/`serialport` memakai binary native per OS; zip dari Linux tidak akan jalan di Windows.
- `start.bat`: `cd /d "%~dp0"`, cek `where node`, cek `.env`, `npm ci --omit=dev` bila `node_modules` belum ada, lalu loop `node index.js` + jeda 5 detik. Loop ini juga menutupi crash saat API tidak bisa diakses (belum ada `ws.on("error")`).
- Auto-start lewat shortcut di `shell:startup` (didokumentasikan, tanpa skrip installer).

**Perubahan protokol / konfigurasi**
- `.env.example`: kini berisi `WS_URL=` dan `PRINTER_COM=` aktif (sebelumnya dikomentari). Kode tidak berubah.
- Instalasi: unduh zip dari Releases → isi `.env` → `start.bat`.

**File terdampak**
- `.github/workflows/release.yml`, `.github/workflows/pr-check.yml` — baru
- `.github/assets/saung-logo.png` — logo untuk README
- `start.bat` — baru
- `.env.example` — diperbarui
- `readme.md` — ditulis ulang; `AGENTS.md`, `DESIGN.md` — baru

**Rencana pengujian**
- Push pertama ke `main`: tag `v0.x.y` & release berisi zip terbuat.
- Ekstrak zip di PC Windows bersih + Node 22 → isi `.env` → `start.bat` → `Connected to server` → Cetak Invoice dari dashboard.

**Risiko & pertanyaan terbuka**
- Bergantung pada repo publik `SuikaStudio/ci-workflows`.
- Ukuran zip cukup besar karena `sharp` (libvips) + `node_modules`.
- Riwayat commit lama tidak memakai Conventional Commits; rilis pertama dihitung dari seluruh riwayat.

**Hasil**
- Semua file di atas sudah dibuat.
- Workflow belum dijalankan (belum di-push). `start.bat` belum diuji di PC kasir.

---

### Kandidat entri (temuan analisis 2026-12-20, belum dirancang)

Daftar ini bukan rancangan. Buat entri lengkap sebelum mengerjakan salah satunya.

- **Ketahanan koneksi**: tambah `ws.on("error")`, `JSON.parse` di dalam `try/catch`, validasi `WS_URL` saat start dengan pesan jelas.
- **Reset printer saat error**: kosongkan `device` bila open/write gagal agar job berikutnya membuka ulang port; `await` hasil `flush()` sebelum log sukses.
- **Konfigurasi via `.env`**: `PRINTER_ID` (butuh perubahan backend, lihat BE), `PRINTER_BAUD`, `PRINTER_WIDTH` (384 untuk 58 mm, 576 untuk 80 mm).
- **Auto-detect lebih cerdas** daripada "port terakhir" (filter Bluetooth/USB-serial, atau wajibkan `PRINTER_COM`).
- **Auth WebSocket** (token) — mengikuti entri backend.
- Hapus dependency `@node-escpos/usb-adapter` yang tidak dipakai; samakan lisensi `package.json` dengan `LICENSE`.
- Opsi pemasangan sebagai Windows service (NSSM/pm2) dan log ke file.
