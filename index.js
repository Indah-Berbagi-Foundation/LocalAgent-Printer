import dotenv from "dotenv";
dotenv.config();

import WebSocket from "ws";
import { Printer, Image } from "@node-escpos/core";
import Serial from "@node-escpos/serialport-adapter";
import sharp from "sharp";
import { SerialPort } from "serialport";

const WS_URL = process.env.WS_URL;
// Token rahasia yang sama dengan AGENT_TOKEN di server API (AGENT-20261229-ws-token).
const AGENT_TOKEN = process.env.AGENT_TOKEN;

if (!AGENT_TOKEN) {
  console.warn("AGENT_TOKEN is empty: the server will reject this printer. Fill AGENT_TOKEN in .env");
}

let device; // device tetap reuse di semua print job

// Fungsi auto-detect printer COM port
async function getPrinterPort() {
  const ports = await SerialPort.list();

  if (!ports.length) throw new Error("No COM ports found!");

  console.log(
    "Available COM ports:",
    ports.map((p) => p.path),
  );

  // Fallback: ambil port terakhir (printer biasanya baru)
  return ports[ports.length - 1].path;
}

// Inisialisasi device printer
async function initPrinter() {
  if (!device) {
    const comPort = process.env.PRINTER_COM || (await getPrinterPort());
    console.log("Using printer at:", comPort);

    device = new Serial(comPort, { baudRate: 9600 });

    await new Promise((resolve, reject) => {
      device.open((err) => (err ? reject(err) : resolve()));
    });

    console.log("Printer ready");
  }
  return device;
}

async function connect() {
  const ws = new WebSocket(WS_URL);

  ws.on("open", () => {
    console.log("Connected to server");

    ws.send(
      JSON.stringify({
        type: "register",
        printer_id: "kasir-1",
        token: AGENT_TOKEN,
      }),
    );
  });

  ws.on("message", async (data) => {
    let message;
    try {
      message = JSON.parse(data);
    } catch {
      console.error("Invalid message from server");
      return;
    }

    if (message.type === "register_ok") {
      console.log("Printer registered");
    }

    if (message.type === "error") {
      console.error(`Server error: ${message.message}`);
    }

    if (message.type === "print") {
      console.log("Received print job");

      try {
        const buffer = Buffer.from(
          message.image.replace(/^data:image\/\w+;base64,/, ""),
          "base64",
        );

        const resizedBuffer = await sharp(buffer)
          .resize({ width: 384 })
          .png()
          .toBuffer();

        const comDevice = await initPrinter();

        const escposImage = await Image.load(resizedBuffer, "image/png");

        const printer = new Printer(comDevice, {});
        printer.align("ct").raster(escposImage).cut().flush(); // flush, jangan close

        console.log("Printed successfully");
      } catch (err) {
        console.error("Print error:", err);
      }
    }
  });

  // Tanpa listener ini, gagal konek (mis. API mati) membuat proses crash.
  ws.on("error", (err) => {
    console.error("WebSocket error:", err.message || err.code || err);
  });

  ws.on("close", () => {
    console.log("Disconnected, reconnecting...");
    setTimeout(connect, 5000);
  });
}

// Tutup port printer saat app exit
process.on("exit", () => device?.close());
process.on("SIGINT", () => {
  device?.close();
  process.exit();
});

connect();
