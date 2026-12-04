# Verwijdert de snelkoppelingen en herinneringen van Mijn Planning.
foreach ($dir in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) {
    Remove-Item (Join-Path $dir 'Mijn Planning.lnk') -ErrorAction SilentlyContinue
}
foreach ($n in 'Mijn Planning 16u00', 'Mijn Planning 19u00') {
    Unregister-ScheduledTask -TaskName $n -Confirm:$false -ErrorAction SilentlyContinue
}
Remove-Item (Join-Path $env:LOCALAPPDATA 'MijnPlanning') -Recurse -Force -ErrorAction SilentlyContinue
Write-Host 'Mijn Planning is verwijderd.' -ForegroundColor Green
