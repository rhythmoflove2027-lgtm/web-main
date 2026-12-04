@echo off
title SJ STUDIOZ website - keep this window open
cd /d "%~dp0"
start "" http://localhost:8080/
node tools\serve.mjs "%~dp0." 8080
pause
