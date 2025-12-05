import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Manual parser to avoid dependency issues for the user.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const csvFilePath = path.join(__dirname, '..', '..', 'docs', 'Content_Plan', 'SERVICE-CONTENT-IMPORT-EXAMPLE.csv');
const outputJsonPath = path.join(__dirname, '..', 'data', 'imported-services.json');

function parseCSV(csvText) {
  const lines = csvText.split(/\r?\n/);
  const headers = lines[0].split(',');
  const result = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    
    // Handle quoted fields (simple implementation)
    const row = [];
    let currentField = '';
    let inQuotes = false;
    
    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        row.push(currentField);
        currentField = '';
      } else {
        currentField += char;
      }
    }
    row.push(currentField);

    if (row.length !== headers.length) {
      console.warn(`Skipping line ${i + 1}: Expected ${headers.length} fields, got ${row.length}`);
      continue;
    }

    const obj = {};
    headers.forEach((header, index) => {
      obj[header.trim()] = row[index]?.trim().replace(/^"|"$/g, ''); // Remove surrounding quotes
    });
    result.push(obj);
  }
  return result;
}

function transformToService(row) {
  return {
    id: row.id,
    categoryId: row.categoryId,
    name: {
      vi: row.name_vi,
      en: row.name_en
    },
    image: row.hero_image_url,
    duration: parseInt(row.duration_min) || 0,
    price: parseFloat(row.base_price) || 0,
    description: {
      vi: row.full_desc_vi,
      en: row.full_desc_en
    },
    slug: row.id,
    highlights: [
      {
        icon: row.benefit_1_icon,
        text: { vi: row.benefit_1_title_vi, en: row.benefit_1_title_en },
        description: { vi: row.benefit_1_desc_vi, en: row.benefit_1_desc_en }
      },
      {
        icon: row.benefit_2_icon,
        text: { vi: row.benefit_2_title_vi, en: row.benefit_2_title_en },
        description: { vi: row.benefit_2_desc_vi, en: row.benefit_2_desc_en }
      },
      {
        icon: row.benefit_3_icon,
        text: { vi: row.benefit_3_title_vi, en: row.benefit_3_title_en },
        description: { vi: row.benefit_3_desc_vi, en: row.benefit_3_desc_en }
      }
    ].filter(h => h.icon), // Filter out empty highlights
    faqs: [
      {
        question: { vi: row.faq_1_question_vi, en: row.faq_1_question_en },
        answer: { vi: row.faq_1_answer_vi, en: row.faq_1_answer_en }
      },
      {
        question: { vi: row.faq_2_question_vi, en: row.faq_2_question_en },
        answer: { vi: row.faq_2_answer_vi, en: row.faq_2_answer_en }
      },
      {
        question: { vi: row.faq_3_question_vi, en: row.faq_3_question_en },
        answer: { vi: row.faq_3_answer_vi, en: row.faq_3_answer_en }
      }
    ].filter(f => f.question.vi) // Filter out empty FAQs
  };
}

try {
  if (fs.existsSync(csvFilePath)) {
    const csvContent = fs.readFileSync(csvFilePath, 'utf8');
    const rawData = parseCSV(csvContent);
    const services = rawData.map(transformToService);
    
    fs.writeFileSync(outputJsonPath, JSON.stringify(services, null, 2), 'utf8');
    console.log(`✅ Successfully converted ${services.length} services to JSON.`);
    console.log(`📁 Output: ${outputJsonPath}`);
  } else {
    console.error(`❌ CSV file not found: ${csvFilePath}`);
  }
} catch (error) {
  console.error('Error converting CSV:', error);
}
