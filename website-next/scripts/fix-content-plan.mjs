import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const csvPath = path.join(__dirname, '../../docs/Content_Plan/pages-content-plan-complete.csv');

if (!fs.existsSync(csvPath)) {
    console.error(`File not found: ${csvPath}`);
    process.exit(1);
}

const content = fs.readFileSync(csvPath, 'utf8');
const lines = content.split(/\r?\n/);

// Helper to parse CSV line
function parseLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.replace(/^"|"$/g, '').replace(/""/g, '"'));
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.replace(/^"|"$/g, '').replace(/""/g, '"'));
    return result;
}

// Helper to stringify CSV line
function stringifyLine(arr) {
    return arr.map(val => {
        if (val === null || val === undefined) return '""';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return `"${str}"`;
    }).join(',');
}

// Helper to slugify
function slugify(text) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-');        // Replace multiple - with single -
}

const header = parseLine(lines[0]);
// Add Staff column if not exists
let staffIndex = header.indexOf('Staff');
if (staffIndex === -1) {
    header.push('Staff');
    staffIndex = header.length - 1;
}

const newLines = [stringifyLine(header)];

// Indices based on header:
// Page ID,Page Type,Category,URL Path (VI),URL Path (EN),Service Slug,Page Title (VI),Page Title (EN),...
const slugIndex = header.indexOf('Service Slug');
const urlViIndex = header.indexOf('URL Path (VI)');
const urlEnIndex = header.indexOf('URL Path (EN)');
const titleEnIndex = header.indexOf('Page Title (EN)');

let updatedCount = 0;

for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    
    const row = parseLine(lines[i]);
    
    // Ensure row has enough columns
    while (row.length < header.length) {
        row.push('');
    }
    
    // Fix undefined slug
    if (!row[slugIndex] || row[slugIndex] === 'undefined') {
        const title = row[titleEnIndex];
        if (title) {
            const newSlug = slugify(title);
            row[slugIndex] = newSlug;
            
            // Fix URLs
            if (row[urlViIndex].includes('undefined')) {
                row[urlViIndex] = `/services/${newSlug}/`;
            }
            if (row[urlEnIndex].includes('undefined')) {
                row[urlEnIndex] = `/en/services/${newSlug}/`;
            }
            updatedCount++;
        }
    }
    
    newLines.push(stringifyLine(row));
}

fs.writeFileSync(csvPath, newLines.join('\n'), 'utf8');
console.log(`Updated ${updatedCount} rows with missing slugs.`);
console.log(`Added 'Staff' column.`);
