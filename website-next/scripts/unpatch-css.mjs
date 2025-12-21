#!/usr/bin/env node
/**
 * Script to restore original react-image-crop CSS after patching.
 * Run this if you need the original CSS file back (e.g., for running dev server).
 * 
 * Run: node scripts/unpatch-css.mjs
 */

import { existsSync, renameSync, unlinkSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');

const cssPath = resolve(rootDir, 'node_modules', 'react-image-crop', 'dist', 'ReactCrop.css');
const cssBackupPath = resolve(rootDir, 'node_modules', 'react-image-crop', 'dist', 'ReactCrop.css.original');

if (existsSync(cssBackupPath)) {
    try {
        // Remove the stub
        if (existsSync(cssPath)) {
            unlinkSync(cssPath);
        }

        // Restore original
        renameSync(cssBackupPath, cssPath);
        console.log('✅ Restored original ReactCrop.css');
    } catch (e) {
        console.error('❌ Failed to restore:', e.message);
        process.exit(1);
    }
} else {
    console.log('ℹ️ No backup found - nothing to restore');
}
