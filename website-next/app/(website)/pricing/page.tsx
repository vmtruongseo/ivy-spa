import React from 'react';
import { Metadata } from 'next';
import { PricingTable } from '@/components/services/PricingTable';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import { CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Bảng Giá Dịch Vụ | IVY Beauty & Spa',
  description: 'Bảng giá chi tiết các dịch vụ chăm sóc da, điều trị, phun xăm và spa tại IVY Beauty & Spa. Cam kết minh bạch, không phát sinh chi phí.',
};

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 py-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Bảng Giá Dịch Vụ
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              Minh bạch, rõ ràng và cam kết không phát sinh chi phí. Chúng tôi mang đến chất lượng dịch vụ cao cấp với mức giá hợp lý nhất.
            </p>
          </div>
        </Container>
      </section>

      {/* Benefits */}
      <section className="pb-12">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              "Cam kết không phát sinh chi phí",
              "Tư vấn & thăm khám miễn phí",
              "Bảo hành dịch vụ uy tín"
            ].map((benefit, idx) => (
              <div key={idx} className="flex items-center justify-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                <CheckCircle2 className="w-5 h-5 text-ivy-primary" />
                <span className="font-medium text-ivy-ink">{benefit}</span>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Pricing Table */}
      <section className="pb-20">
        <Container>
          <PricingTable />
        </Container>
      </section>

      <PreFooterCTA />
    </main>
  );
}
