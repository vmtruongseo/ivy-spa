'use client';

import { AftercareContent } from '@/types/aftercare';
import { Icon } from '@/components/ui/Icon';
import { CheckCircle2, XCircle, AlertTriangle, Phone } from 'lucide-react';

interface AftercareSectionProps {
  data: AftercareContent;
}

export default function AftercareSection({ data }: AftercareSectionProps) {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4 text-ivy-text-primary">
            {data.title}
          </h2>
          <p className="font-futura text-lg text-gray-600">
            {data.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {data.instructions.map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="p-2 bg-ivy-primary/10 rounded-full text-ivy-primary">
                  <Icon name={item.icon || 'schedule'} className="w-6 h-6" />
                </div>
                <h3 className="font-playfair font-bold text-xl text-ivy-text-primary">
                  {item.timeline}
                </h3>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-green-600 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> NÊN LÀM
                  </h4>
                  <ul className="space-y-2">
                    {item.dos.map((text, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 shrink-0" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-red-500 mb-3 flex items-center gap-2">
                    <XCircle className="w-4 h-4" /> TRÁNH
                  </h4>
                  <ul className="space-y-2">
                    {item.donts.map((text, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-playfair font-bold text-xl mb-6 flex items-center gap-2 text-ivy-text-primary">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              Dấu Hiệu Cần Lưu Ý
            </h3>
            <ul className="space-y-3">
              {data.warningSigns.map((sign, idx) => (
                <li key={idx} className="flex items-start gap-3 text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 shrink-0" />
                  {sign}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-ivy-primary/5 p-8 rounded-xl border border-ivy-primary/10">
            <h3 className="font-playfair font-bold text-xl mb-6 flex items-center gap-2 text-ivy-text-primary">
              <Phone className="w-5 h-5 text-ivy-primary" />
              Theo Dõi & Tái Khám
            </h3>
            <div className="space-y-4">
              <p className="text-gray-600">
                <span className="font-bold text-ivy-text-primary">Lịch trình:</span> {data.followUp.schedule}
              </p>
              <p className="text-gray-600">
                <span className="font-bold text-ivy-text-primary">Hotline:</span> {data.followUp.phone}
              </p>
              <div className="mt-4 p-4 bg-white rounded-lg border border-ivy-primary/20 text-sm text-ivy-text-secondary italic">
                "{data.followUp.note}"
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
