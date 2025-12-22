import { getPayloadClient } from '../src/lib/payload';
import config from '../payload.config';

// Raw Content from Services Categories.md
const CATEGORIES_MD = `
## **PROFESSIONAL FACIALS**

Professional Facials at IVY Beauty & Spa are designed to address the skin’s needs from cleansing and hydration to lifting, brightening, and overall rejuvenation. Each treatment is carefully customized based on expert skin analysis, combining advanced techniques with medical-grade products to deliver visible, long-lasting results. These facials not only improve skin health but also provide deep relaxation and a radiant, balanced complexion.

## **SPECIAL FACIAL TREATMENTS**

Special Facial Treatments at IVY Beauty & Spa are designed for clients seeking advanced, targeted skin solutions beyond traditional facials. These treatments combine cutting-edge technologies, bio-active ingredients, and medical-grade protocols to address specific concerns such as dehydration, aging, loss of elasticity, uneven texture, and congested skin—delivering visible, refined results.

## **MEDICAL SKIN TREATMENTS**

Medical Skin Treatments at IVY Beauty & Spa are designed to address complex skin concerns such as melasma, acne, aging, and overall skin deterioration. Each treatment is built on medical-grade protocols and advanced technologies to deeply repair, restore, and rejuvenate the skin from within—delivering visible and long-lasting improvements.

## **THE IVY SIGNATURE PACKAGE**

The IVY Signature Package is a fully personalized skin transformation journey, created for clients seeking comprehensive, long-term results. By combining top-tier medical technologies, advanced treatments, and expert skin analysis, this exclusive program is designed to dramatically improve skin quality, structure, and overall appearance.

## **SKIN CONDITIONS – ADVANCED TREATMENTS**

Our Advanced Skin Condition Treatments are specifically developed to correct acne, scars, oily skin, enlarged pores, and post-acne damage. Each protocol targets the root cause of the condition while supporting skin healing, regeneration, and long-term balance using medical-grade solutions.

## **MEDICAL AESTHETIC INJECTABLE SERVICES**

Medical Aesthetic Injectable Services at IVY Beauty & Spa are designed to enhance facial harmony, restore volume, and rejuvenate the skin with precision and safety. Using clinically approved injectables such as Botox®, dermal fillers, biostimulators, and PRP/PRF, each treatment is carefully customized to achieve natural-looking, balanced, and long-lasting results.

## **IV THERAPY & WELLNESS INFUSIONS**

IV Therapy & Wellness Infusions at IVY Beauty & Spa deliver essential vitamins and nutrients directly into the bloodstream for maximum absorption and optimal effectiveness. Designed to support skin health, energy levels, immune function, and overall well-being, these infusions offer a powerful inside-out approach to beauty and wellness.

## **XERF SKIN LIFTING**

XERF Skin Lifting is a next-generation, non-invasive rejuvenation technology designed to lift, firm, and restore facial structure from deep within the skin. By targeting the dermis and subcutaneous layers, XERF stimulates collagen and elastin regeneration, delivering immediate tightening and long-term structural rejuvenation—without needles or downtime.

## **HEAD SPA**

IVY Oriental Head Spa is a deeply relaxing, ritual-inspired treatment that restores balance to both body and mind. Combining herbal cleansing, acupressure massage, and gentle facial lifting techniques, this experience relieves tension in the scalp, neck, shoulders, and upper back while promoting circulation and mental clarity.

## **BODY TREATMENTS**

Body Treatments at IVY Beauty & Spa are designed to smooth, brighten, and rejuvenate the skin while supporting detoxification and overall body confidence. Using advanced exfoliation, brightening protocols, and targeted treatments, each service improves skin texture, tone, and comfort.

## **SWEDEN RELAXATION MASSAGE**

Sweden Relaxation Massage focuses on releasing physical tension while calming the nervous system. Through rhythmic strokes, warm stones, and herbal techniques, this massage promotes circulation, muscle relaxation, and deep mental ease.

## **PERMANENT MAKEUP**

Permanent Makeup at IVY Beauty & Spa enhances natural features with precision, balance, and long-lasting definition. Each PMU service is carefully customized to complement facial structure, skin tone, and personal style while maintaining a soft, natural look.

## **EYELASH EXTENSIONS, WAXING & LASER HAIR REMOVAL**

This service group offers complete beauty refinement—from enhancing the eyes to achieving smooth, hair-free skin. Using professional techniques and advanced technology, each treatment focuses on comfort, precision, and long-lasting results.

## **VALUE PACKAGES**

IVY Value Packages are thoughtfully curated combinations designed to deliver the ultimate spa experience at exceptional value. By pairing complementary treatments, these packages provide deeper relaxation, enhanced skin benefits, and extended self-care in one seamless journey.
`;

const SERVICES_MD = `
# **PROFESSIONAL FACIALS**

*Deep Cleansing. Relaxation. Radiant Glow*

### **Ivy’s Signature Facial**

**90 mins – $125**  
 A fully customized facial based on expert skin analysis. This treatment deeply cleanses, hydrates, and restores your skin’s natural glow. Ideal for all skin types looking for balanced, radiant skin.

### **Detox CO₂ Facial**

**90 mins – $190**  
 A skin detox powerhouse. CO₂ infusion removes toxins, targets acne-causing bacteria, and oxygenates the skin – leaving it visibly clearer, brighter, and refreshed.

### **Lift & Tone Facial**

**90 mins – $250**  
 A non-invasive facial workout. Microcurrent lifts and tones facial muscles, while radiofrequency firms and tightens the skin. Reduces fine lines, boosts collagen, and restores youthful definition.

### **Snow White Brightening Facial**

**90 mins – $250**  
 Designed to combat dullness and uneven skin tone. Helps fade dark spots and acne marks, unveiling a brighter, more luminous complexion.

# **SPECIAL FACIAL TREATMENTS**

## **HydraFacial**

**90 mins – $250**  
 A multi-step treatment using advanced Vortex technology. Gently exfoliates, deeply extracts impurities, and infuses hydration for instantly smooth, radiant, healthy-looking skin.

## **Nano Diamond Silk Facial**

**90 mins – $250**  
 Nano diamond technology combined with bio-active serums helps reconnect broken collagen fibers, activate cell regeneration, enhance nutrient absorption, and increase skin elasticity.

---

## **24K Pure Gold Facial**

**90 mins – $290**  
 An ultra-luxurious experience with 24K gold mask. Stimulates collagen production, firms the skin, boosts elasticity, and delivers a radiant “red-carpet” glow.

## **Eye Collagen Treatment**

**60 mins – $100**  
 Targets puffiness, dark circles, and fine lines. Collagen infusion revitalizes the delicate eye area, improves elasticity, and restores brightness.

## **Back Facial**

**90 mins – $350**  
 A deep-cleansing and exfoliating treatment designed to address acne and congestion on the back. Clears pores, smooths texture, and refreshes the skin.

# **MEDICAL SKIN TREATMENTS**

*Melasma. Acne. Aging. Total Skin Rejuvenation.*

## **Skin Detox**

**1 session – $500**  
 Hit reset on your skin. This deep-cleansing treatment flushes out toxins, unclogs pores, and reboots your skin’s health.

## **Skin Renewal Treatment**

**$800 – $1000/session**  
 Say goodbye to dull, tired skin. This advanced treatment restores smoothness, bounce, and a healthy glow in just one session.

---

## **Melasma & Freckles Solution**

**$2,800 / 3 sessions**  
 Targeted, powerful, proven. Designed to break down stubborn pigmentation and melasma for clearer, more even-toned skin.

## **Skin Tag & Mole Removal**

**Starting from $50**  
 Quick, safe, and precise. Remove unwanted skin tags or moles with zero hassle and minimal downtime.

---

## **VIP Whitening Program**

**$1,800 / 3 sessions**  
 Turn up the radiance. This exclusive brightening series evens out skin tone, fades discoloration, and reveals a glowing, luminous complexion.

# **THE IVY SIGNATURE PACKAGE**

## **THE IVY SIGNATURE PACKAGE**

**$5,000 – $10,000**

Treatment journey gives skin revolution. This fully personalized program combines top-tier medical technologies to dramatically transform your skin.

*Built on science. Backed by results. Trusted by thousands.*

# **SKIN CONDITIONS ADVANCED TREATMENTS**

*For Acne – Scars – Oily Skin – Enlarged Pores*

## **Skin Detox**

**$500/session**  
 A skin-reset essential. This deep-purifying facial unclogs pores, detoxifies the skin, and rebalances oil production—leaving your skin clean, calm, and radiant.

---

## **Acne Scars & Blemish Revision**

**From $200/session**  
 **Packages: $4,000 – 6,000**  
 Designed for post-acne recovery, this corrective treatment fades scars, minimizes enlarged pores, and evens out tone for smooth, renewed skin.

---

## **Back Acne & Folliculitis Solution**

**3 sessions – $2,500 – 4,000**  
 A powerful protocol for stubborn body breakouts. Combining biological peels and modern light therapy, it clears active acne, soothes inflammation, and prevents future flare-ups.

**Clear skin. Smooth texture. Confidence restored.**

# **MEDICAL AESTHETIC INJECTABLE SERVICES**

## **BOTULINUM TOXIN (BOTOX®)**

Botox - $9.5 / unit

**Treatment Areas**	

- Forehead lines

- Glabellar lines (frown lines between the eyebrows)

- Brow lift

- Nasal lines (bunny lines)

- Chin dimpling

- Masseter reduction for facial slimming (V-line)

- Gummy smile correction – $80 / per treatment

- Neck lines

- Hyperhidrosis treatment (underarms, hands)

- Nasal flare reduction

## **DERMAL FILLERS**

Stylage	- $599 / 1cc  
Juvederm	- $649 / 1cc

**Indications / Treatment Areas**  
- Sunken cheeks and cheek enhancement  
- Lip enhancement  
- Recessed or short chin correction for facial balance  
- Tear trough correction (dark circles, hollowness)  
- Nasolabial folds and marionette lines  
- Temple hollowing  
- Jawline contouring  
- Scar correction  
- Forehead augmentation

## **BIO STIMULATORS (COLLAGEN STIMULATION)**

Sculptra® -	$799

**Treatment Areas for Sculptra®**  
- Face  
- Temples  
- Buttocks

***What is Sculptra®?***  
Sculptra® is an injectable biostimulator formulated with Poly-L-Lactic Acid (PLLA). It works by stimulating the body’s natural collagen production, helping restore facial volume, improve skin texture, and achieve long-lasting rejuvenation from within.

As a collagen-stimulating treatment, Sculptra® delivers gradual, natural-looking results with effects that may last up to 2 years.

## **RADIESSE® – BIOSTIMULATOR & STRUCTURAL FILLER**

Radiesse® – $799

**Treatment Areas for Radiesse®:**

* Face  
* Temples  
* Jawline  
* Neck  
* Décolletage  
* Buttocks enhancement  
* Hands  
* Legs  
* Abdomen  
* Other areas as clinically indicated

## **PRP / PRF – AUTOLOGOUS BLOOD THERAPY**

PRP (Platelet-Rich Plasma) and PRF (Platelet-Rich Fibrin) are regenerative aesthetic treatments derived from the client’s **own blood**. Both therapies utilize platelets to promote tissue healing and skin rejuvenation.

**PRF is an advanced generation treatment**, offering superior benefits compared to PRP:

* Formation of a natural **3D fibrin matrix**  
* **Slow and sustained release** of growth factors  
* **No chemical anticoagulants**, reducing the risk of allergic reactions  
* Enhanced skin and tissue regeneration

### **PRP / PRF Pricing**

**PRP**

* **$400 / area**
* **$600 / full face**

**PRF**

* **$500 / area**
* **$749 / full face**
   *(Includes under-eye injections, temples, nasolabial folds, and full-face & neck microneedling)*

---

### **PRP FOR HAIR LOSS TREATMENT**

* **$449 / session** – small area

* **$649 / session** – large area or full scalp

---

## **PRF UNDER-EYE REJUVENATION**

PRF (Platelet-Rich Fibrin) under-eye rejuvenation is a safe autologous treatment that utilizes the patient’s own blood. After centrifugation (without anticoagulants), a fibrin-rich matrix containing platelets, white blood cells, and stem cells is obtained and injected or applied to the under-eye area.

This treatment helps **reduce fine lines, dark circles, and acne scars** by stimulating collagen production and tissue regeneration, delivering natural and long-lasting results.

### **Mechanism of Action**

* Blood is drawn and centrifuged to obtain PRF, a biologically active fibrin matrix rich in growth factors

* Growth factors are released gradually, stimulating collagen and elastin synthesis, angiogenesis, and skin cell renewal

### **Benefits for the Under-Eye Area**

* Reduction of fine lines and wrinkles  
* Improvement of dark circles  
* Enhanced skin firmness and elasticity  
* Improvement of shallow acne scars

### **Advantages**

* Safe and biocompatible (autologous material)  
* Natural rejuvenation through the body’s self-repair mechanism  
* Long-lasting results, up to **1 year or longer**

### **Results & Treatment Frequency**

* Visible improvement typically appears after **4–6 weeks**  
* Regenerative effects continue over **6–9 months**  
* Maintenance treatments may be recommended every **3–6 months**, depending on individual skin condition

## **BAP (BIO AESTHETIC POINTS)**

**Jalupro® or Profhilo® – $799 / 1 syringe**

---

## **MESOTHERAPY – SKIN REJUVENATION INJECTIONS**

* **Vamp / Salmon DNA** – **$690 / syringe**  
   *(Comparable to Rejuran®)*  
* **Exosome Therapy** – **$790 / session**  
* **HA / Peptides** – **$659 / session**

---

## **FAT DISSOLVING INJECTIONS**

* Double chin – **$339 / session**  
* Abdomen, arms – **$599 / session**

# **IV THERAPY & WELLNESS INFUSIONS**

## **VITAMIN THERAPY (INTRAVENOUS NUTRIENT INFUSION)**

* **Multivitamins IV** – **$219 / session**  
* **Glutathione IV** – **$250 / session** *(skin brightening)*  
* **Biotin IV** – **$219 / session** *(hair loss support / hair growth stimulation)*

---

### **BENEFITS OF IV VITAMIN THERAPY**

IV Vitamin Therapy has become increasingly popular worldwide among wellness and aesthetic enthusiasts. This advanced treatment delivers vitamins and essential nutrients **directly into the bloodstream**, allowing for **maximum absorption** and faster, more effective results compared to oral supplementation.

**Key benefits of IV Vitamin Therapy include:**

* Detoxification support

* Increased energy levels

* Anti-aging benefits

* Immune system enhancement

* Support in disease prevention

* Whole-body cleansing

* Support in reducing arterial blood clot formation

* Relief from chronic fatigue

---

## **GLUTATHIONE IV – SKIN BRIGHTENING & ANTI-AGING**

**Glutathione IV – $250 / session**

Glutathione IV therapy contains the powerful antioxidant **glutathione**, which helps **inhibit melanin production**, brighten the skin from within, reduce hyperpigmentation such as melasma and freckles, and support overall anti-aging.

**Key effects of Glutathione IV:**

* **Melanin inhibition:** Suppresses the enzyme Tyrosinase, reducing the production of dark melanin (eumelanin) while promoting lighter melanin (pheomelanin).  
* **Strong antioxidant action:** One of the body’s most powerful antioxidants, protecting cells from free radical damage, slowing aging, and strengthening the immune system.

---

## **WHAT IS BIOTIN?**

Biotion, also known as **Vitamin H or Vitamin B7**, is a water-soluble vitamin essential for overall health. It plays a crucial role in **converting carbohydrates, fats, and proteins into energy**.

Biotin also helps support:

* Healthy hair, skin, and nails  
* Eye health  
* Liver function  
* Nervous system health  
* Hair strength and growth in cases of thinning or hair loss

# **XERF SKIN LIFTING**

**The Future of Non-Invasive Rejuvenation**

### **Top Skin Lifting**

**1 SESSION**

* **Full face: $1,500 | Regular: $2,500**  
* **Face + Neck: $2,000 | Regular: $3,000**  
* **Half face: $1,100 | Regular: $2,000**

**⸻**

**2 SESSIONS PACKAGE**

**Recommended package**

* **Full face: $3,000 | Regular: $5,000**  
* **Face + Neck: $3,500| Regular: $6,000**  
* **Half face: $2,100 | Regular: $4,000**  
  ✓ No pain.  
  ✓ No needles.  
  ✓ No downtime.  
  ✓ Immediate firming effect on jawline, cheeks, brow, and eyes.  
  ✓ Structural rejuvenation that lasts.

Harnessing SOFT™ technology by Cynosure Lutronic, XERF reaches where aging begins—deep in the dermis and subcutaneous layers.  
 It rebuilds collagen and elastin from within, naturally lifting and redefining facial contours.

# **HEAD SPA**

**Rooted in Ritual – Relaxation for Mind**

## **IVY Oriental Head Spa**

**$120**

Indulge in an Eastern-inspired renewal ritual.  
 A botanical herbal shampoo merges with acupressure massage across the scalp, neck, shoulders, and back, followed by a lifting mini facial.  
 More than just a treatment—it’s a sanctuary of stillness and restoration for both skin and spirit.

# **BODY TREATMENTS**

*Smooth – Brighten – Renew*

### **Full Body Scrub & Whitening**

**3 sessions – $2,400**  
 Reveal smoother, more luminous skin with this luxurious trio. Gentle exfoliation removes dull buildup, brightens tone, and revives your body with lasting radiance and confidence.

### **Underarm Odor & Brightening Therapy**

**3 sessions – $1,200**  
 A focused protocol combining biological peeling and laser care to neutralize odor and visibly lighten underarm skin—leaving you fresh, even-toned, and confidently bare.

### **Keratosis Pilaris**

**$2,500 (3 sessions)**  
 Target rough, bumpy skin with this gentle resurfacing solution. Dissolves keratin buildup and improves ingrown hair concerns, revealing smoother, softer skin on arms or thighs.

# **SWEDEN RELAXATION MASSAGE**

*Ease the body. Quiet the mind.*

## **Hot Stone Body Massage**

30 min – $60  
 60 min – $100  
 90 min – $140  
 120 min – $180  
 Warm basalt stones melt away tension, paired with expert strokes to restore balance and deep relaxation throughout the body.

## **Herbal Foot Massage**

30 min – $60  
 60 min – $100  
 This revitalizing therapy combines ancient herbal compress and reflexology techniques to relieve leg fatigue, promote circulation, and restore grounded calm.

## **Downsize Belly Sculpting Massage**

**$160**  
 Firm, tone, and detox. A focused abdominal massage stimulates circulation, supports internal cleansing, and defines the waistline. Ideal for postnatal care or targeted slimming.

# **PERMANENT MAKEUP**

*Effortless beauty, precisely defined*

**All IVY PMU services include 2 sessions:**

1. Initial Application  
2. Perfecting Touch-Up within 3 Months

### **Brows**

**Ombre Shading – $500–650**  
 Softly shaded brows with a gradient finish for a naturally fuller look.

**Brows Correction – $650**  
 Revise shape or color from previous work. Includes detailed reshaping and tonal correction.

**Combo Laser Removal & Correction – $1000-1200**  
 For brows with old pigment or incorrect shapes, we offer tailored plans to remove and redefine with precision.

### **Lips**

**Lip Tint / Shading – $650**  
 Adds a soft flush of color and youthful definition to lips. Evens tone and enhances shape naturally.

### **Eyeliner**

**Top Liner – $500**  
 Defines and lifts the eyes with a precise line that stays smudge-free, all day.

**Bottom Liner – $350**  
 Enhances the lower lash line subtly for extra depth and balance.

# **EYELASH EXTENSIONS, WAXING & LASER HAIR REMOVAL**

## **EYELASH EXTENSIONS**

*Volume – Definition – All-day glamour*

Classic – $150  
 Volume – $200  
 Mega Volume – $240  
 Lash Removal – $35

---

## **WAXING**

*Smooth skin, perfectly defined*

Eyebrows – $15  
Upper Lip – $12  
 Half Legs – $30  
 Full Arms – $40  
 Chin – $12  
 Full Legs – $60  
 Half Arms – $30  
 Back – $45  
 Underarms – $20  
 Full Face – $45  
 Brazilian – $60+

---

## **LASER HAIR REMOVAL**

*Safe – Effective – No heat – Comfort – Long-lasting smoothness*  
 Free consultation available.

Lips – $65  
 Chin – $70  
 Full Face – $165  
 Chest – $210  
 Lower Legs – $155  
 Underarms – $105  
 Full Arms – $165  
 Brazilian – $115+  
 Bikini – $165  
 Full Legs – $290  
 Full Body – $425  
 Full Back – $165

**Please shave the area within 24 hours of your session to maximise the effect.**

# **VALUE PACKAGES**

*Curated experiences – better together*

| Combo | Name | Inclusions | Duration | Price |
| ----- | ----- | ----- | ----- | ----- |
| 01 | **Combo 1** | Facial + Body Massage | 120 min | **$190** |
| 02 03 | **Combo 2 Combo 3** | Facial + Head Spa Facial + Foot Massage  | 120 min 120 min | **$190 $190** |
| 04 | **Combo 4** | Head Spa + Body Massage  | 120 min | **$190** |
| 05 | **Combo 5** | Facial + Body + Head Spa   | 180 min | **$280** |
| 06 | **Combo 6** | Facial + Body + Foot + Head Spa  | 240 min | **$360** |
`;

// Helper to slugify
const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/[^\w-]+/g, '-').replace(/--+/g, '-').replace(/^-+|-+$/g, '');

// Parse Categories
const parseCategories = (md: string) => {
    const blocks = md.split(/^## \*\*(.+)\*\*$/gm);
    // blocks[0] is empty or intro
    const categories: any[] = [];
    for (let i = 1; i < blocks.length; i += 2) {
        const title = blocks[i].trim();
        const desc = blocks[i + 1].trim();
        categories.push({
            name: title.replace(' – ', ' - ').replace('PMU)', 'PMU'), // Normalise name if needed
            slug: slugify(title),
            description: desc,
            type: 'service',
            children: [] // Services
        });
    }
    return categories;
};

function parseServices(md: string) {
    const sections = md.split(/^# \*\*(.+)\*\*/gm);
    // sections[0] = empty
    // sections[1] = Category Name
    // sections[2] = Content
    const serviceMap: Record<string, any[]> = {};

    for (let i = 1; i < sections.length; i += 2) {
        let catName = sections[i].trim();
        // Normalize map keys to match categories
        // Ensure consistent dash usage (replace any En Dash or Em Dash with Space-Hyphen-Space or whatever matches Category)
        // In parseCategories, we didn't do heavy replace other than slugify. But the Category Name was taken accurately from MD.
        // "SKIN CONDITIONS – ADVANCED TREATMENTS" has an En Dash.

        // Fix the specific mismatch:
        if (catName === 'SKIN CONDITIONS ADVANCED TREATMENTS') {
            catName = 'SKIN CONDITIONS – ADVANCED TREATMENTS';
        }

        const content = sections[i + 1].trim();
        const services: any[] = [];

        // Special case for VALUE PACKAGES table
        if (catName.includes('VALUE PACKAGES')) {
            const lines = content.split('\n');
            // Skip header lines
            for (const line of lines) {
                if (line.startsWith('|') && !line.includes('-----') && !line.includes('Price')) {
                    const cols = line.split('|').map(c => c.trim()).filter(c => c);
                    // | Combo | Name | Inclusions | Duration | Price |
                    // cols[0]=Combo, cols[1]=Name, cols[2]=Inclusions, cols[3]=Duration, cols[4]=Price
                    if (cols.length >= 5) {
                        const name = cols[1].replace(/\*\*/g, '');
                        const desc = cols[2];
                        const durStr = cols[3];
                        const priceStr = cols[4].replace(/\*\*/g, '');

                        // Parse price/duration
                        const priceMatch = priceStr.match(/\$\s?([0-9,.]+)/);
                        const price = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : 0;

                        const durMatch = durStr.match(/(\d+)\s*min/);
                        const duration = durMatch ? parseInt(durMatch[1]) : 60;

                        services.push({
                            name: name,
                            price,
                            duration,
                            description: desc,
                            slug: slugify(name)
                        });
                    }
                }
            }
        } else {
            // Standard parsing
            const blocks = content.split(/^(?:###|##) \*\*(.+)\*\*$/gm);

            for (let j = 1; j < blocks.length; j += 2) {
                const sName = blocks[j].trim();
                const sContent = blocks[j + 1].trim();

                // Extract Price/Duration
                let price = 0;
                let duration = 60; // default
                let desc = sContent;

                const metaLineRegex = /\*\*(.+)\*\*/;
                const metaMatch = sContent.match(metaLineRegex);

                if (metaMatch) {
                    const metaText = metaMatch[1];
                    if (metaText.includes('$')) {
                        const priceMatch = metaText.match(/\$\s?([0-9,.]+)/);
                        if (priceMatch) {
                            price = parseFloat(priceMatch[1].replace(/,/g, ''));
                        }
                    }
                    if (metaText.includes('min')) {
                        const durMatch = metaText.match(/(\d+)\s*min/);
                        if (durMatch) {
                            duration = parseInt(durMatch[1]);
                        }
                    }
                }

                services.push({
                    name: sName,
                    price,
                    duration,
                    description: desc,
                    slug: slugify(sName)
                });
            }
        }
        serviceMap[catName] = services;
    }
    return serviceMap;
}

async function seed() {
    console.log('🌱 Seeding Services & Categories...');
    const payload = await getPayloadClient();

    // 1. Parse Data
    const categoryData = parseCategories(CATEGORIES_MD);
    console.log(`Parsed ${categoryData.length} categories.`);

    // 2. Process Categories
    const validCategoryIds: string[] = [];

    for (const cat of categoryData) {
        console.log(`Processing Category: ${cat.name}`);

        let existing = await payload.find({
            collection: 'categories',
            where: { slug: { equals: cat.slug } },
            limit: 1,
        });

        let catId;
        if (existing.docs.length > 0) {
            // Update EN
            const updated = await payload.update({
                collection: 'categories',
                id: existing.docs[0].id,
                data: {
                    name: cat.name,
                    description: cat.description,
                    type: 'service',
                },
                locale: 'en'
            });
            // Update VI
            await payload.update({
                collection: 'categories',
                id: existing.docs[0].id,
                data: {
                    name: cat.name,
                    description: cat.description,
                    type: 'service', // Ensure type is set in both just in case
                },
                locale: 'vi'
            });

            catId = updated.id;
            console.log(`Updated category: ${cat.name}`);
        } else {
            // Create (Defaults to EN usually, or configure locale)
            // We create with EN data first
            const created = await payload.create({
                collection: 'categories',
                data: {
                    name: cat.name,
                    slug: cat.slug,
                    description: cat.description,
                    type: 'service',
                },
                locale: 'en'
            });
            catId = created.id;

            // Then update VI
            await payload.update({
                collection: 'categories',
                id: catId,
                data: {
                    name: cat.name,
                    description: cat.description,
                },
                locale: 'vi'
            });
            console.log(`Created category: ${cat.name}`);
        }
        validCategoryIds.push(catId);
    }

    // 3. Disable/Delete old Service Categories
    const allServiceCategories = await payload.find({
        collection: 'categories',
        where: { type: { equals: 'service' } },
        limit: 1000,
    });

    for (const cat of allServiceCategories.docs) {
        if (!validCategoryIds.includes(cat.id)) {
            console.log(`Disabling (Deleting) old category: ${cat.name} (${cat.slug})`);
            await payload.delete({
                collection: 'categories',
                id: cat.id
            });
        }
    }

    // 4. Seed Services
    console.log('--- Seeding Services ---');
    const serviceMap = parseServices(SERVICES_MD);

    // Hardcoded mapping for "SKIN CONDITIONS – ADVANCED TREATMENTS" title mismatch if any
    // Logic: Iterate over validCategoryIds, find category name, look up in serviceMap

    for (const catId of validCategoryIds) {
        const category = await payload.findByID({ collection: 'categories', id: catId });
        // Fuzzy match category name
        // category.name could be string or object depending on how it was fetched (depth/locale)
        // But since we just updated it, usually findByID returns localized if not specified otherwise? 
        // Actually payload local API returns data in default locale unless specified.
        const catName = typeof (category as any).name === 'string'
            ? (category as any).name
            : ((category as any).name?.en || (category as any).name?.vi);

        // Find matching services
        // We might need to normalize keys
        let services = serviceMap[catName];

        // Fallback checks
        if (!services && catName) {
            // check for near matches
            const key = Object.keys(serviceMap).find(k => k.includes(catName) || catName.includes(k));
            if (key) services = serviceMap[key];
        }

        if (services) {
            console.log(`seeding ${services.length} services for ${catName}...`);
            for (const s of services) {
                const existing = await payload.find({
                    collection: 'services',
                    where: { slug: { equals: s.slug } },
                    limit: 1
                });

                const serviceDataCommon = {
                    price: s.price || 0,
                    duration: s.duration || 60,
                    category: catId,
                    classification: 'wellness', // Default
                    isInternal: false,
                    slug: s.slug
                };

                // Rich Text Structure for Description
                const descRichText = [{ children: [{ text: s.description }] }];


                if (existing.docs.length > 0) {
                    // Update EN
                    await payload.update({
                        collection: 'services',
                        id: existing.docs[0].id,
                        data: {
                            ...serviceDataCommon,
                            name: s.name,
                            description: descRichText
                        } as any,
                        locale: 'en'
                    });
                    // Update VI
                    await payload.update({
                        collection: 'services',
                        id: existing.docs[0].id,
                        data: {
                            name: s.name,
                            description: descRichText
                        } as any,
                        locale: 'vi'
                    });

                } else {
                    // Create EN
                    const createdS = await payload.create({
                        collection: 'services',
                        data: {
                            ...serviceDataCommon,
                            name: s.name,
                            description: descRichText
                        } as any,
                        locale: 'en'
                    });

                    // Update VI
                    await payload.update({
                        collection: 'services',
                        id: createdS.id,
                        data: {
                            name: s.name,
                            description: descRichText
                        } as any,
                        locale: 'vi'
                    });
                }
            }
        } else {
            console.log(`No services found for category: ${catName}`);
        }
    }

}

seed().then(() => {
    console.log('✅ Done.');
    process.exit(0);
}).catch(err => {
    console.error(err);
    process.exit(1);
});
