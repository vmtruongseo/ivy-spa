import { Metadata } from 'next';
import { STAFF } from '@/data/staff';
import { Container } from '@/components/ui/container';
import { StaffCard } from '@/components/team/StaffCard';

export const metadata: Metadata = {
  title: 'Đội Ngũ Chuyên Gia | IVY Beauty & Spa',
  description: 'Gặp gỡ đội ngũ chuyên gia, bác sĩ và kỹ thuật viên giàu kinh nghiệm tại IVY Beauty & Spa. Chúng tôi cam kết mang đến dịch vụ chất lượng cao nhất.',
};

export default function TeamPage() {
  // Sort staff by displayOrder
  const sortedStaff = [...STAFF].sort((a, b) => a.displayOrder - b.displayOrder);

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
          {sortedStaff.map((member) => (
            <StaffCard key={member.id} staff={member} />
          ))}
        </div>
      </Container>
    </main>
  );
}
