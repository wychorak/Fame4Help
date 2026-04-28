# Znajdz plik Firebase service account w Downloads i skopiuj do folderu projektu
$downloadsPath = "$env:USERPROFILE\Downloads"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Szukam pliku Firebase JSON w: $downloadsPath" -ForegroundColor Cyan

$jsonFiles = Get-ChildItem -Path $downloadsPath -Filter "*.json" | Sort-Object LastWriteTime -Descending

$firebaseFile = $null
foreach ($file in $jsonFiles) {
    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    if ($content -match '"firebase-adminsdk"' -or $content -match 'iam.gserviceaccount.com') {
        $firebaseFile = $file
        break
    }
}

if ($null -eq $firebaseFile) {
    Write-Host "Nie znaleziono pliku Firebase JSON w Downloads." -ForegroundColor Red
    exit 1
}

Write-Host "Znaleziono: $($firebaseFile.Name)" -ForegroundColor Green

$dest = Join-Path $scriptDir $firebaseFile.Name
Copy-Item $firebaseFile.FullName -Destination $dest
Write-Host "Skopiowano do folderu projektu: $dest" -ForegroundColor Green
