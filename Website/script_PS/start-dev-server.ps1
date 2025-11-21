# IVY Beauty & Spa - Local Development Server
# PowerShell script to run dev server

Write-Host ""
Write-Host "========================================"
Write-Host "  IVY Beauty & Spa - Dev Server"
Write-Host "========================================"
Write-Host ""
Write-Host "Starting local development server..."
Write-Host "URL: http://localhost:8000/home.html"
Write-Host ""
Write-Host "Press Ctrl+C to stop the server"
Write-Host "========================================"
Write-Host ""

Set-Location -Path $PSScriptRoot
npx http-server -p 8000 -c-1 --cors -o home.html
