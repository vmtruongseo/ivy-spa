
import { getPayload } from 'payload'
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_FILE = path.resolve(__dirname, '../../../Website/assets/data/staff.json')

function slugify(text: string) {
    if (!text) return '';
    return text.toString().toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-');
}

async function seedUsersAndStaff() {
    console.log('🌱 Starting Users and Staff Seeding...')
    const payload = await getPayload({ config })

    // 0. Helpers
    const createRichText = (text: string) => ({
        root: {
            children: [
                {
                    children: [
                        {
                            detail: 0,
                            format: 0,
                            mode: "normal" as const,
                            style: "",
                            text: text || "",
                            type: "text",
                            version: 1
                        }
                    ],
                    direction: "ltr" as const,
                    format: "" as const,
                    indent: 0,
                    type: "paragraph",
                    version: 1
                }
            ],
            direction: "ltr" as const,
            format: "" as const,
            indent: 0,
            type: "root",
            version: 1
        }
    });

    // 1. Ensure Roles
    console.log('🎭 Ensuring Roles...');
    const ROLES = [
        { name: 'Admin', slug: 'admin' },
        { name: 'Super Manager', slug: 'super-manager' },
        { name: 'Branch Manager', slug: 'branch-manager' },
        { name: 'Receptionist', slug: 'receptionist' },
        { name: 'Doctor', slug: 'doctor' },
        { name: 'Nurse', slug: 'nurse' },
        { name: 'Therapist', slug: 'therapist' },
        { name: 'Staff', slug: 'staff' },
        { name: 'Customer', slug: 'customer' },
    ];
    const roleMap: Record<string, string> = {};
    for (const role of ROLES) {
        const existing = await payload.find({ collection: 'roles', where: { slug: { equals: role.slug } } });
        if (existing.docs.length > 0) roleMap[role.slug] = existing.docs[0].id;
        else {
            const newRole = await payload.create({ collection: 'roles', data: role });
            roleMap[role.slug] = newRole.id;
        }
    }

    // 2. Ensure Locations (Mapping)
    console.log('📍 Mapping Locations...');
    const locationMap: Record<string, string> = {};
    const locations = await payload.find({ collection: 'locations', limit: 100 });
    for (const loc of locations.docs) {
        const name = typeof loc.name === 'string' ? loc.name : (loc.name as any).en || (loc.name as any).vi;
        if (name.toLowerCase().includes('scarborough')) locationMap['scarborough'] = loc.id;
        if (name.toLowerCase().includes('woodbridge')) locationMap['woodbridge'] = loc.id;
        if (name.toLowerCase().includes('thornhill')) locationMap['thornhill'] = loc.id;
        if (name.toLowerCase().includes('north york')) locationMap['north-york'] = loc.id;
        if (name.toLowerCase().includes('mississauga')) locationMap['mississauga'] = loc.id;
    }

    // Role Mapper Helper
    const getRoleSlugs = (staffResult: any) => {
        const rawRole = (staffResult.role || "").toLowerCase();
        const rawTitle = (staffResult.title || "").toLowerCase();
        if (rawRole.includes('founder') || rawRole.includes('ceo')) return ['admin', 'branch-manager'];
        if (rawRole.includes('bod') || rawTitle.includes('bod') || rawRole.includes('manager')) return ['super-manager'];
        if (rawRole.includes('doctor') || rawTitle.includes('doctor') || rawRole.includes('medical')) return ['doctor'];
        if (rawRole.includes('nurse') || rawTitle.includes('nurse')) return ['nurse'];
        return ['staff'];
    };

    console.log('👥 Seeding Users and Staff...');
    const staffData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    const activeEmails = new Set<string>();

    for (const staff of staffData) {
        if (staff.id === 'staff-any') continue;

        // Email generation
        let email = `${slugify(staff.name)}@ivybeautyandspa.ca`;
        if (staff.id === 'ivy-nguyen') email = 'ivy.nguyen@ivyspa.com';
        if (staff.id === 'thanh-phan') email = 'thanh.phan@ivyspa.com';
        if (staff.id === 'johnny-nguyen') email = 'johnny.nguyen@ivyspa.com';
        if (staff.name === 'Tiffany Nguyen') email = 'tiffany.nguyen@ivyspa.com';

        activeEmails.add(email);
        const password = 'IvySpa@2025';
        const roleSlugs = getRoleSlugs(staff);
        let roleIds = roleSlugs.map(s => roleMap[s]).filter(Boolean);
        // Ensure at least one role exists
        if (roleIds.length === 0) {
            roleIds = [roleMap['staff']].filter(Boolean);
        }

        // --- Upsert User ---
        console.log(`  > Processing User: ${email} (${staff.name})...`);
        const existingUser = await payload.find({ collection: 'users', where: { email: { equals: email } } });
        let userId = '';

        const userData = {
            email,
            password,
            roles: roleIds,
            name: staff.name
        };

        if (existingUser.docs.length > 0) {
            userId = existingUser.docs[0].id;
            await payload.update({ collection: 'users', id: userId, data: { name: staff.name, roles: roleIds, password: password } });
        } else {
            const newUser = await payload.create({ collection: 'users', data: userData });
            userId = newUser.id;
        }

        // --- Upsert Staff Profile ---
        const staffLocations = (staff.locations || []).map((slug: string) => locationMap[slug]).filter(Boolean);
        const primaryLocation = staffLocations.length > 0 ? staffLocations[0] : null;

        const staffPayloadVI = {
            name: staff.name,
            title: staff.title,
            bio: createRichText(staff.bio),
            specialties: (staff.specialties || []).map((s: string) => ({ specialty: s })),
            experience: staff.experience || "Experienced",
            education: staff.education || "Certified Staff",
            languages: (staff.languages || []).map((l: string) => ({ language: l })),
            certifications: (staff.certifications || []).map((c: string) => ({ certification: c })),
            achievements: (staff.achievements || []).map((a: string) => ({ achievement: a })),

            email: email,
            roles: roleIds,
            imageUrl: staff.avatar,
            order: staff.displayOrder,
            location: primaryLocation,
            status: 'active' as const
        };

        const existingStaff = await payload.find({ collection: 'staff', where: { email: { equals: email } } });

        if (existingStaff.docs.length > 0) {
            const sId = existingStaff.docs[0].id;
            // Update VI
            const viDoc = await payload.update({ collection: 'staff', id: sId, data: staffPayloadVI, locale: 'vi' });

            // Prepare EN (Copy VI values but ensure correct structure)
            const staffPayloadEN = {
                ...staffPayloadVI,
                // Map arrays to preserve IDs from VI doc if needed, or Payload handles it?
                // Usually Arrays with IDs need matching.
                specialties: (staff.specialties || []).map((s: string, i: number) => ({ id: viDoc.specialties?.[i]?.id, specialty: s })),
                languages: (staff.languages || []).map((l: string, i: number) => ({ id: viDoc.languages?.[i]?.id, language: l })),
                certifications: (staff.certifications || []).map((c: string, i: number) => ({ id: viDoc.certifications?.[i]?.id, certification: c })),
                achievements: (staff.achievements || []).map((a: string, i: number) => ({ id: viDoc.achievements?.[i]?.id, achievement: a }))
            };

            await payload.update({ collection: 'staff', id: sId, data: staffPayloadEN, locale: 'en' });
        } else {
            const newS = await payload.create({ collection: 'staff', data: staffPayloadVI, locale: 'vi' });
            // EN
            const staffPayloadEN = {
                ...staffPayloadVI,
                specialties: (staff.specialties || []).map((s: string, i: number) => ({ id: newS.specialties?.[i]?.id, specialty: s })),
                languages: (staff.languages || []).map((l: string, i: number) => ({ id: newS.languages?.[i]?.id, language: l })),
                certifications: (staff.certifications || []).map((c: string, i: number) => ({ id: newS.certifications?.[i]?.id, certification: c })),
                achievements: (staff.achievements || []).map((a: string, i: number) => ({ id: newS.achievements?.[i]?.id, achievement: a }))
            };
            await payload.update({ collection: 'staff', id: newS.id, data: staffPayloadEN, locale: 'en' });
        }
    }

    console.log('🧹 Cleaning up inactive staff...');
    const allStaff = await payload.find({ collection: 'staff', limit: 1000 });
    for (const s of allStaff.docs) {
        if (s.email && !activeEmails.has(s.email as string)) {
            if (s.email === 'admin@ivyspa.com' || s.email.includes('admin@')) continue; // Skip admin
            if ((s as any).slug === 'staff-any') continue;

            console.log(`  x Deactivating staff: ${s.email}`);
            try {
                await payload.update({ collection: 'staff', id: s.id, data: { status: 'inactive' } });
            } catch (e) {
                console.log(`    (skipped due to validation error)`);
            }

            // Also disable user login?
            const u = await payload.find({ collection: 'users', where: { email: { equals: s.email } } });
            if (u.docs.length > 0) {
                console.log(`  x Disabling user login: ${s.email}`);
                try {
                    await payload.update({ collection: 'users', id: u.docs[0].id, data: { loginAttempts: 9999 } });
                } catch (e) {
                    console.log(`    (skipped user update)`);
                }
            }
        }
    }

    console.log('✅ Users and Staff seeding complete!')
    process.exit(0)
}

seedUsersAndStaff();
