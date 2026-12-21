# Sync original prototype photos to the Project Report Brain Artifact
$SourceDir = "$PSScriptRoot\prototype_photos"
$DestDir = "C:\Users\ADMIN\.gemini\antigravity\brain\4f1348d8-41ca-45a1-8a80-68168c5fcc50"

Write-Host "🔄 Syncing prototype photos from $SourceDir to $DestDir..." -ForegroundColor Cyan

Get-ChildItem -Path $SourceDir -Include *.jpg, *.jpeg, *.png -Recurse | ForEach-Object {
    $targetPath = Join-Path $DestDir $_.Name
    Copy-Item -Path $_.FullName -Destination $targetPath -Force
    Write-Host "  ✅ Synced: $($_.Name) -> $targetPath" -ForegroundColor Green
}

Write-Host "`n🎉 All original prototype photos have been updated in the Project Report!" -ForegroundColor Yellow
