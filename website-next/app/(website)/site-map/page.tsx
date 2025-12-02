import { Metadata } from 'next';
import Link from 'next/link';
import { CATEGORIES } from '@/data/services';
import { BLOG_CATEGORIES } from '@/data/blog';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = {
  title: 'Sitemap | IVY Beauty & Spa',
  description: 'Sơ đồ trang web IVY Beauty & Spa giúp bạn dễ dàng tìm kiếm thông tin.',
};

export default function SitemapPage() {
  const mainPages = [
    { name: 'Trang Chủ', path: '/' },
    { name: 'Về Chúng Tôi', path: '/about' },
    { name: 'Dịch Vụ', path: '/services' },
    { name: 'Đội Ngũ', path: '/team' },
    { name: 'Khách Hàng Đánh Giá', path: '/reviews' },
    { name: 'Video & Hình Ảnh', path: '/videos' },
    { name: 'Blog & Tin Tức', path: '/blog' },
    { name: 'Liên Hệ', path: '/contact' },
  ];

  const legalPages = [
    { name: 'Chính Sách Bảo Mật', path: '/legal/privacy-policy' },
    { name: 'Điều Khoản Sử Dụng', path: '/legal/terms-of-service' },
  ];

  return (
    <main className="min-h-screen bg-white pb-20 pt-32">
      <Container>
        <div className="text-center mb-12">
          <h1 className="text-4xl font-playfair font-bold text-gray-900 mb-4">
            Sitemap
          </h1>
          <p className="text-gray-600">
            Sơ đồ trang web
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Main Pages */}
          <div>
            <h2 className="font-playfair font-bold text-xl text-gray-900 mb-6 pb-2 border-b border-gray-100">
              Trang Chính
            </h2>
            <ul className="space-y-3">
              {mainPages.map((page) => (
                <li key={page.path}>
                  <Link 
                    href={page.path}
                    className="text-gray-600 hover:text-ivy-primary transition-colors"
                  >
                    {page.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h2 className="font-playfair font-bold text-xl text-gray-900 mb-6 pb-2 border-b border-gray-100">
              Dịch Vụ
            </h2>
            <ul className="space-y-3">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link 
                    href={`/services/category/${category.slug || category.id}`}
                    className="text-gray-600 hover:text-ivy-primary transition-colors"
                  >
                    {category.name.vi}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Blog Categories */}
          <div>
            <h2 className="font-playfair font-bold text-xl text-gray-900 mb-6 pb-2 border-b border-gray-100">
              Blog & Tin Tức
            </h2>
            <ul className="space-y-3">
              {BLOG_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link 
                    href={`/blog/category/${category.slug || category.id}`}
                    className="text-gray-600 hover:text-ivy-primary transition-colors"
                  >
                    {category.name.vi}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Support */}
          <div>
            <h2 className="font-playfair font-bold text-xl text-gray-900 mb-6 pb-2 border-b border-gray-100">
              Hỗ Trợ & Pháp Lý
            </h2>
            <ul className="space-y-3">
              {legalPages.map((page) => (
                <li key={page.path}>
                  <Link 
                    href={page.path}
                    className="text-gray-600 hover:text-ivy-primary transition-colors"
                  >
                    {page.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </main>
  );
}
