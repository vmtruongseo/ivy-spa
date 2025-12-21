import { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { StaffCard } from '@/components/team/StaffCard';
import { getPayloadClient } from '@/lib/payload';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Đội Ngũ Chuyên Gia | IVY Beauty & Spa',
  description: 'Gặp gỡ đội ngũ chuyên gia, bác sĩ và kỹ thuật viên giàu kinh nghiệm tại IVY Beauty & Spa. Chúng tôi cam kết mang đến dịch vụ chất lượng cao nhất.',
};

export default async function TeamPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Team Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'team',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching team page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen bg-gray-50">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  // 2. Fallback to Hardcoded Logic
  const { docs: staffList } = await payload.find({
    collection: 'staff',
    sort: 'order',
    limit: 100,
  });

  // Map Payload data to StaffCard format
  const mappedStaff = staffList.map((member: any) => {
    let avatar = '/images/placeholder-staff.jpg';
    if (member.image && typeof member.image === 'object' && member.image.url) {
      avatar = member.image.url;
    } else if (member.imageUrl) {
      avatar = member.imageUrl;
    }

    // Extract text from RichText bio if needed, or just use a placeholder
    // For now, we'll use a truncated version or a specific field if available
    // Since 'bio' is RichText, extracting plain text is complex without a helper.
    // We'll assume 'experience' is not directly available and use a generic string or part of bio.
    const experience = "Chuyên gia giàu kinh nghiệm"; 

    return {
      id: member.id,
      name: member.name,
      title: member.title || member.roles?.map((r: any) => (typeof r === 'string' ? r : r.name)).join(', ') || 'Staff',
      avatar: avatar,
      experience: experience,
      specialties: member.specialties?.map((s: any) => s.specialty) || [],
      displayOrder: member.order || 99,
    };
  });

  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-32">
      <Container>
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-gray-900 mb-6">
            Đội Ngũ Chuyên Gia
          </h1>
          <p className="text-gray-600 max-w-3xl mx-auto text-lg">
            Tại IVY Beauty & Spa, chúng tôi tự hào sở hữu đội ngũ chuyên gia giàu kinh nghiệm, 
            được đào tạo bài bản và luôn tận tâm với nghề.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {mappedStaff.length > 0 ? (
            mappedStaff.map((member) => (
              <StaffCard key={member.id} staff={member} />
            ))
          ) : (
            <div className="col-span-full text-center text-gray-500">
              Đang cập nhật danh sách đội ngũ...
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}
