@echo off
setlocal
title SaungKpSawah - LocalAgent Printer
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js belum terpasang. Install Node.js 22 LTS dari https://nodejs.org lalu jalankan lagi.
  pause
  exit /b 1
)

if not exist ".env" (
  echo [ERROR] File .env belum ada. Salin .env.example menjadi .env lalu isi WS_URL.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo node_modules belum ada, menjalankan npm ci...
  call npm ci --omit=dev
  if errorlevel 1 (
    echo [ERROR] npm ci gagal.
    pause
    exit /b 1
  )
)

:loop
echo [%date% %time%] Menjalankan LocalAgent...
node index.js
echo [%date% %time%] LocalAgent berhenti. Mulai ulang dalam 5 detik... (tutup jendela ini untuk berhenti)
timeout /t 5 /nobreak >nul
goto loop
