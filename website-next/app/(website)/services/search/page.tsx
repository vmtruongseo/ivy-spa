import React from 'react';
import { Metadata } from 'next';
import { ServiceSearchFilter } from '@/components/services/ServiceSearchFilter';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = {
  title: 'Tìm Kiếm Dịch Vụ | IVY Beauty & Spa',
  description: 'Tìm kiếm các dịch vụ làm đẹp, chăm sóc da và spa tại IVY Beauty & Spa.',
};

export default function ServiceSearchPage() {
  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="bg-ivy-primary/5 py-12 mb-8">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold font-playfair text-gray-900">
              Tìm Kiếm Dịch Vụ
            </h1>
            <p className="text-gray-600 font-futura">
              Khám phá các liệu trình chăm sóc sắc đẹp chuyên sâu tại IVY Beauty & Spa
            </p>
          </div>
        </Container>
      </section>

      {/* Search Interface */}
      <section className="pb-20">
        <Container>
          <ServiceSearchFilter />
        </Container>
      </section>
    </main>
  );
}
