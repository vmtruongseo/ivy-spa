import { getPayloadClient } from '../lib/payload';
import path from 'path';
import fs from 'fs';

const IMAGES_DIR = path.join(process.cwd(), '..', 'Brief_Information', 'WEB_IMAGES');

const FILES_TO_UPLOAD = [
    'tiffanyphan_A_beautiful_woman_undergoes_a_hyaluronic_acid_injec_c5f443d9-dece-4018-b80f-889b89fe365b.png',
    'tiffanyphan_A_realistic_medical_beauty_treatment_scene._A_patie_0eb6f35e-f292-4115-bf62-02166dbc3027.png',
    'tiffanyphan_aesthetic_skincare_injection_procedure_close-up_of__14117492-57cc-4b9b-96fd-312c504ad49e.png',
    'tiffanyphan_httpss.mj.runPQQ-nvME6_4_Close-up_of_a_high-tech_sk_ed3af795-b075-483b-a852-8a32924fe3a3.png',
    'tiffanyphan_httpss.mj.runUcGMQAj1Aac_hot_stone_massage_--v_7_c1cecffc-07f4-46ef-a219-eacce96e51a5.png',
    'tiffanyphan_httpss.mj.runyAtXuFonFO8_Deep_Tissue_Massage_A_clea_2c5a4c79-b582-48ca-bfb2-95061de5ea0b.png',
    'tiffanyphan_httpss.mj.runyY-KS88Wi_U_A_super_realistic_editoria_39a9fc5f-3803-4eef-9798-89822a30e5e1.png',
];

async function seedImages() {
    console.log('Initializing Payload...');
    const payload = await getPayloadClient();
    console.log('Payload initialized. Starting image upload...');
    console.log(`Looking for images in: ${IMAGES_DIR}`);

    if (!fs.existsSync(IMAGES_DIR)) {
        console.error(`ERROR: Directory not found: ${IMAGES_DIR}`);
        process.exit(1);
    }

    for (const filename of FILES_TO_UPLOAD) {
        const filePath = path.join(IMAGES_DIR, filename);
        if (!fs.existsSync(filePath)) {
            console.warn(`File not found: ${filePath}`);
            continue;
        }

        try {
            const fileBuffer = fs.readFileSync(filePath);

            const existing = await payload.find({
                collection: 'media',
                where: {
                    alt: { equals: filename }
                }
            });

            if (existing.docs.length > 0) {
                console.log(`Skipping existing: ${filename}`);
                continue;
            }

            console.log(`Uploading: ${filename}`);
            await payload.create({
                collection: 'media',
                data: {
                    alt: filename,
                },
                file: {
                    data: fileBuffer,
                    name: filename,
                    mimetype: 'image/png',
                    size: fileBuffer.length,
                },
            });
            console.log(`Success: ${filename}`);
        } catch (error) {
            console.error(`Error uploading ${filename}:`, error);
        }
    }

    console.log('Upload complete.');
    process.exit(0);
}

seedImages();
