# Send files to Telegram Saved Messages with the keys saved by setx (User scope). Usage: telegram_send.ps1 <file> [<file> ...]
$env:TG_API_ID = [Environment]::GetEnvironmentVariable('TG_API_ID', 'User')
$env:TG_API_HASH = [Environment]::GetEnvironmentVariable('TG_API_HASH', 'User')
& 'D:\QuantumReels\venv\Scripts\python.exe' 'D:\QuantumReels\QuantumAUTOMIZER\tools\send_telegram.py' @args
