<p align="center">
  <img src=".github/assets/saung-logo.png" alt="Saung Kampung Sawah" width="160">
</p>

<h1 align="center">LocalAgent Printer</h1>

<p align="center">Program di komputer kasir yang mencetak invoice dari dashboard Saung Kampung Sawah ke printer thermal.</p>

**Cara kerja:** agent terhubung ke API lewat WebSocket. Saat admin menekan **Cetak Invoice**, API mengirim gambar invoice, lalu agent mencetaknya lewat port COM (USB-serial / Bluetooth, kertas 58 mm).

## Instalasi (Windows)

1. Install **Node.js 22 LTS** dari [nodejs.org](https://nodejs.org).
2. Pasang printer sampai muncul sebagai port COM (Device Manager → *Ports (COM & LPT)*, atau Bluetooth → *More Bluetooth options → COM Ports*). Catat nomornya, mis. `COM4`.
3. Unduh `LocalAgent-Printer-vX.Y.Z-win-x64.zip` dari [Releases](https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/releases/latest), lalu ekstrak, mis. ke `C:\SaungKpSawah\LocalAgent`.
4. Salin `.env.example` menjadi `.env`:
   ```env
   WS_URL=wss://<domain-api>
   PRINTER_COM=COM4
   ```
5. Klik dua kali **`start.bat`**. Jika berhasil, muncul `Connected to server`.

**Jalan otomatis saat login:** `Win + R` → `shell:startup` → buat shortcut ke `start.bat` di folder itu.

**Update:** ekstrak zip versi baru menimpa folder lama, tetapi pertahankan `.env`.

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Restart terus saat start | `WS_URL` salah atau API tidak bisa diakses |
| `No COM ports found!` | Printer belum terpasang/pair, atau driver USB-serial belum ada |
| Port sibuk / access denied | Tutup aplikasi lain yang memakai port, cek `PRINTER_COM` |
| Dashboard sukses tapi tidak tercetak | Agent tidak terhubung, pastikan muncul `Connected to server` |
| Printer dicabut lalu tidak mau cetak | Tutup lalu jalankan ulang `start.bat` |

## Pengembangan

```bash
npm install
cp .env.example .env
npm run dev
```

Push ke `main` → versioning → zip Windows x64 (dengan `node_modules`) → GitHub Release. Commit pakai Conventional Commits (`feat:` → minor, `fix:` → patch).

Tulis rancangan di [DESIGN.md](DESIGN.md) sebelum mengubah kode. Aturan lengkap di [AGENTS.md](AGENTS.md).
