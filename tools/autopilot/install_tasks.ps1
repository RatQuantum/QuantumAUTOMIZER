# Registers the three autopilot jobs in Windows Task Scheduler (current user, runs only while logged in).
#   06:00 daily      research.py   (outlier reels in the niche -> research/<date>.md + hook bank)
#   09:00 daily      analytics.py  (snapshots of our posts, then lessons.py -> lessons.md)
#   every 5 min      poster.py run (Telegram channels in -> captions -> slots -> posts)
# Run once in PowerShell:  powershell -ExecutionPolicy Bypass -File tools\autopilot\install_tasks.ps1
# Remove later:            Get-ScheduledTask -TaskName "Autopilot *" | Unregister-ScheduledTask -Confirm:$false
$ErrorActionPreference = "Stop"
$py   = "D:\QuantumReels\venv\Scripts\pythonw.exe"   # pythonw: no console window popping up (e.g. mid-stream)
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$dir  = Join-Path $repo "tools\autopilot"

function Add-AutopilotTask($name, $script, $trigger, $extra = "") {
    $action = New-ScheduledTaskAction -Execute $py -Argument ("`"$dir\$script`" " + $extra).Trim() -WorkingDirectory $repo
    $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries `
        -ExecutionTimeLimit (New-TimeSpan -Hours 1) -MultipleInstances IgnoreNew
    Register-ScheduledTask -TaskName "Autopilot $name" -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
    Write-Host "registered: Autopilot $name"
}

Add-AutopilotTask "research"  "research.py"   (New-ScheduledTaskTrigger -Daily -At 6:00am)
Add-AutopilotTask "analytics" "analytics.py"  (New-ScheduledTaskTrigger -Daily -At 9:00am)
$every5 = New-ScheduledTaskTrigger -Once -At (Get-Date).Date -RepetitionInterval (New-TimeSpan -Minutes 5) -RepetitionDuration (New-TimeSpan -Days 3650)
Add-AutopilotTask "poster"    "poster.py" $every5 "run"
Write-Host "Done. Logs: D:\QuantumReels\.cache\autopilot\autopilot.log"
