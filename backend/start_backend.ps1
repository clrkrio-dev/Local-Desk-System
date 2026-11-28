# Keeps the Local Desk backend alive. Launched hidden at Windows logon.
$folder = 'C:\Users\johnc\Documents\Local Desk System For Ipad\backend'
$python = Join-Path $folder 'venv\Scripts\python.exe'
$log = Join-Path $folder 'backend.log'

while ($true) {
    $listening = Get-NetTCPConnection -LocalPort 4000 -State Listen -ErrorAction SilentlyContinue
    if (-not $listening) {
        Add-Content -Path $log -Value ("{0} starting backend" -f (Get-Date -Format s))
        Start-Process -FilePath $python -ArgumentList 'main.py' -WorkingDirectory $folder `
            -WindowStyle Hidden `
            -RedirectStandardOutput (Join-Path $folder 'stdout.log') `
            -RedirectStandardError (Join-Path $folder 'stderr.log')
    }
    Start-Sleep -Seconds 5
}
