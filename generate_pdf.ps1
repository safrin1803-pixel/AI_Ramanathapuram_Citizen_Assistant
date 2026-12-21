# Generate high-resolution PDF from PROJECT_REPORT_PRINT_READY.html
$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$htmlPath = "$PSScriptRoot\PROJECT_REPORT_PRINT_READY.html"
$pdfPath = "$PSScriptRoot\PROJECT_REPORT.pdf"
$pdfDescriptive = "$PSScriptRoot\AI_Citizen_Assistant_Project_Report.pdf"

Write-Host "📄 Compiling PDF from $htmlPath..." -ForegroundColor Cyan

Start-Process -FilePath $edgePath -ArgumentList "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", "--print-to-pdf=$pdfPath", "$htmlPath" -Wait

if (Test-Path $pdfPath) {
    Copy-Item $pdfPath -Destination $pdfDescriptive -Force
    $fileSizeMB = [math]::round((Get-Item $pdfPath).Length / 1MB, 2)
    Write-Host "`n🎉 SUCCESS! Generated PDF: PROJECT_REPORT.pdf ($fileSizeMB MB)" -ForegroundColor Green
    Write-Host "📂 Location: $pdfPath" -ForegroundColor Yellow
} else {
    Write-Host "❌ Failed to generate PDF." -ForegroundColor Red
}
