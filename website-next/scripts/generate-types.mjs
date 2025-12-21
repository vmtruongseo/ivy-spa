#!/usr/bin/env node
/**
 * Generate types with CSS file deletion.
 * 
 * This simply removes the ReactCrop.css file entirely before running type generation.
 * For the admin UI in browser, CSS is bundled separately and doesn't need this file.
 */

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');

const cssPath = resolve(rootDir, 'node_modules', 'react-image-crop', 'dist', 'ReactCrop.css');

// Check if file exists and delete it
if (existsSync(cssPath)) {
    try {
        unlinkSync(cssPath);
        console.log('✅ Deleted ReactCrop.css');
    } catch (e) {
        // If delete fails, write an empty JS-compatible module
        try {
            writeFileSync(cssPath, '// empty\nexport default {};', 'utf-8');
            console.log('✅ Replaced ReactCrop.css with empty module');
        } catch (e2) {
            console.log('⚠️ Could not modify ReactCrop.css:', e2.message);
        }
    }
} else {
    console.log('✅ ReactCrop.css already removed');
}

console.log('');
console.log('🔧 Running Payload type generation...');
console.log('');

const isWindows = process.platform === 'win32';

const child = spawn('npx', ['payload', 'generate:types'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: isWindows,
    env: process.env
});

child.on('close', (code) => {
    if (code === 0) {
        console.log('');
        console.log('✅ Types generated successfully!');
        console.log('');
        console.log('💡 To restore ReactCrop.css, run: npm rebuild react-image-crop');
    } else {
        console.log('');
        console.log('❌ Type generation failed');
        console.log('💡 Try running: npm rebuild react-image-crop');
    }
    process.exit(code || 0);
});
