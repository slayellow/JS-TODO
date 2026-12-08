; Spike only. The default app-running check starts powershell.exe three times, which security
; agents flag on an unsigned installer. Skip it: quit the app from the tray before reinstalling.
!macro customCheckAppRunning
!macroend

; Remove the start-at-login entry (value name set in main.js) and the updater's installer copy.
!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "WorknoteSpike"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "WorknoteSpike"
    RMDir /r "$LOCALAPPDATA\worknote-spike-updater"
  ${endIf}
!macroend
