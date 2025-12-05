import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const csvPath = path.join(__dirname, '../../docs/Content_Plan/pages-content-plan-complete.csv');
const staffPath = path.join(__dirname, '../public/assets/data/staff.json');

if (!fs.existsSync(csvPath) || !fs.existsSync(staffPath)) {
    console.error('Files not found');
    process.exit(1);
}

const staffData = JSON.parse(fs.readFileSync(staffPath, 'utf8'));
const csvContent = fs.readFileSync(csvPath, 'utf8');
const lines = csvContent.split(/\r?\n/);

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

const header = parseLine(lines[0]);
const titleViIndex = header.indexOf('Page Title (VI)');
const titleEnIndex = header.indexOf('Page Title (EN)');
const staffIndex = header.indexOf('Staff');

const newLines = [lines[0]];
let updatedCount = 0;

for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const row = parseLine(lines[i]);
    
    // Ensure row length
    while (row.length < header.length) row.push('');

    const titleVi = row[titleViIndex] || '';
    const titleEn = row[titleEnIndex] || '';

    // Find matching staff
    const matchingStaff = staffData.filter(staff => {
        if (!staff.specialties) return false;
        return staff.specialties.some(specialty => {
            const s = specialty.toLowerCase();
            return titleVi.toLowerCase().includes(s) || 
                   titleEn.toLowerCase().includes(s) ||
                   s.includes(titleVi.toLowerCase()) || // Specialty might be broader
                   (titleVi && s.includes(titleVi.toLowerCase()));
        });
    });

    if (matchingStaff.length > 0) {
        const staffNames = matchingStaff.map(s => s.name).join(', ');
        row[staffIndex] = staffNames;
        updatedCount++;
    }

    newLines.push(stringifyLine(row));
}

fs.writeFileSync(csvPath, newLines.join('\n'), 'utf8');
console.log(`Updated ${updatedCount} rows with Staff information.`);
