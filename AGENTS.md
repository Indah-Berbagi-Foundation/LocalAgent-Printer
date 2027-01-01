# AGENTS.md — LocalAgent Printer

Guide for AI agents (and humans) working in this repo. Read the whole file before changing anything.

> [!NOTE]
> **Planned retirement.** `../Frontend - SaungKpSawah/tools/printer-test/index.html` tests printing directly from Chrome via the Web Serial API (Bluetooth SPP; Chrome desktop 117+, Android 137+), without this agent. It has not been tested with real hardware yet. If it works, the dashboard will print directly from the cashier tablet/PC, LocalAgent will be retired, and this repository will be archived on GitHub. Until then this agent is still the supported way to print: keep it working, and avoid large new features here without a DESIGN.md entry that takes the retirement plan into account.

## ⚠️ Mandatory rules

### 1. DESIGN.md first, then code

**Do not touch code before its design is written in [DESIGN.md](DESIGN.md).**

"Code" means everything that is not documentation: `index.js`, `example.COM_PORT.manual.index.js`, `start.bat`, `package.json`, `package-lock.json`, `.env.example`, `.github/workflows/**`.

Workflow:

1. **Understand first.** Read `index.js` and the related parts of this file.
2. **Write an entry in `DESIGN.md`** using the template there, status `Draft`. At minimum: context/problem, goals & non-goals, approach, WebSocket protocol changes (if any), affected files, test plan, risks.
3. **Ask the user for approval** when the entry changes the WebSocket protocol, installation/configuration on the cashier PC, adds a dependency (especially a native one), changes CI/release, or still has open questions. For small, obvious fixes, show a summary of the entry and continue.
4. **Set the status to `Disetujui`/`Dikerjakan`, then write code.**
5. **If the implementation deviates from the design, update `DESIGN.md` first**, then continue with the code.
6. **When done:** `node --check index.js`, test printing if possible, set the status to `Selesai`, and fill in the "Hasil" section.

The only exception is pure documentation changes (`*.md`). A "one-line" change still needs an entry (short format).

WebSocket protocol changes (`register`, `print`, auth, `printer_id`) are owned by the backend: the main entry goes in `../Backend API - SaungKpSawah/DESIGN.md`, and the entry here refers to its ID.

### 2. No automatic commits

**Agents must not run `git commit`, `git push`, create tags, or open PRs** unless the user explicitly asks for it in that same message. Leave all changes in the working tree so the user can review and commit them. Also avoid `git add`/staging and history-changing commands without permission.

### 3. Documentation language

- `readme.md` is English (default). `readme.id.md` is the Indonesian version with the same structure and content. **Update both in the same change**; each starts with the `English | Bahasa Indonesia` switch.
- `AGENTS.md` is English only.
- `DESIGN.md` entries stay in Indonesian (existing entries and new ones). Links to DESIGN.md from English docs note that it is in Indonesian.
- Console logs stay in short English (see "Conventions"); `start.bat` messages and server error texts (e.g. `register: token agent tidak valid`) remain as they are.

## Project summary

A Node.js program installed on the Saung Kampung Sawah **cashier computer (Windows)**. It opens an outgoing WebSocket connection to the SaungKpSawah API, authenticates with `AGENT_TOKEN`, receives invoice images, and prints them on an ESC/POS thermal printer through a COM port (USB-serial or Bluetooth SPP). It has no UI and is not deployed to a server.

- Node.js 22, ESM (`"type": "module"`).
- Dependencies: `ws`, `@node-escpos/core`, `@node-escpos/serialport-adapter`, `serialport`, `sharp`, `dotenv`. `@node-escpos/usb-adapter` is installed but **not used**.
- Native modules (`sharp`, `serialport`) → different binaries per OS; the release package is built on a Windows runner.

## Commands

```bash
npm install
npm run dev          # node --watch index.js
npm start            # node index.js
node --check index.js
start.bat            # Windows launcher: checks Node & .env, npm ci if needed, auto-restart loop
```

There are no unit tests (`npm test` is the default placeholder and always fails).

## Flow in `index.js`

| Lines (±) | Behaviour |
|---|---|
| 10–16 | `WS_URL`, `AGENT_TOKEN` from `.env`; warning at start if `AGENT_TOKEN` is empty |
| 21–33 | `getPrinterPort()`: `SerialPort.list()`, takes the **last** port |
| 36–50 | `initPrinter()`: `PRINTER_COM` or auto-detect, `new Serial(port, { baudRate: 9600 })`, the device is reused |
| 52–65 | `connect()`: WebSocket; on `open` sends `{ type: "register", printer_id: "kasir-1", token: AGENT_TOKEN }` |
| 67–82 | Messages: `JSON.parse` inside `try/catch`; `register_ok` → `Printer registered`; `error` → `Server error: <message>` |
| 84–109 | `print` message: decode the base64 data URL → `sharp().resize({ width: 384 })` → `Image.load` → `align("ct").raster().cut().flush()` |
| 113–120 | `error` → log; `close` → `setTimeout(connect, 5000)` |
| 124–128 | Close the port on `exit` / `SIGINT` |

## WebSocket protocol (contract with the backend)

| Direction | Message |
|---|---|
| Agent → API | `{ "type": "register", "printer_id": "kasir-1", "token": "<AGENT_TOKEN>" }` |
| API → Agent | `{ "type": "register_ok" }` or `{ "type": "error", "message": "register: token agent tidak valid" }` |
| API → Agent | `{ "type": "print", "image": "data:image/png;base64,..." }` |

Order events (`NEW_ORDER`, `UPDATE_ORDER`, ...) are only sent to admin and subscribed customer sockets, not to agents.

Backend side: `src/config/websocketserver.js` (`register` check against env `AGENT_TOKEN`, `sendToPrinter`) and `src/services/Invoices/InvoicesController.js` (PNG rendered with Puppeteer, `printer_id` also hard-coded as `kasir-1`; only staff can request `local_print`). The frontend never talks to the agent directly.

## Conventions

- One main file, `index.js`; keep it that way so it is easy to install. Split into modules only with a DESIGN.md entry.
- Console logs in short English like the existing ones (`Connected to server`, `Printer registered`, `Printed successfully`) because the README/troubleshooting refers to those texts. Update both READMEs when a log text changes.
- New configuration goes through `.env` + `.env.example` + the `.env` example in the README installation steps.
- New native dependencies must be checked to install on Windows x64 without build tools.
- Commits (made by the user): Conventional Commits (`feat(print): ...`, `fix(ws): ...`). Version & changelog are computed automatically.

## Things to know (current state)

- `printer_id` `kasir-1`, baud rate `9600`, and width `384` px (58 mm) are hard-coded. 80 mm paper needs about 576 px.
- Auto-detect picks the **last** COM port, which can be wrong when there are several ports.
- If the printer is unplugged, the broken `device` is not reset; the agent must be restarted.
- `flush()` is not awaited, so `Printed successfully` is logged before the data is actually sent.
- An empty/missing `WS_URL` makes `new WebSocket()` throw at start; `start.bat` restarts the process in a loop.
- The API answers `local_print` with success even when no agent is connected, so the dashboard cannot tell that nothing was printed.
- License: proprietary, all rights reserved by Genius Capture (`LICENSE`; `package.json` `"license": "UNLICENSED"`, AGENT-20270101-license-proprietary). Versions published earlier under AGPL-3.0 stay AGPL for whoever obtained them.
- Old `.env` files on some machines still contain `PORT`/`BACKEND_URL` (unused); the correct keys are `WS_URL` + `AGENT_TOKEN` + `PRINTER_COM`.

## CI/CD

| Event | Workflow | Steps |
|---|---|---|
| PR to `main` | `pr-check.yml` | `npm ci` → `node --check index.js` |
| push `main` | `release.yml` | check → versioning (`Indah-Berbagi-Foundation/ci-workflows`) → `npm ci --omit=dev` on `windows-latest` → zip `LocalAgent-Printer-vX.Y.Z-win-x64.zip` → GitHub Release |

Zip contents: `index.js`, `package.json`, `package-lock.json`, `.env.example`, `start.bat`, `readme.md`, `LICENSE`, `node_modules/` (`readme.id.md` is not included yet; adding it means changing `release.yml`, which needs a DESIGN.md entry). No `dev` branch yet. No deploy to Dokploy.
