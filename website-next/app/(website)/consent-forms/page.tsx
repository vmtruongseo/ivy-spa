import { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Biểu Mẫu Đồng Thuận | IVY Beauty & Spa',
  description: 'Các biểu mẫu đồng thuận sử dụng dịch vụ tại IVY Beauty & Spa.',
};

const FORMS = [
  {
    id: 'general-consent',
    name: 'Phiếu Đồng Thuận Chung',
    description: 'Dành cho tất cả khách hàng sử dụng dịch vụ lần đầu.',
  },
  {
    id: 'skincare-consent',
    name: 'Phiếu Đồng Thuận Chăm Sóc Da',
    description: 'Dành cho các liệu trình chăm sóc da chuyên sâu.',
  },
  {
    id: 'laser-consent',
    name: 'Phiếu Đồng Thuận Điều Trị Laser',
    description: 'Dành cho khách hàng sử dụng dịch vụ Laser.',
  },
  {
    id: 'pmu-consent',
    name: 'Phiếu Đồng Thuận Phun Xăm',
    description: 'Dành cho dịch vụ phun xăm thẩm mỹ.',
  },
];

export default function ConsentFormsPage() {
  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-32">
      <Container>
        <div className="text-center mb-12">
          <h1 className="text-4xl font-playfair font-bold text-gray-900 mb-4">
            Biểu Mẫu Đồng Thuận
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Vui lòng đọc kỹ và điền đầy đủ thông tin vào các biểu mẫu dưới đây trước khi sử dụng dịch vụ.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {FORMS.map((form) => (
            <div key={form.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-ivy-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6 text-ivy-primary" />
                </div>
                <div className="flex-grow">
                  <h3 className="font-bold text-gray-900 mb-2">{form.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{form.description}</p>
                  <button className="text-ivy-primary text-sm font-medium flex items-center gap-1 hover:underline">
                    Xem biểu mẫu <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </main>
  );
}
