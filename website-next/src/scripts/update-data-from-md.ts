
import fs from 'fs';
import path from 'path';

const MD_DIR = path.join(process.cwd(), '../Brief_Information/New Website Content 2025-12-20');
const DATA_DIR = path.join(process.cwd(), '../Website/assets/data');

const SERVICES_MD = path.join(MD_DIR, 'Services.md');
const CATEGORIES_MD = path.join(MD_DIR, 'Services_Categories.md');
const PRODUCTS_MD = path.join(MD_DIR, 'products.md');

const SERVICES_JSON = path.join(DATA_DIR, 'services.json');
const PRODUCTS_JSON = path.join(DATA_DIR, 'products.json');

function slugify(text: string) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
}

function parsePrice(priceStr: string) {
    // Extract number from string like "$125" or "$800 – $1000/session"
    const match = priceStr.match(/(\d+(?:,\d+)?)/);
    return match ? parseFloat(match[1].replace(/,/g, '')) : 0;
}

function parseDuration(durationStr: string) {
    const match = durationStr.match(/(\d+)\s*mins?/i);
    return match ? parseInt(match[1]) : 0;
}

// Convert ALL CAPS to Title Case, preserving abbreviations
const ABBREVIATIONS = new Set(['IV', 'PRF', 'PRP', 'PMU', 'CO₂', 'BAP', 'FDA', 'XERF', 'NFC', 'VIP', 'HQ']);
function titleCase(str: string): string {
    if (!str) return str;
    // If string is mostly lowercase already, return as-is
    if (str !== str.toUpperCase()) return str;

    return str
        .split(' ')
        .map(word => {
            const upper = word.toUpperCase();
            // Keep abbreviations uppercase
            if (ABBREVIATIONS.has(upper)) return upper;
            // Handle words with special chars like '&'
            if (word.includes('&')) {
                return word.split('&').map(part => {
                    const p = part.trim();
                    return p.length > 0 ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : p;
                }).join(' & ');
            }
            // Standard title case
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        })
        .join(' ');
}

async function updateData() {
    console.log('Reading Markdown files...');

    const servicesContent = fs.readFileSync(SERVICES_MD, 'utf8');
    const categoriesContent = fs.readFileSync(CATEGORIES_MD, 'utf8');
    const productsContent = fs.readFileSync(PRODUCTS_MD, 'utf8');

    // --- Parse Categories from Services_Categories.md ---
    interface Category {
        id: string;
        name: { en: string; vi: string };
        description: { en: string; vi: string };
        image: string;
        icon: string;
        order?: number;
    }
    const categories: Category[] = [];
    const categoryLines = categoriesContent.split('\n');
    let currentCategory: Category | null = null;
    let categoryOrder = 0; // Will be 10, 20, 30, etc.

    for (let i = 0; i < categoryLines.length; i++) {
        const line = categoryLines[i].trim();
        if (line.startsWith('## **')) {
            if (currentCategory) categories.push(currentCategory);
            categoryOrder += 10; // Increment by 10 for each category
            const name = titleCase(line.replace(/## \*\*(.*?)\*\*/, '$1').trim());
            currentCategory = {
                id: slugify(name),
                name: { en: name, vi: name }, // Default vi to en
                description: { en: '', vi: '' },
                image: '',
                icon: 'spa',
                order: categoryOrder
            };
        } else if (line && currentCategory && !line.startsWith('#')) {
            currentCategory.description.en = (currentCategory.description.en + ' ' + line).trim();
            currentCategory.description.vi = currentCategory.description.en;
        }
    }
    if (currentCategory) categories.push(currentCategory);

    console.log(`Parsed ${categories.length} categories.`);

    // --- Parse Services from Services.md ---
    interface Service {
        id: string;
        slug: string;
        name: { en: string; vi: string };
        description: { en: string; vi: string };
        price: number;
        category: string;
        image: string;
        duration?: number;
    }
    const services: Service[] = [];
    const serviceLines = servicesContent.split('\n');
    let currentServiceCategory = '';
    let currentService: Service | null = null;

    // Helper to push current service
    const pushService = () => {
        if (currentService) {
            if (!currentService.category) currentService.category = currentServiceCategory;
            // Try to fix Xerf category mismatch if any
            if (currentServiceCategory === 'xerf-skin-lifting') {
                // Identify if it's the category or the service
            }
            services.push(currentService);
            currentService = null;
        }
    };

    for (let i = 0; i < serviceLines.length; i++) {
        const line = serviceLines[i].trim();

        // Detect Category Header (H1 or some H2 used as block)
        // The structure in Services.md has # **CATEGORY** and ## **CATEGORY**
        // We match these to the categories we parsed.

        // Check if line matches a known category name
        const headerMatch = line.match(/^#+ \*\*(.*?)\*\*/);
        if (headerMatch) {
            const headerName = headerMatch[1].trim();
            // Use slugified comparison for reliable matching (handles case differences)
            const headerSlug = slugify(headerName);
            const matchedCat = categories.find(c => slugify(c.name.en) === headerSlug);

            if (matchedCat) {
                pushService();
                currentServiceCategory = matchedCat.id;
                continue;
            }
        }

        // Detect Service Header
        // Usually ### **Service Name**
        // Or ## **Service Name** (if under H1 category)
        // But exclude if it was mapped to a category above.

        if (line.startsWith('### **') || line.startsWith('## **') || line.startsWith('**')) {
            // Potential service title
            // Extract title
            let title = line.replace(/^[#\*\s]+/, '').replace(/[\*\s]+$/, '');

            // Skip if this is actually a known category (covered above) or empty
            if (!title) continue;

            // Filter out known disclaimer lines
            if (title.toLowerCase().includes('please shave')) continue;

            // Filter out informational headers (not actual services)
            const infoPatterns = [
                /^indications/i,
                /^treatment areas/i,
                /^what is /i,
                /^how does/i,
                /^benefits of/i,
                /^why choose/i,
                /^recommended for/i,
                /^all ivy pmu services/i,
                /^treatment areas for/i,
                /^key benefits/i,
                /^key effects/i,
                /^mechanism of action/i,
                /^advantages/i,
                /^benefits for/i,
                /^results \& treatment/i,
                /^the future of/i,
                /^clear skin\./i,
                /^rooted in ritual/i,
                /^recommended package/i,
                /^prp \/ prf pricing/i,
                /^\d+ session/i, // "1 SESSION", "2 SESSIONS PACKAGE"
            ];
            if (infoPatterns.some(p => p.test(title))) continue;

            // Also skip very short or symbol-only lines
            if (title.length < 3 || /^[⸻—─\-]+$/.test(title)) continue;

            // Check if previous service needs pushing
            // But wait, " **90 mins – $125** " is a detail line, not a title.
            // Titles usually don't have numbers immediately.

            if (title.match(/^\d.*mins/i)) {
                // Detail definition for current service
                if (currentService) {
                    currentService.duration = parseDuration(title);
                    currentService.price = parsePrice(title);
                }
                continue;
            }

            // If line is just bold text and looks like a service name
            if (line.startsWith('### ') || line.startsWith('## ')) {
                pushService();
                const serviceName = titleCase(title);
                currentService = {
                    id: slugify(title),
                    slug: slugify(title),
                    name: { en: serviceName, vi: serviceName },
                    description: { en: '', vi: '' },
                    price: 0,
                    category: currentServiceCategory,
                    image: ''
                };
            } else if (line.startsWith('**') && line.endsWith('**') && !line.includes('$')) {
                // Handle cases like "**Lips**" under a section
                // But skip if it looks like an info header
                const cleanTitle = title.replace(/[*]/g, '').trim();
                if (infoPatterns.some(p => p.test(cleanTitle))) continue;

                pushService();
                const serviceName = titleCase(title);
                currentService = {
                    id: slugify(title),
                    slug: slugify(title),
                    name: { en: serviceName, vi: serviceName },
                    description: { en: '', vi: '' },
                    price: 0,
                    category: currentServiceCategory,
                    image: ''
                };
            }
        }

        // Description and Details
        if (currentService && !line.startsWith('#') && !line.startsWith('**')) {
            if (line.includes('$') && currentService.price === 0) {
                // Try to find price in a line if not found in header
                const extractedPrice = parsePrice(line);
                if (extractedPrice > 0) currentService.price = extractedPrice;
            } else {
                currentService.description.en = (currentService.description.en + ' ' + line).trim();
                currentService.description.vi = currentService.description.en;
            }
        }
    }
    pushService();

    console.log(`Parsed ${services.length} services.`);

    // --- Parse Products from products.md ---
    interface Product {
        id: string;
        slug: string;
        name: { en: string; vi: string };
        category: string;
        price: number;
        description: { en: string; vi: string };
        inStock: boolean;
        stockQuantity: number;
        image: string;
    }
    const products: Product[] = [];
    const productLines = productsContent.split('\n');
    let currentProduct: Product | null = null;

    // Default category for these unclassified products
    const productCategory = {
        id: "skincare", name: { en: "Skincare", vi: "Chăm Sóc Da" }, icon: "spa", color: "#0ABAB5", description: { en: "Premium skincare", vi: "Chăm sóc da cao cấp" }
    };

    for (const line of productLines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('### ')) {
            if (currentProduct) products.push(currentProduct);
            const name = trimmed.replace('### ', '').trim();
            currentProduct = {
                id: slugify(name),
                slug: slugify(name),
                name: { en: name, vi: name },
                category: 'skincare',
                price: 0,
                description: { en: name, vi: name },
                inStock: true,
                stockQuantity: 100, // Default
                image: ""
            };
        } else if (trimmed.startsWith('Price:')) {
            if (currentProduct) {
                currentProduct.price = parsePrice(trimmed);
            }
        }
    }
    if (currentProduct) products.push(currentProduct);

    console.log(`Parsed ${products.length} products.`);

    // --- Write JSON ---

    // Services JSON
    const servicesJson = {
        categories: categories,
        services: services
    };

    fs.writeFileSync(SERVICES_JSON, JSON.stringify(servicesJson, null, 2));

    // Products JSON
    // Preserve existing structure but replace products list? 
    // User said "json data old", so we should replace.
    // We need categories for products too. I'll include the default one.
    const productsJson = {
        categories: [productCategory],
        products: products
    };

    fs.writeFileSync(PRODUCTS_JSON, JSON.stringify(productsJson, null, 2));

    console.log('JSON files updated successfully.');
}

updateData().catch(console.error);
