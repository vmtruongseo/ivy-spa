"use client";

import React from 'react';
import { Brain, FileText, Sparkles, Database, LucideIcon, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { Container } from '@/components/ui/container';

interface ProcessStep {
  title: { vi: string; en: string };
  description?: { vi: string; en: string };
  image?: string | { url: string };
}

interface ServiceProcessProps {
  process?: ProcessStep[];
}

const DEFAULT_PROCESS: ProcessStep[] = [
  {
    title: { vi: 'Tư vấn & Thăm khám', en: 'Consultation & Examination' },
    description: { vi: 'Chuyên gia kiểm tra tình trạng da và tư vấn phác đồ phù hợp.', en: 'Expert examines skin condition and advises suitable protocol.' }
  },
  {
    title: { vi: 'Làm sạch chuyên sâu', en: 'Deep Cleansing' },
    description: { vi: 'Loại bỏ bụi bẩn, bã nhờn, giúp da thông thoáng.', en: 'Remove dirt, sebum, helping skin breathe.' }
  },
  {
    title: { vi: 'Thực hiện liệu trình', en: 'Treatment Execution' },
    description: { vi: 'Áp dụng công nghệ cao và sản phẩm chuyên dụng.', en: 'Apply high technology and specialized products.' }
  },
  {
    title: { vi: 'Chăm sóc sau điều trị', en: 'Post-treatment Care' },
    description: { vi: 'Hướng dẫn chăm sóc tại nhà để duy trì hiệu quả.', en: 'Home care instructions to maintain effectiveness.' }
  }
];

export function ServiceProcess({ process }: ServiceProcessProps) {
  const { language } = useLanguage();
  
  const displayProcess = (process && process.length > 0) ? process : DEFAULT_PROCESS;

  return (
    <section className="py-24 bg-white relative overflow-hidden" id="serviceProcess">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-spa-primary rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-spa-gold rounded-full blur-[100px]"></div>
      </div>

      <Container className="relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-spa-primary font-bold tracking-widest uppercase text-sm mb-3 block">
            {language === 'vi' ? 'QUY TRÌNH CHUẨN Y KHOA' : 'MEDICAL STANDARD PROCESS'}
          </span>
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink mb-6">
            {language === 'vi' ? 'Quy Trình Thực Hiện' : 'Treatment Process'}
          </h2>
          <p className="text-gray-600 font-futura">
            {language === 'vi' 
              ? 'Quy trình được thiết kế cá nhân hóa, đảm bảo an toàn và hiệu quả tối ưu cho từng khách hàng.'
              : 'Personalized process designed to ensure safety and optimal effectiveness for each client.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {displayProcess.map((step, index) => (
            <div key={index} className="relative group">
              {/* Step Number */}
              <div className="absolute -top-4 -left-4 w-12 h-12 bg-white rounded-full border border-gray-100 shadow-sm flex items-center justify-center font-playfair font-bold text-xl text-spa-primary z-10 group-hover:scale-110 transition-transform duration-300">
                {String(index + 1).padStart(2, '0')}
              </div>

              {/* Card Content */}
              <div className="bg-gray-50 rounded-sm p-8 pt-12 h-full border border-transparent hover:border-spa-primary/20 hover:shadow-lg transition-all duration-300">
                <h3 className="font-playfair font-bold text-xl text-spa-ink mb-4 group-hover:text-spa-primary transition-colors">
                  {step.title?.[language] || step.title?.vi || step.title?.en || ''}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {step.description?.[language] || step.description?.vi || step.description?.en || ''}
                </p>
              </div>

              {/* Connector Line (Desktop only) */}
              {index < displayProcess.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-[1px] bg-gray-200 z-0" />
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

