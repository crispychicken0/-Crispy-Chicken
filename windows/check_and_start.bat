@echo off
cd /d "%~dp0"
set MISSING=0
for %%F in (azcall.exe flutter_windows.dll geolocator_windows_plugin.dll printing_plugin.dll pdfium.dll data\app.so data\icudtl.dat) do (
  if not exist "%%F" (echo MISSING: %%F & set MISSING=1)
)
if not exist "data\flutter_assets\" (echo MISSING: data\flutter_assets folder & set MISSING=1)
for %%F in (MSVCP140.dll VCRUNTIME140.dll VCRUNTIME140_1.dll) do (
  if not exist "%SystemRoot%\System32\%%F" if not exist "%%F" (echo MISSING: %%F - install Microsoft Visual C++ Redistributable x64 & set MISSING=1)
)
if "%MISSING%"=="1" (
  echo.
  echo Copy the missing items from the original app folder, then run this again.
  pause
  exit /b 1
)
start "" azcall.exe
