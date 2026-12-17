@echo off
setlocal
set "page=%~dp0index.html"
if not exist "%page%" (
    echo index.html must be in the same folder as this launcher.
    pause
    exit /b 1
)
for %%B in (
    "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
    "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
    "%LocalAppData%\Google\Chrome\Application\chrome.exe"
    "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
    "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
    "%LocalAppData%\Microsoft\Edge\Application\msedge.exe"
) do (
    if exist %%B (
        start "" %%B "%page%"
        exit /b
    )
)
echo Google Chrome or Microsoft Edge was not found.
pause
exit /b 1
