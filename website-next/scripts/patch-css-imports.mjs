#!/usr/bin/env node
/**
 * Script to patch react-image-crop's CSS import for Payload type generation.
 * This script renames the CSS file and creates a JS file in its place,
 * allowing Node.js ESM to import it without errors.
 * 
 * Run: npm run generate:types (which runs this first)
 * Or:  node scripts/patch-css-imports.mjs
 */

import { existsSync, writeFileSync, renameSync, unlinkSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');

// Target CSS file that causes the error
const cssPath = resolve(rootDir, 'node_modules', 'react-image-crop', 'dist', 'ReactCrop.css');
const cssBackupPath = resolve(rootDir, 'node_modules', 'react-image-crop', 'dist', 'ReactCrop.css.original');

// Check if already patched (backup exists and original is now a JS-like file)
if (existsSync(cssBackupPath)) {
    console.log('✅ CSS patch already applied (backup exists)');
    process.exit(0);
}

// Check if the CSS file exists
if (existsSync(cssPath)) {
    try {
        // Step 1: Rename original CSS to .original backup
        renameSync(cssPath, cssBackupPath);
        console.log('✅ Backed up original ReactCrop.css');

        // Step 2: Create a stub JS-module-like file in place of the CSS
        // This file pretends to be CSS but is valid ESM JavaScript
        const stubContent = `/* Stub file - Original CSS moved to ReactCrop.css.original */
/* This allows Node.js ESM to load this file during type generation */
export default "";
export const styles = "";
`;

        writeFileSync(cssPath, stubContent, 'utf-8');
        console.log('✅ Created ReactCrop.css stub (ESM compatible)');
        console.log('✅ CSS import patch complete!');
        console.log('');
        console.log('NOTE: To restore original CSS, run: node scripts/unpatch-css.mjs');
    } catch (e) {
        console.error('❌ Failed to patch:', e.message);
        process.exit(1);
    }
} else {
    console.log('ℹ️ ReactCrop.css not found - skipping patch');
}
