# Reports whether a MySQL server is installed, running, and reachable on this machine.
# Usage:  .\scripts\check-mysql.ps1

$ErrorActionPreference = 'SilentlyContinue'
$port = 3306

Write-Host "MySQL status check" -ForegroundColor Cyan
Write-Host "==================="

# 1. Windows service
$service = Get-Service | Where-Object { $_.Name -match 'mysql|mariadb' -or $_.DisplayName -match 'mysql|mariadb' } | Select-Object -First 1
if ($service) {
    $color = if ($service.Status -eq 'Running') { 'Green' } else { 'Yellow' }
    Write-Host ("Service   : {0} ({1}) - {2}" -f $service.Name, $service.DisplayName, $service.Status) -ForegroundColor $color
} else {
    Write-Host "Service   : none found" -ForegroundColor Red
}

# 2. Port listener
$listener = Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -eq $port } | Select-Object -First 1
if ($listener) {
    $proc = Get-Process -Id $listener.OwningProcess
    Write-Host ("Port {0} : listening (pid {1}, {2})" -f $port, $listener.OwningProcess, $proc.ProcessName) -ForegroundColor Green
} else {
    Write-Host ("Port {0} : nothing listening" -f $port) -ForegroundColor Red
}

# 3. Client binary
$mysql = Get-Command mysql | Select-Object -First 1
if (-not $mysql) {
    $mysql = Get-ChildItem "C:\Program Files\MySQL\MySQL Server*\bin\mysql.exe" | Select-Object -First 1
}
if ($mysql) {
    $path = if ($mysql.Source) { $mysql.Source } else { $mysql.FullName }
    Write-Host ("Client    : {0}" -f $path) -ForegroundColor Green
} else {
    Write-Host "Client    : mysql.exe not found (install MySQL Server or add its bin folder to PATH)" -ForegroundColor Yellow
}

# 4. Docker container publishing 3306 (only if the daemon is up)
if (Get-Command docker) {
    $container = docker ps --filter "publish=$port" --format "{{.Names}} ({{.Image}}) {{.Status}}" 2>$null
    if ($container) { Write-Host ("Docker    : {0}" -f $container) -ForegroundColor Green }
}

# 5. Application-level check through the backend's own settings
$venvPython = Join-Path $PSScriptRoot "..\.venv\Scripts\python.exe"
if (Test-Path $venvPython) {
    Push-Location (Join-Path $PSScriptRoot "..")
    $result = & $venvPython -c "from db.session import database_is_reachable; print('ok' if database_is_reachable() else 'fail')" 2>$null
    Pop-Location
    if ($result -eq 'ok') {
        Write-Host "Backend   : connected using .env credentials" -ForegroundColor Green
    } else {
        Write-Host "Backend   : cannot connect with .env credentials (server down, wrong password, or database not created)" -ForegroundColor Yellow
    }
}

Write-Host ""
if (-not $service -and -not $listener) {
    Write-Host "MySQL is not installed or not running. See alltrack-backend/README.md, section 'MySQL on Windows'." -ForegroundColor Yellow
} elseif ($service -and $service.Status -ne 'Running') {
    Write-Host ("Start it with:  Start-Service {0}   (run as Administrator)" -f $service.Name) -ForegroundColor Yellow
}
