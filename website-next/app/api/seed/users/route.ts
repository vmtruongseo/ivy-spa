import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import type { User } from '@/payload-types';

export async function GET() {
  try {
    console.log('Starting seed process...');
    console.log('NODE_ENV:', process.env.NODE_ENV);
    // if (process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'test') {
    //   return NextResponse.json({ message: `Not allowed in production (Current: ${process.env.NODE_ENV})` }, { status: 403 });
    // }

    const payload = await getPayloadClient();

    // 1. Ensure Roles Exist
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
      const existingRole = await payload.find({
        collection: 'roles',
        where: { slug: { equals: role.slug } },
      });

      if (existingRole.docs.length > 0) {
        roleMap[role.slug] = existingRole.docs[0].id;
      } else {
        const newRole = await payload.create({
          collection: 'roles',
          data: role,
        });
        roleMap[role.slug] = newRole.id;
      }
    }

    // 2. Ensure Locations Exist
    const LOCATIONS = [
      {
        slug: 'mississauga',
        name: { en: 'Mississauga', vi: 'Mississauga' },
        isPrimary: true,
        address: {
          street: '800 Dundas Street E., Unit 101',
          city: 'Mississauga',
          province: 'ON',
          postalCode: 'L4Y 2B6',
          country: 'Canada',
          full: {
            en: '800 Dundas Street E., Mississauga ON, L4Y 2B6, Canada',
            vi: '800 Dundas Street E., Mississauga ON, L4Y 2B6, Canada'
          }
        },
        phone: '905-232-7899',
        email: 'IvyBeautyAndSpa@gmail.com',
        hours: {
          monday: { open: '10:00', close: '19:30', display: { en: '10:00 AM – 7:30 PM', vi: '10:00 AM – 7:30 PM' } },
          tuesday: { open: '10:00', close: '19:30', display: { en: '10:00 AM – 7:30 PM', vi: '10:00 AM – 7:30 PM' } },
          wednesday: { open: '10:00', close: '19:30', display: { en: '10:00 AM – 7:30 PM', vi: '10:00 AM – 7:30 PM' } },
          thursday: { open: '10:00', close: '19:30', display: { en: '10:00 AM – 7:30 PM', vi: '10:00 AM – 7:30 PM' } },
          friday: { open: '10:00', close: '19:30', display: { en: '10:00 AM – 7:30 PM', vi: '10:00 AM – 7:30 PM' } },
          saturday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          sunday: { open: '11:00', close: '18:00', display: { en: '11:00 AM – 6:00 PM', vi: '11:00 AM – 6:00 PM' } }
        },
        mapUrl: "https://share.google/P80XnOBnzqinbWUqz",
        embedMapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2889.4797007767447!2d-79.59678389999999!3d43.596552700000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b471c27aadd37%3A0x38b5df84e8de4f74!2sIVY%20Beauty%20%26%20Spa!5e0!3m2!1svi!2s!4v1762679324287!5m2!1svi!2s",
        coordinates: { lat: 43.596552700000004, lng: -79.59678389999999 }
      },
      {
        slug: 'scarborough',
        name: { en: 'Scarborough', vi: 'Scarborough' },
        isPrimary: false,
        address: {
          street: '3280 Midland Ave, Unit 19 & 20',
          city: 'Scarborough',
          province: 'ON',
          postalCode: 'M1V 5E7',
          country: 'Canada',
          full: {
            en: '3280 Midland Ave, Unit 19 & 20, Scarborough, ON, M1V 5E7, Canada',
            vi: '3280 Midland Ave, Unit 19 & 20, Scarborough, ON, M1V 5E7, Canada'
          }
        },
        phone: '416-397-1999',
        email: 'IvyBeautyAndSpa@gmail.com',
        hours: {
          monday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          tuesday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          wednesday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          thursday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          friday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          saturday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          sunday: { open: '11:00', close: '18:00', display: { en: '11:00 AM – 6:00 PM', vi: '11:00 AM – 6:00 PM' } }
        },
        mapUrl: "https://share.google/lWqFzST6ERBwjGepX",
        embedMapUrl: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d47244078.98147567!2d-151.1757778!3d43.7199054!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89d4d17004c42ea5%3A0x26049cbbf2c05f94!2sIVY%20Beauty%20%26%20Spa%20Scarborough!5e0!3m2!1svi!2s!4v1762672945313!5m2!1svi!2s",
        coordinates: { lat: 43.7199054, lng: -79.2941234 }
      },
      {
        slug: 'north-york',
        name: { en: 'North York', vi: 'North York' },
        isPrimary: false,
        address: {
          street: '3240 Dufferin Street, Unit 7',
          city: 'North York',
          province: 'ON',
          postalCode: 'M6A 2T3',
          country: 'Canada',
          full: {
            en: '3240 Dufferin Street, Unit 7, North York, ON, M6A 2T3, Canada',
            vi: '3240 Dufferin Street, Unit 7, North York, ON, M6A 2T3, Canada'
          }
        },
        phone: '416-789-9999',
        email: 'IvyBeautyAndSpa@gmail.com',
        hours: {
          monday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          tuesday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          wednesday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          thursday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          friday: { open: '10:00', close: '19:00', display: { en: '10:00 AM – 7:00 PM', vi: '10:00 AM – 7:00 PM' } },
          saturday: { open: '10:30', close: '19:00', display: { en: '10:30 AM – 7:00 PM', vi: '10:30 AM – 7:00 PM' } },
          sunday: { open: '11:00', close: '18:00', display: { en: '11:00 AM – 6:00 PM', vi: '11:00 AM – 6:00 PM' } }
        },
        mapUrl: "https://share.google/4ySUoSVTDwd9Q1BjT",
        embedMapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2883.549742521709!2d-79.45702779999999!3d43.719905399999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b333236acafcb%3A0x66ee83b32d40b4ff!2sIVY%20Beauty%20%26%20Spa!5e0!3m2!1svi!2s!4v1762672859423!5m2!1svi!2s",
        coordinates: { lat: 43.719905399999995, lng: -79.45702779999999 }
      }
    ];
    const locationMap: Record<string, string> = {};

    for (const loc of LOCATIONS) {
      const existing = await payload.find({
        collection: 'locations',
        where: { name: { equals: loc.name.vi } }
      });

      let locationId: any = null;

      if (existing.docs.length > 0) {
        locationId = existing.docs[0].id;
        // Update existing location
        await payload.update({
          collection: 'locations',
          id: locationId,
          data: {
            name: loc.name.vi,
            type: 'physical',
            isPrimary: loc.isPrimary,
            address: {
              ...loc.address,
              full: loc.address.full.vi
            },
            phone: loc.phone,
            email: loc.email,
            hours: {
              monday: { ...loc.hours.monday, display: loc.hours.monday.display.vi },
              tuesday: { ...loc.hours.tuesday, display: loc.hours.tuesday.display.vi },
              wednesday: { ...loc.hours.wednesday, display: loc.hours.wednesday.display.vi },
              thursday: { ...loc.hours.thursday, display: loc.hours.thursday.display.vi },
              friday: { ...loc.hours.friday, display: loc.hours.friday.display.vi },
              saturday: { ...loc.hours.saturday, display: loc.hours.saturday.display.vi },
              sunday: { ...loc.hours.sunday, display: loc.hours.sunday.display.vi },
            },
            mapUrl: loc.mapUrl,
            embedMapUrl: loc.embedMapUrl,
            coordinates: loc.coordinates
          },
          locale: 'vi'
        });
      } else {
        // Create new location
        const newLoc = await payload.create({
          collection: 'locations',
          data: {
            name: loc.name.vi,
            type: 'physical',
            isPrimary: loc.isPrimary,
            address: {
              ...loc.address,
              full: loc.address.full.vi
            },
            phone: loc.phone,
            email: loc.email,
            hours: {
              monday: { ...loc.hours.monday, display: loc.hours.monday.display.vi },
              tuesday: { ...loc.hours.tuesday, display: loc.hours.tuesday.display.vi },
              wednesday: { ...loc.hours.wednesday, display: loc.hours.wednesday.display.vi },
              thursday: { ...loc.hours.thursday, display: loc.hours.thursday.display.vi },
              friday: { ...loc.hours.friday, display: loc.hours.friday.display.vi },
              saturday: { ...loc.hours.saturday, display: loc.hours.saturday.display.vi },
              sunday: { ...loc.hours.sunday, display: loc.hours.sunday.display.vi },
            },
            mapUrl: loc.mapUrl,
            embedMapUrl: loc.embedMapUrl,
            coordinates: loc.coordinates
          },
          locale: 'vi'
        });
        locationId = newLoc.id;
      }

      // Update English data
      if (locationId) {
        await payload.update({
          collection: 'locations',
          id: locationId,
          data: {
            name: loc.name.en,
            address: {
              ...loc.address,
              full: loc.address.full.en
            },
            hours: {
              monday: { ...loc.hours.monday, display: loc.hours.monday.display.en },
              tuesday: { ...loc.hours.tuesday, display: loc.hours.tuesday.display.en },
              wednesday: { ...loc.hours.wednesday, display: loc.hours.wednesday.display.en },
              thursday: { ...loc.hours.thursday, display: loc.hours.thursday.display.en },
              friday: { ...loc.hours.friday, display: loc.hours.friday.display.en },
              saturday: { ...loc.hours.saturday, display: loc.hours.saturday.display.en },
              sunday: { ...loc.hours.sunday, display: loc.hours.sunday.display.en },
            }
          },
          locale: 'en'
        });
        locationMap[loc.slug] = locationId;
      }
    }

    const DEMO_USERS: Array<{
      email: string;
      password: string;
      name: string;
      roles: string[]; // Use slugs here, we will map to IDs
      title?: string;
    }> = [
        {
          email: 'admin@ivyspa.com',
          password: 'password123',
          name: 'Demo Admin',
          roles: ['admin'],
          title: 'Administrator',
        },
        {
          email: 'super-manager@ivyspa.com',
          password: 'password123',
          name: 'Demo Super Manager',
          roles: ['super-manager'],
          title: 'General Manager',
        },
        {
          email: 'manager@ivyspa.com',
          password: 'password123',
          name: 'Demo Manager',
          roles: ['branch-manager'],
          title: 'Branch Manager',
        },
        {
          email: 'reception@ivyspa.com',
          password: 'password123',
          name: 'Demo Receptionist',
          roles: ['receptionist'],
          title: 'Front Desk Coordinator',
        },
        {
          email: 'doctor@ivyspa.com',
          password: 'password123',
          name: 'Demo Doctor',
          roles: ['doctor'],
          title: 'Senior Dermatologist',
        },
        {
          email: 'nurse@ivyspa.com',
          password: 'password123',
          name: 'Demo Nurse',
          roles: ['nurse'],
          title: 'Registered Nurse',
        },
        {
          email: 'therapist@ivyspa.com',
          password: 'password123',
          name: 'Demo Therapist',
          roles: ['therapist'],
          title: 'Senior Therapist',
        },
        {
          email: 'staff@ivyspa.com',
          password: 'password123',
          name: 'Demo Staff',
          roles: ['staff'],
          title: 'Spa Associate',
        },
        {
          email: 'customer@ivyspa.com',
          password: 'password123',
          name: 'Demo Customer',
          roles: ['customer'],
        },
      ];

    const results: any[] = [];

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
                text: text,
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

    const REAL_STAFF = [
      {
        email: 'ivy.nguyen@ivyspa.com',
        password: 'password123',
        roles: ['admin', 'branch-manager'],
        name: { vi: "Ivy Nguyễn", en: "Ivy Nguyen" },
        title: { vi: "Founder & CEO", en: "Founder & CEO" },
        avatar: "/images/mock/team-ivy-nguyen-founder.jpg",
        bio: {
          vi: "19 năm kinh nghiệm trong ngành làm đẹp. Khởi nghiệp từ hai bàn tay trắng với đam mê mãnh liệt, Miss Ivy đã xây dựng Ivy Beauty & Spa thành thương hiệu uy tín trong cộng đồng phụ nữ Việt tại Canada.",
          en: "19 years of experience in the beauty industry. Starting from scratch with intense passion, Miss Ivy has built Ivy Beauty & Spa into a reputable brand in the Vietnamese women's community in Canada."
        },
        specialties: {
          vi: ["Phân tích da chuyên sâu", "Phun xăm thẩm mỹ", "Chăm sóc da cao cấp", "Tư vấn làm đẹp toàn diện"],
          en: ["Advanced Skin Analysis", "Cosmetic Tattooing", "Premium Skin Care", "Comprehensive Beauty Consultation"]
        },
        experience: { vi: "19 năm", en: "19 years" },
        education: { vi: "Chuyên gia Thẩm Mỹ Y Khoa", en: "Medical Aesthetics Specialist" },
        locations: ["scarborough", "mississauga", "north-york"],
        languages: [
          { vi: "Tiếng Việt", en: "Vietnamese" },
          { vi: "English", en: "English" }
        ],
        certifications: {
          vi: ["Master in Aesthetic Medicine", "Advanced Skin Analysis", "Permanent Makeup Expert"],
          en: ["Master in Aesthetic Medicine", "Advanced Skin Analysis", "Permanent Makeup Expert"]
        },
        achievements: {
          vi: ["Xây dựng Ivy Beauty & Spa từ 2006", "Phục vụ hơn 50,000 khách hàng", "Thương hiệu tin cậy trong cộng đồng Việt Canada"],
          en: ["Built Ivy Beauty & Spa since 2006", "Served over 50,000 clients", "Trusted brand in the Vietnamese-Canadian community"]
        },
        displayOrder: 1
      },
      {
        email: 'thanh.phan@ivyspa.com',
        password: 'password123',
        roles: ['branch-manager'],
        name: { vi: "Thanh Phan", en: "Thanh Phan" },
        title: { vi: "Brand Director", en: "Brand Director" },
        avatar: "/images/mock/team-ms-thanh-phan-brand-director.jpg",
        bio: {
          vi: "Tác giả cuốn 'The Next Level'. 27 năm kinh nghiệm trong ngành làm đẹp, 21 năm tại các tập đoàn mỹ phẩm hàng đầu thế giới. Tốt nghiệp loại ưu chuyên ngành Thẩm Mỹ Y Khoa tại Anderson College, Canada.",
          en: "Author of 'The Next Level'. 27 years of experience in the beauty industry, 21 years at top global cosmetic corporations. Graduated with honors in Medical Aesthetics from Anderson College, Canada."
        },
        specialties: {
          vi: ["Thẩm mỹ y khoa", "Chiến lược thương hiệu", "Chăm sóc da cao cấp", "Tư vấn làm đẹp bền vững"],
          en: ["Medical Aesthetics", "Brand Strategy", "Premium Skin Care", "Sustainable Beauty Consultation"]
        },
        experience: { vi: "27 năm", en: "27 years" },
        education: { vi: "Medical Aesthetics - Anderson College (Honors)", en: "Medical Aesthetics - Anderson College (Honors)" },
        locations: ["scarborough"],
        languages: [
          { vi: "Tiếng Việt", en: "Vietnamese" },
          { vi: "English", en: "English" }
        ],
        certifications: {
          vi: ["Medical Aesthetics Specialist", "Brand Strategy Expert", "Luxury Beauty Consultant"],
          en: ["Medical Aesthetics Specialist", "Brand Strategy Expert", "Luxury Beauty Consultant"]
        },
        achievements: {
          vi: ["21 năm tại tập đoàn mỹ phẩm quốc tế", "Tác giả sách 'The Next Level'", "Chuyên gia thẩm mỹ y khoa được chứng nhận"],
          en: ["21 years at international cosmetic corporations", "Author of 'The Next Level'", "Certified Medical Aesthetics Specialist"]
        },
        displayOrder: 2
      },
      {
        email: 'johnny.nguyen@ivyspa.com',
        password: 'password123',
        roles: ['doctor'],
        name: { vi: "Dr. Johnny Nguyễn", en: "Dr. Johnny Nguyen" },
        title: { vi: "Medical Director", en: "Medical Director" },
        avatar: "/images/mock/team-dr-johnny-nguyen-medical-director.jpg",
        bio: {
          vi: "Bác sĩ người Canada gốc Việt. Điều hành Restoration Medical Woodbridge và Restoration Medical Thornhill. Chuyên gia y tế kết hợp thẩm mỹ y khoa, mang đến hành trình chăm sóc sắc đẹp chuẩn Canada - an toàn, khoa học và hiệu quả lâu dài.",
          en: "Vietnamese-Canadian doctor. Operating Restoration Medical Woodbridge and Restoration Medical Thornhill. Medical expert combining medical aesthetics, bringing a Canadian standard beauty care journey - safe, scientific, and long-lasting."
        },
        specialties: {
          vi: ["Thẩm mỹ y khoa", "Điều trị da chuyên sâu", "Y học thẩm mỹ", "Phục hồi da"],
          en: ["Medical Aesthetics", "Advanced Skin Treatment", "Aesthetic Medicine", "Skin Restoration"]
        },
        experience: { vi: "10+ năm", en: "10+ years" },
        education: { vi: "Doctor of Medicine (MD) - Canada", en: "Doctor of Medicine (MD) - Canada" },
        locations: ["mississauga", "north-york"],
        languages: [
          { vi: "English", en: "English" },
          { vi: "Tiếng Việt", en: "Vietnamese" }
        ],
        certifications: {
          vi: ["Licensed Medical Doctor - Ontario", "Medical Aesthetics Specialist", "Advanced Dermatology"],
          en: ["Licensed Medical Doctor - Ontario", "Medical Aesthetics Specialist", "Advanced Dermatology"]
        },
        achievements: {
          vi: ["Điều hành 2 phòng khám Restoration Medical", "Chuyên gia thẩm mỹ y khoa được chứng nhận", "Mô hình kết hợp Y tế & Thẩm mỹ tiên tiến"],
          en: ["Operating 2 Restoration Medical clinics", "Certified Medical Aesthetics Specialist", "Advanced Medical & Aesthetic Combination Model"]
        },
        displayOrder: 3
      }
    ];

    // Process REAL_STAFF
    console.log('Processing REAL_STAFF...');
    for (const user of REAL_STAFF) {
      console.log(`Processing user: ${user.email}`);
      try {
        const roleIds = user.roles.map(slug => roleMap[slug]).filter(Boolean);

        // Create/Update User
        let userId: any = null;
        const existingUser = await payload.find({ collection: 'users', where: { email: { equals: user.email } } });
        if (existingUser.docs.length > 0) {
          userId = existingUser.docs[0].id;
          await payload.update({ collection: 'users', id: userId, data: { password: user.password, roles: roleIds, name: user.name.vi } });
          results.push({ email: user.email, status: 'user_updated' });
        } else {
          const newUser = await payload.create({ collection: 'users', data: { email: user.email, password: user.password, roles: roleIds, name: user.name.vi } });
          userId = newUser.id;
          results.push({ email: user.email, status: 'user_created' });
        }

        // Create/Update Staff
        // 1. Prepare VI Data
        const staffDataVI = {
          name: user.name.vi,
          title: user.title.vi,
          bio: createRichText(user.bio.vi),
          specialties: user.specialties.vi.map(s => ({ specialty: s })),
          experience: user.experience.vi,
          education: user.education.vi,
          languages: user.languages.map(l => ({ language: l.vi })),
          certifications: user.certifications.vi.map(c => ({ certification: c })),
          achievements: user.achievements.vi.map(a => ({ achievement: a })),
          // Shared fields
          email: user.email,
          roles: roleIds,
          imageUrl: user.avatar,
          order: user.displayOrder,
          location: user.locations.length > 0 ? locationMap[user.locations[0]] : null,
        };

        let staffId: any = null;
        let viDoc: any = null;
        const existingStaff = await payload.find({ collection: 'staff', where: { email: { equals: user.email } } });

        if (existingStaff.docs.length > 0) {
          staffId = existingStaff.docs[0].id;
          viDoc = await payload.update({
            collection: 'staff',
            id: staffId,
            data: staffDataVI,
            locale: 'vi'
          });
          results.push({ email: user.email, status: 'staff_updated_vi' });
        } else {
          viDoc = await payload.create({
            collection: 'staff',
            data: staffDataVI,
            locale: 'vi'
          });
          staffId = viDoc.id;
          results.push({ email: user.email, status: 'staff_created_vi' });
        }

        // 2. Update EN Data
        if (viDoc) {
          const staffDataEN = {
            name: user.name.en,
            title: user.title.en,
            bio: createRichText(user.bio.en),
            experience: user.experience.en,
            education: user.education.en,

            // Map arrays using IDs from viDoc to ensure we update the same rows
            specialties: user.specialties.en.map((s, i) => ({
              id: viDoc.specialties?.[i]?.id,
              specialty: s
            })),
            languages: user.languages.map((l, i) => ({
              id: viDoc.languages?.[i]?.id,
              language: l.en
            })),
            certifications: user.certifications.en.map((c, i) => ({
              id: viDoc.certifications?.[i]?.id,
              certification: c
            })),
            achievements: user.achievements.en.map((a, i) => ({
              id: viDoc.achievements?.[i]?.id,
              achievement: a
            })),
          };

          await payload.update({
            collection: 'staff',
            id: staffId,
            data: staffDataEN,
            locale: 'en'
          });
          results.push({ email: user.email, status: 'staff_updated_en' });
        }

      } catch (e) {
        console.error(e);
        results.push({ email: user.email, error: (e as Error).message });
      }
    }

    for (const user of DEMO_USERS) {
      try {
        // Map role slugs to IDs
        const roleIds = user.roles.map(slug => roleMap[slug]).filter(Boolean);

        const existing = await payload.find({
          collection: 'users',
          where: {
            email: { equals: user.email },
          },
        });

        if (existing.docs.length > 0) {
          // Update existing user to ensure roles and password are correct
          await payload.update({
            collection: 'users',
            id: existing.docs[0].id,
            data: {
              password: user.password,
              roles: roleIds,
              name: user.name,
            },
          });
          results.push({ email: user.email, status: 'updated' });
        } else {
          await payload.create({
            collection: 'users',
            data: {
              ...user,
              roles: roleIds,
            },
          });
          results.push({ email: user.email, status: 'created' });
        }

        // Sync with Staff Collection if applicable
        const isStaffRole = user.roles.some(r => ['staff', 'therapist', 'nurse', 'doctor', 'branch-manager'].includes(r));
        if (isStaffRole) {
          const existingStaff = await payload.find({
            collection: 'staff',
            where: { email: { equals: user.email } },
          });

          if (existingStaff.docs.length === 0) {
            await payload.create({
              collection: 'staff',
              data: {
                name: user.name,
                email: user.email,
                roles: roleIds,
                title: user.title,
              },
            });
            results.push({ email: user.email, status: 'staff_created' });
          }
        }

      } catch (error) {
        console.error(`Failed to create user ${user.email}:`, error);
        results.push({ email: user.email, status: 'error', error: error instanceof Error ? error.message : String(error) });
      }
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Fatal Seed Error:', error);
    return NextResponse.json({
      message: 'Fatal Seed Error',
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
