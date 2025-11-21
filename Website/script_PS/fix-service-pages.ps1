# Fix all service pages: Add external script loading support
# Problem: innerHTML doesn't execute <script src=""> tags
# Solution: Load external scripts manually before injecting HTML

$servicePages = Get-ChildItem -Path "services" -Filter "*.html" -File

Write-Host "Found $($servicePages.Count) service pages to fix..." -ForegroundColor Cyan

$oldPattern = @'
            async function loadComponent(component) {
                try {
                    const response = await fetch(component.path);
                    if (!response.ok) throw new Error(`Failed to load ${component.path}`);
                    const html = await response.text();
                    const container = document.getElementById(component.id);
                    if (container) {
                        container.innerHTML = html;
                        if (component.data) {
                            container.dataset.categoryId = component.data.categoryId || '';
                            container.dataset.excludeId = component.data.excludeId || '';
                        }
                    }
                } catch (error) {
                    console.error(`Error loading component ${component.id}:`, error);
                }
            }
'@

$newPattern = @'
            async function loadComponent(component) {
                try {
                    const response = await fetch(component.path);
                    if (!response.ok) throw new Error(`Failed to load ${component.path}`);
                    const html = await response.text();
                    const container = document.getElementById(component.id);
                    if (container) {
                        // CRITICAL FIX: Load external scripts BEFORE injecting HTML
                        // innerHTML doesn't execute <script src=""> tags
                        
                        // Parse HTML in temporary container
                        const temp = document.createElement('div');
                        temp.innerHTML = html;
                        
                        // Extract all external scripts
                        const externalScripts = temp.querySelectorAll('script[src]');
                        
                        // Load external scripts as Promises
                        const scriptPromises = Array.from(externalScripts).map(oldScript => {
                            return new Promise((resolve, reject) => {
                                const script = document.createElement('script');
                                script.src = oldScript.src;
                                script.onload = () => {
                                    console.log(`✅ External script loaded: ${oldScript.src}`);
                                    resolve();
                                };
                                script.onerror = (err) => {
                                    console.error(`❌ Failed to load script: ${oldScript.src}`, err);
                                    reject(err);
                                };
                                document.head.appendChild(script);
                            });
                        });
                        
                        // Wait for ALL external scripts to load first
                        await Promise.all(scriptPromises);
                        
                        // NOW inject the HTML (external scripts are already loaded)
                        container.innerHTML = html;
                        
                        // Set data attributes if provided
                        if (component.data) {
                            container.dataset.categoryId = component.data.categoryId || '';
                            container.dataset.excludeId = component.data.excludeId || '';
                        }
                        
                        // Finally, execute inline scripts
                        const inlineScripts = container.querySelectorAll('script:not([src])');
                        inlineScripts.forEach(script => {
                            const newScript = document.createElement('script');
                            newScript.textContent = script.textContent;
                            document.body.appendChild(newScript);
                        });
                    }
                } catch (error) {
                    console.error(`Error loading component ${component.id}:`, error);
                }
            }
'@

$fixedCount = 0
$skippedCount = 0

foreach ($file in $servicePages) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    
    if ($content -match [regex]::Escape($oldPattern)) {
        Write-Host "Fixing: $($file.Name)" -ForegroundColor Yellow
        $newContent = $content -replace [regex]::Escape($oldPattern), $newPattern
        Set-Content -Path $file.FullName -Value $newContent -Encoding UTF8 -NoNewline
        $fixedCount++
    } else {
        Write-Host "Skipping: $($file.Name) (already fixed or different pattern)" -ForegroundColor Gray
        $skippedCount++
    }
}

Write-Host "`n✅ COMPLETED!" -ForegroundColor Green
Write-Host "Fixed: $fixedCount files" -ForegroundColor Green
Write-Host "Skipped: $skippedCount files" -ForegroundColor Gray
