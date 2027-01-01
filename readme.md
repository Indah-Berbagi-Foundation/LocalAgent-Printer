<p align="center">
  <b>English</b> | <a href="readme.id.md">Bahasa Indonesia</a>
</p>

<p align="center">
  <img src=".github/assets/saung-logo.png" alt="Saung Kampung Sawah" width="140">
</p>

<h1 align="center">LocalAgent Printer</h1>

<p align="center">
  A program on the cashier computer that prints invoices from the Saung Kampung Sawah dashboard on a thermal printer.
</p>

<p align="center">
  <a href="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Indah-Berbagi-Foundation/LocalAgent-Printer?label=release&color=2e7d32"></a>
  <a href="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/actions/workflows/release.yml"><img alt="Release" src="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/actions/workflows/release.yml/badge.svg"></a>
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22_LTS-5FA04E?logo=nodedotjs&logoColor=white">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-0078D4?logo=windows&logoColor=white">
  <img alt="Printer 58 mm" src="https://img.shields.io/badge/printer-thermal_58_mm-555">
</p>

<p align="center">
  <a href="https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/releases/latest"><b>⬇️ Download the latest version</b></a>
</p>

---

> [!NOTE]
> **Planned retirement.** We are testing direct printing from the dashboard in Chrome (Web Serial API over Bluetooth), which would not need this agent. If that works with real printers, LocalAgent will be replaced and this repository will be archived. Until then, LocalAgent is still the supported way to print invoices, and nothing changes for existing installations.

## How it works

```mermaid
sequenceDiagram
    actor K as Admin/cashier
    participant A as API
    participant L as LocalAgent (cashier PC)
    participant P as Thermal printer
    L->>A: register + AGENT_TOKEN (WebSocket)
    A-->>L: register_ok
    K->>A: Print Invoice in the dashboard
    A->>L: invoice image (PNG)
    L->>P: print through the COM port
```

The agent connects to the API over WebSocket. When an admin presses **Print Invoice**, the API sends the invoice image and the agent prints it through a COM port (USB-serial / Bluetooth, 58 mm paper).

## Installation (Windows)

1. Install **Node.js 22 LTS** from [nodejs.org](https://nodejs.org).
2. Set up the printer until it shows up as a COM port (Device Manager → *Ports (COM & LPT)*, or Bluetooth → *More Bluetooth options → COM Ports*). Note the number, e.g. `COM4`.
3. Download `LocalAgent-Printer-vX.Y.Z-win-x64.zip` from [Releases](https://github.com/Indah-Berbagi-Foundation/LocalAgent-Printer/releases/latest) and extract it, e.g. to `C:\SaungKpSawah\LocalAgent`.
4. Copy `.env.example` to `.env`:
   ```env
   WS_URL=wss://<api-domain>
   AGENT_TOKEN=<token from the server admin>
   PRINTER_COM=COM4
   ```
   `AGENT_TOKEN` must equal `AGENT_TOKEN` in the API server Environment (Dokploy). Don't have one yet? Create it once, put it in both places, and restart the API:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```
   `PRINTER_COM` is optional; when empty, the agent picks the last COM port it finds.
5. Double-click **`start.bat`**. On success you will see `Connected to server` followed by `Printer registered`.

> [!WARNING]
> Keep `AGENT_TOKEN` like a password; anyone who has it can receive print jobs.

> [!TIP]
> **Start automatically at login:** `Win + R` → `shell:startup` → create a shortcut to `start.bat` in that folder.
>
> **Update:** extract the new zip over the old folder, but keep your `.env`.

## Troubleshooting

| Problem | Solution |
|---|---|
| Keeps restarting at start, or `WebSocket error: ...` then `Disconnected, reconnecting...` over and over | `WS_URL` is empty or wrong, or the API cannot be reached |
| `No COM ports found!` | The printer is not connected/paired, or the USB-serial driver is missing |
| Port busy / access denied | Close other applications using the port, check `PRINTER_COM` |
| The dashboard reports success but nothing prints | The agent is not connected; make sure `Connected to server` and `Printer registered` appear |
| `Server error: register: token agent tidak valid` | `AGENT_TOKEN` is empty or differs from the server |
| The printer was unplugged and no longer prints | Close and run `start.bat` again |

## Development

<details>
<summary><b>Running from source & releases</b></summary>

```bash
npm install
cp .env.example .env
npm run dev
```

Push to `main` → versioning → Windows x64 zip (with `node_modules`) → GitHub Release. Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:` → minor, `fix:` → patch).

</details>

Write the design in [DESIGN.md](DESIGN.md) (Indonesian) before changing code. Full rules are in [AGENTS.md](AGENTS.md). When you change this README, update [readme.id.md](readme.id.md) in the same change.

## License

Proprietary. Copyright © 2024–2027 Genius Capture. All rights reserved. Not open source: using, copying, modifying or redistributing this software requires a written license from Genius Capture. See [LICENSE](LICENSE).

<p align="center"><sub>Part of <a href="https://github.com/Indah-Berbagi-Foundation/SaungKpSawah-API">SaungKpSawah API</a> · <a href="https://github.com/Indah-Berbagi-Foundation/SaungKpSawah-Order">SaungKpSawah Web</a></sub></p>
