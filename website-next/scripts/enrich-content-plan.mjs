import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const csvPath = path.join(__dirname, '../../docs/Content_Plan/pages-content-plan-complete.csv');
const engPath = path.join(__dirname, '../../Brief_Information/IVY SERVICE MENU_ENG.md');
const vietPath = path.join(__dirname, '../../Brief_Information/IVY SERVICE MENU_VIET.md');

if (!fs.existsSync(csvPath)) {
    console.error('CSV file not found');
    process.exit(1);
}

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

// Extract data from ENG
function extractEng(content) {
    const services = [];
    // Pattern: **Name** \n *Duration – Price* \n Description
    // Note: Markdown might have different line endings or spacing
    const regex = /\*\*([^\*]+)\*\*\s*\r?\n+\s*\*(\d+)\s*mins?\s*[–-]\s*\$?([\d,]+)\*\s*\r?\n+([^\r\n]+)/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
        services.push({
            name: match[1].trim(),
            duration: match[2].trim(),
            price: match[3].replace(/,/g, '').trim(),
            description: match[4].trim()
        });
    }
    return services;
}

// Extract data from VIET
function extractViet(content) {
    const services = [];
    // Pattern: **Name \- Duration \- Price**
    // Handle escaped dashes \-
    const regex = /\*\*([^\\]+?)\s*\\-\s*(\d+)\s*phút\s*\\-\s*([\d,]+)\$\*\*\s*[\r\n]+([^\r\n]+)/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
        services.push({
            name: match[1].trim(),
            duration: match[2].trim(),
            price: match[3].replace(/,/g, '').trim(),
            description: match[4].trim()
        });
    }
    return services;
}

const engContent = fs.existsSync(engPath) ? fs.readFileSync(engPath, 'utf8') : '';
const vietContent = fs.existsSync(vietPath) ? fs.readFileSync(vietPath, 'utf8') : '';

const engServices = extractEng(engContent);
const vietServices = extractViet(vietContent);

console.log(`Found ${engServices.length} ENG services and ${vietServices.length} VIET services.`);

const csvContent = fs.readFileSync(csvPath, 'utf8');
const lines = csvContent.split(/\r?\n/);
const header = parseLine(lines[0]);

const titleEnIndex = header.indexOf('Page Title (EN)');
const titleViIndex = header.indexOf('Page Title (VI)');
const durationIndex = header.indexOf('Duration (mins)');
const priceIndex = header.indexOf('Price ($)');
const descEnIndex = header.indexOf('Meta Description (EN)');
const descViIndex = header.indexOf('Meta Description (VI)');

const newLines = [lines[0]];
let updatedCount = 0;

for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const row = parseLine(lines[i]);
    
    // Ensure row length
    while (row.length < header.length) row.push('');

    const titleEn = row[titleEnIndex];
    const titleVi = row[titleViIndex];

    // Match ENG
    const engMatch = engServices.find(s => titleEn.toLowerCase().includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(titleEn.toLowerCase()));
    if (engMatch) {
        if (!row[durationIndex] || row[durationIndex] === '-') row[durationIndex] = engMatch.duration;
        if (!row[priceIndex] || row[priceIndex] === '-') row[priceIndex] = engMatch.price;
        if (!row[descEnIndex] || row[descEnIndex] === '-') row[descEnIndex] = engMatch.description;
        updatedCount++;
    }

    // Match VIET
    const vietMatch = vietServices.find(s => titleVi.toLowerCase().includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(titleVi.toLowerCase()));
    if (vietMatch) {
        if (!row[durationIndex] || row[durationIndex] === '-') row[durationIndex] = vietMatch.duration;
        if (!row[priceIndex] || row[priceIndex] === '-') row[priceIndex] = vietMatch.price;
        if (!row[descViIndex] || row[descViIndex] === '-') row[descViIndex] = vietMatch.description;
        updatedCount++;
    }

    newLines.push(stringifyLine(row));
}

fs.writeFileSync(csvPath, newLines.join('\n'), 'utf8');
console.log(`Enriched CSV with data from Markdown files. Updated rows: ${updatedCount}`);
