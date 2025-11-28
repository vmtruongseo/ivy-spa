import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import type { User } from '@/payload-types';
import { STAFF } from '@/data/staff';

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ message: 'Not allowed in production' }, { status: 403 });
  }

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
    { name: 'IVY Scarborough', slug: 'scarborough' },
    { name: 'IVY Woodbridge', slug: 'woodbridge' },
    { name: 'IVY Thornhill', slug: 'thornhill' },
  ];
  const locationMap: Record<string, string> = {};
  
  for (const loc of LOCATIONS) {
     const existing = await payload.find({
         collection: 'locations',
         where: { slug: { equals: loc.slug } }
     });
     if (existing.docs.length > 0) {
         locationMap[loc.slug] = existing.docs[0].id;
     } else {
         const newLoc = await payload.create({
             collection: 'locations',
             data: { 
               name: loc.name, 
               address: {
                 street: 'TBD',
                 city: 'Toronto',
                 province: 'ON',
                 country: 'Canada',
                 full: 'TBD'
               },
               phone: 'TBD', 
               email: 'info@ivyspa.com' 
             }
         });
         locationMap[loc.slug] = newLoc.id;
     }
  }

  const REAL_STAFF = [
    {
      email: 'ivy.nguyen@ivyspa.com',
      password: 'password123',
      roles: ['admin', 'branch-manager'],
      name: "Ivy Nguyễn",
      title: "Founder & CEO",
      avatar: "/images/mock/team-ivy-nguyen-founder.jpg",
      bio: "19 năm kinh nghiệm trong ngành làm đẹp. Khởi nghiệp từ hai bàn tay trắng với đam mê mãnh liệt, Miss Ivy đã xây dựng Ivy Beauty & Spa thành thương hiệu uy tín trong cộng đồng phụ nữ Việt tại Canada.",
      specialties: [
        "Phân tích da chuyên sâu",
        "Phun xăm thẩm mỹ",
        "Chăm sóc da cao cấp",
        "Tư vấn làm đẹp toàn diện"
      ],
      experience: "19 năm",
      education: "Chuyên gia Thẩm Mỹ Y Khoa",
      locations: ["scarborough", "woodbridge", "thornhill"],
      languages: ["Tiếng Việt", "English"],
      certifications: [
        "Master in Aesthetic Medicine",
        "Advanced Skin Analysis",
        "Permanent Makeup Expert"
      ],
      achievements: [
        "Xây dựng Ivy Beauty & Spa từ 2006",
        "Phục vụ hơn 50,000 khách hàng",
        "Thương hiệu tin cậy trong cộng đồng Việt Canada"
      ],
      displayOrder: 1
    },
    {
      email: 'thanh.phan@ivyspa.com',
      password: 'password123',
      roles: ['branch-manager'],
      name: "Thanh Phan",
      title: "Brand Director",
      avatar: "/images/mock/team-ms-thanh-phan-brand-director.jpg",
      bio: "Tác giả cuốn 'The Next Level'. 27 năm kinh nghiệm trong ngành làm đẹp, 21 năm tại các tập đoàn mỹ phẩm hàng đầu thế giới. Tốt nghiệp loại ưu chuyên ngành Thẩm Mỹ Y Khoa tại Anderson College, Canada.",
      specialties: [
        "Thẩm mỹ y khoa",
        "Chiến lược thương hiệu",
        "Chăm sóc da cao cấp",
        "Tư vấn làm đẹp bền vững"
      ],
      experience: "27 năm",
      education: "Medical Aesthetics - Anderson College (Honors)",
      locations: ["scarborough"],
      languages: ["Tiếng Việt", "English"],
      certifications: [
        "Medical Aesthetics Specialist",
        "Brand Strategy Expert",
        "Luxury Beauty Consultant"
      ],
      achievements: [
        "21 năm tại tập đoàn mỹ phẩm quốc tế",
        "Tác giả sách 'The Next Level'",
        "Chuyên gia thẩm mỹ y khoa được chứng nhận"
      ],
      displayOrder: 2
    },
    {
      email: 'johnny.nguyen@ivyspa.com',
      password: 'password123',
      roles: ['doctor'],
      name: "Dr. Johnny Nguyễn",
      title: "Medical Director",
      avatar: "/images/mock/team-dr-johnny-nguyen-medical-director.jpg",
      bio: "Bác sĩ người Canada gốc Việt. Điều hành Restoration Medical Woodbridge và Restoration Medical Thornhill. Chuyên gia y tế kết hợp thẩm mỹ y khoa, mang đến hành trình chăm sóc sắc đẹp chuẩn Canada - an toàn, khoa học và hiệu quả lâu dài.",
      specialties: [
        "Thẩm mỹ y khoa",
        "Điều trị da chuyên sâu",
        "Y học thẩm mỹ",
        "Phục hồi da"
      ],
      experience: "10+ năm",
      education: "Doctor of Medicine (MD) - Canada",
      locations: ["woodbridge", "thornhill"],
      languages: ["English", "Tiếng Việt"],
      certifications: [
        "Licensed Medical Doctor - Ontario",
        "Medical Aesthetics Specialist",
        "Advanced Dermatology"
      ],
      achievements: [
        "Điều hành 2 phòng khám Restoration Medical",
        "Chuyên gia thẩm mỹ y khoa được chứng nhận",
        "Mô hình kết hợp Y tế & Thẩm mỹ tiên tiến"
      ],
      displayOrder: 3
    }
  ];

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

  const results = [];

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

  // Process REAL_STAFF
  for (const user of REAL_STAFF) {
    try {
      const roleIds = user.roles.map(slug => roleMap[slug]).filter(Boolean);
      
      // Create/Update User
      let userId = null;
      const existingUser = await payload.find({ collection: 'users', where: { email: { equals: user.email } } });
      if (existingUser.docs.length > 0) {
          userId = existingUser.docs[0].id;
          await payload.update({ collection: 'users', id: userId, data: { password: user.password, roles: roleIds, name: user.name } });
          results.push({ email: user.email, status: 'user_updated' });
      } else {
          const newUser = await payload.create({ collection: 'users', data: { email: user.email, password: user.password, roles: roleIds, name: user.name } });
          userId = newUser.id;
          results.push({ email: user.email, status: 'user_created' });
      }

      // Create/Update Staff
      const existingStaff = await payload.find({ collection: 'staff', where: { email: { equals: user.email } } });
      
      const staffData = {
          name: user.name,
          email: user.email,
          roles: roleIds,
          title: user.title,
          bio: createRichText(user.bio),
          imageUrl: user.avatar,
          specialties: user.specialties.map(s => ({ specialty: s })),
          experience: user.experience,
          education: user.education,
          languages: user.languages.map(l => ({ language: l })),
          certifications: user.certifications.map(c => ({ certification: c })),
          achievements: user.achievements.map(a => ({ achievement: a })),
          order: user.displayOrder,
          location: user.locations.length > 0 ? locationMap[user.locations[0]] : null,
      };

      if (existingStaff.docs.length > 0) {
          await payload.update({ collection: 'staff', id: existingStaff.docs[0].id, data: staffData });
          results.push({ email: user.email, status: 'staff_updated' });
      } else {
          await payload.create({ collection: 'staff', data: staffData });
          results.push({ email: user.email, status: 'staff_created' });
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
      results.push({ email: user.email, status: 'error', error: error });
    }
  }

  return NextResponse.json({ results });
}
