# ============================================
# Fix Duplicate initBreadcrumb Functions
# ============================================
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Fix Duplicate Breadcrumb Functions" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

$files = @(
    "contact.html",
    "faq.html", 
    "videos.html",
    "pricing.html",
    "locations.html"
)

$fixedCount = 0

foreach ($file in $files) {
    Write-Host "Checking: $file..." -ForegroundColor Yellow
    
    if (-not (Test-Path $file)) {
        Write-Host "   [!] File not found" -ForegroundColor Red
        continue
    }
    
    $content = Get-Content $file -Raw -Encoding UTF8
    
    # Count occurrences of initBreadcrumb function
    $matches = [regex]::Matches($content, 'async function initBreadcrumb\(\)')
    $count = $matches.Count
    
    if ($count -eq 0) {
        Write-Host "   [!] No initBreadcrumb function found" -ForegroundColor Red
        continue
    }
    elseif ($count -eq 1) {
        Write-Host "   [OK] Single initBreadcrumb function - no duplicates" -ForegroundColor Green
        continue
    }
    else {
        Write-Host "   [!] Found $count duplicate initBreadcrumb functions!" -ForegroundColor Red
        
        # Keep only the FIRST occurrence, remove all others
        $firstMatch = $matches[0]
        $pattern = @'
    
    // Initialize breadcrumb
    async function initBreadcrumb\(\) \{
      try \{
        const \{ default: BreadcrumbRenderer \} = await import\('\.\/assets\/js\/breadcrumb-renderer\.js'\);
        const container = document\.getElementById\('breadcrumb'\);
        if \(\!container\) return;
        
        container\.innerHTML = `
          <nav class="breadcrumb" role="navigation" aria-label="Breadcrumb">
            <div class="container mx-auto px-6">
              <ol class="breadcrumb-list" itemscope itemtype="https:\/\/schema\.org\/BreadcrumbList">
              <\/ol>
            <\/div>
          <\/nav>
        `;
        
        const breadcrumb = new BreadcrumbRenderer\(\{
          containerId: 'breadcrumb',
          items: \[
            \{ label: 'nav\.home', href: 'home\.html', icon: 'home' \},
            \{ label: \{ vi: '.*?', en: '.*?' \} \}
          \]
        \}\);
        
        breadcrumb\.render\(\);
      \} catch \(error\) \{
        console\.error\('Error initializing breadcrumb:', error\);
      \}
    \}
'@
        
        # Find all matches and their positions
        $allMatches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::Singleline)
        
        if ($allMatches.Count -gt 1) {
            # Keep first, remove others (from end to start to preserve indices)
            for ($i = $allMatches.Count - 1; $i -gt 0; $i--) {
                $match = $allMatches[$i]
                $content = $content.Remove($match.Index, $match.Length)
                Write-Host "   [-] Removed duplicate #$($i + 1)" -ForegroundColor Yellow
            }
            
            # Save file
            $utf8NoBom = New-Object System.Text.UTF8Encoding $false
            [System.IO.File]::WriteAllText($file, $content, $utf8NoBom)
            
            Write-Host "   [SUCCESS] Fixed $file - kept 1, removed $($allMatches.Count - 1) duplicates" -ForegroundColor Green
            $fixedCount++
        }
        else {
            Write-Host "   [!] Could not match full function pattern for removal" -ForegroundColor Yellow
        }
    }
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "Fixed: $fixedCount files" -ForegroundColor Green
Write-Host "============================================`n" -ForegroundColor Cyan
