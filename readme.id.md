<p align="center">
  <a href="readme.md">English</a> | <b>Bahasa Indonesia</b>
</p>

<p align="center">
  <img src=".github/assets/saung-logo.png" alt="Saung Kampung Sawah" width="140">
</p>

<h1 align="center">LocalAgent Printer</h1>

<p align="center">
  Program di komputer kasir yang mencetak invoice dari dashboard Saung Kampung Sawah ke printer thermal.
</p>

<p align="center">
  <a href="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/releases/latest"><img alt="Rilis terbaru" src="https://img.shields.io/github/v/release/Indah-Berbagi-Foundation/LocalAgent-Printer?label=rilis&color=2e7d32"></a>
  <a href="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/actions/workflows/release.yml"><img alt="Release" src="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/actions/workflows/release.yml/badge.svg"></a>
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22_LTS-5FA04E?logo=nodedotjs&logoColor=white">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-0078D4?logo=windows&logoColor=white">
  <img alt="Printer 58 mm" src="https://img.shields.io/badge/printer-thermal_58_mm-555">
</p>

<p align="center">
  <a href="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/releases/latest"><b>⬇️ Unduh versi terbaru</b></a>
</p>

---

> [!NOTE]
> **Rencana penghentian.** Kami sedang menguji cetak langsung dari dashboard di Chrome (Web Serial API lewat Bluetooth), yang tidak membutuhkan agent ini. Bila berhasil dengan printer sungguhan, LocalAgent akan digantikan dan repo ini akan diarsipkan. Sampai saat itu, LocalAgent tetap menjadi cara cetak invoice yang didukung, dan tidak ada yang berubah untuk instalasi yang sudah berjalan.

## Cara kerja

```mermaid
sequenceDiagram
    actor K as Admin/kasir
    participant A as API
    participant L as LocalAgent (PC kasir)
    participant P as Printer thermal
    L->>A: register + AGENT_TOKEN (WebSocket)
    A-->>L: register_ok
    K->>A: Cetak Invoice di dashboard
    A->>L: gambar invoice (PNG)
    L->>P: cetak lewat port COM
```

Agent terhubung ke API lewat WebSocket. Saat admin menekan **Cetak Invoice**, API mengirim gambar invoice, lalu agent mencetaknya lewat port COM (USB-serial / Bluetooth, kertas 58 mm).

## Instalasi (Windows)

1. Install **Node.js 22 LTS** dari [nodejs.org](https://nodejs.org).
2. Pasang printer sampai muncul sebagai port COM (Device Manager → *Ports (COM & LPT)*, atau Bluetooth → *More Bluetooth options → COM Ports*). Catat nomornya, mis. `COM4`.
3. Unduh `LocalAgent-Printer-vX.Y.Z-win-x64.zip` dari [Releases](https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/releases/latest), lalu ekstrak, mis. ke `C:\SaungKpSawah\LocalAgent`.
4. Salin `.env.example` menjadi `.env`:
   ```env
   WS_URL=wss://<domain-api>
   AGENT_TOKEN=<token dari admin server>
   PRINTER_COM=COM4
   ```
   `AGENT_TOKEN` harus sama dengan `AGENT_TOKEN` di Environment server API (Dokploy). Belum ada? Buat sekali, lalu isi di kedua tempat dan restart API:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```
   `PRINTER_COM` opsional; bila kosong, agent memakai port COM terakhir yang ditemukan.
5. Klik dua kali **`start.bat`**. Jika berhasil, muncul `Connected to server` lalu `Printer registered`.

> [!WARNING]
> Simpan `AGENT_TOKEN` seperti password; siapa pun yang memegangnya bisa menerima job cetak.

> [!TIP]
> **Jalan otomatis saat login:** `Win + R` → `shell:startup` → buat shortcut ke `start.bat` di folder itu.
>
> **Update:** ekstrak zip versi baru menimpa folder lama, tetapi pertahankan `.env`.

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Restart terus saat start, atau `WebSocket error: ...` lalu `Disconnected, reconnecting...` berulang | `WS_URL` kosong/salah atau API tidak bisa diakses |
| `No COM ports found!` | Printer belum terpasang/pair, atau driver USB-serial belum ada |
| Port sibuk / access denied | Tutup aplikasi lain yang memakai port, cek `PRINTER_COM` |
| Dashboard sukses tapi tidak tercetak | Agent tidak terhubung, pastikan muncul `Connected to server` dan `Printer registered` |
| `Server error: register: token agent tidak valid` | `AGENT_TOKEN` kosong atau berbeda dengan server |
| Printer dicabut lalu tidak mau cetak | Tutup lalu jalankan ulang `start.bat` |

## Pengembangan

<details>
<summary><b>Menjalankan dari source & rilis</b></summary>

```bash
npm install
cp .env.example .env
npm run dev
```

Push ke `main` → versioning → zip Windows x64 (dengan `node_modules`) → GitHub Release. Commit pakai [Conventional Commits](https://www.conventionalcommits.org/) (`feat:` → minor, `fix:` → patch).

</details>

Tulis rancangan di [DESIGN.md](DESIGN.md) sebelum mengubah kode. Aturan lengkap di [AGENTS.md](AGENTS.md) (bahasa Inggris). Bila README ini diubah, perbarui juga [readme.md](readme.md) (bahasa Inggris) dalam perubahan yang sama.

## Lisensi

Proprietary. Hak cipta © 2024–2027 Genius Capture. Seluruh hak dilindungi. Bukan open source: memakai, menyalin, mengubah, atau mendistribusikan ulang perangkat lunak ini membutuhkan lisensi tertulis dari Genius Capture. Lihat [LICENSE](LICENSE) (bahasa Inggris).

<p align="center"><sub>Bagian dari <a href="https://github.com/Indah-Berbagi-Foundation/SaungKpSawah-API">SaungKpSawah API</a> · <a href="https://github.com/Indah-Berbagi-Foundation/SaungKpSawah-Order">SaungKpSawah Web</a></sub></p>
