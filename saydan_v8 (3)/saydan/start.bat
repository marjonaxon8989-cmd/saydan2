@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PATH=%USERPROFILE%\bin;%PATH%
set PORT=3000
set DATA_DIR=%~dp0data
set MAIL_PROVIDER=console
set PROFILE_ENCRYPTION_KEY=saydan-local-kalit-2026-uzun-matn-123
set PYTHON_BIN=C:\Users\shohj\AppData\Local\Programs\Python\Python39\python.exe
set TESSERACT_BIN=C:\Program Files\Tesseract-OCR\tesseract.exe
if "%SUPER_ADMIN_EMAIL%"=="" set /p SUPER_ADMIN_EMAIL=Super Admin emailingizni yozing va Enter bosing: 
if "%ADMIN_INITIAL_PASSWORD%"=="" set /p ADMIN_INITIAL_PASSWORD=Admin paroli (birinchi marta; keyin shart emas, Enter): 
if "%ANTHROPIC_API_KEY%"=="" set /p ANTHROPIC_API_KEY=AI kaliti (bo'lmasa shunchaki Enter bosing): 
rem Kompyuter uxlab qolmasin (zaryadkada)
powercfg /change standby-timeout-ac 0 >nul 2>&1
powercfg /change monitor-timeout-ac 30 >nul 2>&1
echo.
echo SAYDAN ishga tushyapti. Brauzerda oching: http://localhost:3000
echo To'xtatish uchun shu oynani yoping. Server xato bilan to'xtasa, o'zi qayta ishga tushadi.
echo.
:loop
node --disable-warning=ExperimentalWarning tools/boot.mjs
echo.
echo [!] Server to'xtadi. 3 soniyadan keyin qayta ishga tushadi...
timeout /t 3 /nobreak >nul
goto loop
