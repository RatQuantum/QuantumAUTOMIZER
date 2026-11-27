# One-time Telegram login for tools/send_telegram.py. Reads TG_API_ID / TG_API_HASH saved with setx (User scope),
# so it works even in a terminal that was opened before setx ran. Prompts for phone number and the Telegram code.
$env:TG_API_ID = [Environment]::GetEnvironmentVariable('TG_API_ID', 'User')
$env:TG_API_HASH = [Environment]::GetEnvironmentVariable('TG_API_HASH', 'User')
if (-not $env:TG_API_ID -or -not $env:TG_API_HASH) { Write-Host 'TG_API_ID / TG_API_HASH not found: run the two setx commands first.'; exit 1 }
& 'D:\QuantumReels\venv\Scripts\python.exe' 'D:\QuantumReels\QuantumAUTOMIZER\tools\send_telegram.py' --login
