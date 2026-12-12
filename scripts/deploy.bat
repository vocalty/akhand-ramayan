@echo off
REM Ramayan PWA — one-command deploy (Windows)
REM Usage: from the project root, double-click scripts\deploy.bat
REM   or in Command Prompt / PowerShell run:  scripts\deploy.bat
REM First time only, run:  npx wrangler login
REM (see docs\DEPLOY.md for the full steps)
cd /d "%~dp0.."
npx wrangler deploy
pause
