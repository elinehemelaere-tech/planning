# Installeert Mijn Planning voor de huidige gebruiker (geen beheerdersrechten nodig).
$ErrorActionPreference = 'Stop'
try {
    $dest = Join-Path $env:LOCALAPPDATA 'MijnPlanning'
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Copy-Item (Join-Path $PSScriptRoot 'planning.html') $dest -Force
    Copy-Item (Join-Path $PSScriptRoot 'planning.ico') $dest -Force
    $html = Join-Path $dest 'planning.html'
    $url = ([System.Uri]$html).AbsoluteUri

    # Microsoft Edge zoeken
    $edge = $null
    foreach ($k in 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe',
                   'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe') {
        if (-not $edge -and (Test-Path $k)) { $edge = (Get-ItemProperty $k).'(default)' }
    }
    foreach ($p in "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
                   "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") {
        if (-not $edge -and (Test-Path $p)) { $edge = $p }
    }
    if (-not $edge) { throw 'Microsoft Edge werd niet gevonden op deze computer.' }

    $appArgs = "--app=`"$url`" --window-size=1200,860"

    # Snelkoppelingen op het bureaublad en in het Startmenu
    $shell = New-Object -ComObject WScript.Shell
    foreach ($dir in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) {
        $lnk = $shell.CreateShortcut((Join-Path $dir 'Mijn Planning.lnk'))
        $lnk.TargetPath = $edge
        $lnk.Arguments = $appArgs
        $lnk.IconLocation = (Join-Path $dest 'planning.ico')
        $lnk.Description = 'Mijn Planning'
        $lnk.Save()
    }
    Write-Host 'Snelkoppelingen gemaakt.' -ForegroundColor Green

    # Herinneringen: de planning elke dag om 16:00 en 19:00 openen
    try {
        $action = New-ScheduledTaskAction -Execute $edge -Argument "--app=`"$url#herinnering`" --window-size=1200,860"
        $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
        foreach ($t in '16:00', '19:00') {
            $trigger = New-ScheduledTaskTrigger -Daily -At $t
            Register-ScheduledTask -TaskName ('Mijn Planning ' + $t.Replace(':', 'u')) -Action $action `
                -Trigger $trigger -Settings $settings -Description 'Opent Mijn Planning als herinnering' -Force | Out-Null
        }
        Write-Host 'Herinneringen om 16:00 en 19:00 ingesteld.' -ForegroundColor Green
    } catch {
        Write-Host ('De herinneringen konden niet ingesteld worden: ' + $_.Exception.Message) -ForegroundColor Yellow
    }

    Write-Host ''
    Write-Host 'Klaar! Mijn Planning is geinstalleerd.' -ForegroundColor Green
    Start-Process -FilePath $edge -ArgumentList $appArgs
} catch {
    Write-Host ('Er ging iets mis: ' + $_.Exception.Message) -ForegroundColor Red
}
