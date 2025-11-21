# Fix UTF-8 encoding with BOM for all HTML files
# This restores proper Vietnamese character display

$files = Get-ChildItem -Path "components","*.html" -Include "*.html" -Recurse

$utf8WithBom = New-Object System.Text.UTF8Encoding $true

foreach ($file in $files) {
    $content = [System.IO.File]::ReadAllText($file.FullName)
    [System.IO.File]::WriteAllText($file.FullName, $content, $utf8WithBom)
    Write-Host "Fixed encoding: $($file.Name)"
}

Write-Host "`nCompleted! All files now use UTF-8 with BOM"
