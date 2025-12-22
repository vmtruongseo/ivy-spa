
import fs from 'fs';
import path from 'path';

// Fix paths relative to execution context
const MD_FILE = path.join(process.cwd(), '../Brief_Information/New Website Content 2025-12-20/staff.md');
const DATA_FILE = path.join(process.cwd(), '../Website/assets/data/staff.json');

function slugify(text: string) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
}

async function updateStaffData() {
    console.log('Reading files...');
    const mdContent = fs.readFileSync(MD_FILE, 'utf8');
    const currentStaffJson = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

    // Extract Preserved Profiles
    const preservedIds = ['ivy-nguyen', 'thanh-phan', 'johnny-nguyen', 'staff-any'];
    const preservedProfiles = currentStaffJson.filter((s: any) => preservedIds.includes(s.id));

    // Helper to find preserved profile by loose name match or ID
    const findPreserved = (name: string) => {
        // Try strict ID match known aliases
        if (name.includes('Ivy Nguyen')) return preservedProfiles.find((s: any) => s.id === 'ivy-nguyen');
        if (name.includes('Tiffany Phan') || name.includes('Thanh Phan')) return preservedProfiles.find((s: any) => s.id === 'thanh-phan');
        if (name.toLowerCase().includes('johnny')) return preservedProfiles.find((s: any) => s.id === 'johnny-nguyen');

        return null;
    };

    const newStaffList: any[] = [];
    const lines = mdContent.split('\n');

    let currentSection = '';
    let displayOrder = 1;

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        // Detect Sections
        if (trimmed.startsWith('## 1. Founder')) { currentSection = 'Founder'; continue; }
        if (trimmed.startsWith('## 2. Staffs')) { currentSection = 'Staff'; continue; }
        if (trimmed.startsWith('## 3. Nurses')) { currentSection = 'Nurse'; continue; }
        if (trimmed.startsWith('## 4.BOD')) { currentSection = 'BOD'; continue; }
        if (trimmed.startsWith('## 5. Doctors')) { currentSection = 'Doctor'; continue; }
        if (trimmed.startsWith('# Location') || trimmed.startsWith('# Thông tin template')) { currentSection = 'Stop'; continue; } // Stop parsing staff

        if (['Founder', 'Staff', 'Nurse', 'BOD', 'Doctor'].includes(currentSection)) {
            // Ignore "Role Supper Manager" line or similar if it's not a name
            if (trimmed.startsWith('Role')) continue;

            // Parse Name
            let name = trimmed;
            let role = currentSection;

            if (name.includes(':')) {
                const parts = name.split(':');
                name = parts[0].trim();
                // role = parts[1].trim(); // Use section as role usually, or keep specific role
            }

            // Clean name (remove extra info like "Tiffany Phan (THANH PHAN)")
            let cleanName = name;
            if (cleanName.includes('(')) cleanName = cleanName.split('(')[0].trim();

            // Check if preserved
            let profile = findPreserved(name);

            if (profile) {
                // Update displayOrder
                profile.displayOrder = displayOrder++;
                // Ensure available is true
                profile.available = true;
                newStaffList.push(profile);
            } else {
                // Create new placeholder profile
                // Skip if it looks like a header or garbage
                if (name.length < 2) continue;

                const id = slugify(cleanName);
                // Check duplicate in new list
                if (newStaffList.find(s => s.id === id)) continue;

                const newProfile = {
                    id: id,
                    name: cleanName,
                    title: currentSection, // Default title from section
                    role: currentSection === 'Staff' ? 'Staff' : currentSection,
                    avatar: "assets/images/mock/default-avatar.jpg", // Placeholder
                    bio: `Professional ${currentSection} at IVY Beauty & Spa.`,
                    specialties: [],
                    experience: "Experienced",
                    languages: ["Tiếng Việt", "English"], // Default
                    available: true,
                    featured: false,
                    displayOrder: displayOrder++
                };
                newStaffList.push(newProfile);
            }
        }
    }

    // Add 'staff-any' at the end if it exists in preserved
    const anyStaff = preservedProfiles.find((s: any) => s.id === 'staff-any');
    if (anyStaff) {
        anyStaff.displayOrder = 999;
        // Check if already in list to avoid duplicates (though it shouldn't be)
        if (!newStaffList.find(s => s.id === 'staff-any')) {
            newStaffList.push(anyStaff);
        }
    }

    // Explicitly check for Dr. Johnny Nguyen and add if missing
    const johnny = preservedProfiles.find((s: any) => s.id === 'johnny-nguyen');
    if (johnny && !newStaffList.find(s => s.id === 'johnny-nguyen')) {
        console.log('Restoring Dr. Johnny Nguyen...');
        johnny.displayOrder = displayOrder++;
        newStaffList.push(johnny);
        // Re-sort? List might have mixed order now.
        // But Johnny is usually high up. I'll push him and maybe sort by desire? 
        // User said "According to order priority... 1..5".
        // Johnny wasn't in list. So appending him is safe or inserting him?
        // Maybe insert after other doctors?
        // Finding index of last doctor or just push. Append is fine.
    }

    console.log(`Parsed ${newStaffList.length} staff profiles.`);

    // Write to file
    fs.writeFileSync(DATA_FILE, JSON.stringify(newStaffList, null, 2));
    console.log('Updated staff.json');
}

updateStaffData().catch(console.error);
