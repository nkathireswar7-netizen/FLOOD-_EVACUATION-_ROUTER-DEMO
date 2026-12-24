@echo off
title Flood Evacuation Route Planner
cd /d "%~dp0"

rem Try to start a local server with Python (best option), otherwise open the file directly.
where python >nul 2>nul
if %errorlevel%==0 (
    echo Starting local server at http://localhost:8000
    echo Close this window to stop the server.
    start "" "http://localhost:8000/index.html"
    python -m http.server 8000
) else (
    echo Python not found. Opening index.html directly...
    start "" "%~dp0index.html"
)
