import React from 'react';
import Link from 'next/link';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { ArrowRight, Calendar } from 'lucide-react';

export type JourneyItem = {
  id: string;
  slug: string;
  customerName: string;
  title: string;
  image: any;
  duration: string;
  result: string;
};

// Mock data - replace with CMS data later
const MOCK_JOURNEYS: JourneyItem[] = [
  {
    id: '1',
    slug: 'hanh-trinh-tri-mun-cua-lan',
    customerName: 'Ngọc Lan',
    title: 'Hành trình 3 tháng điều trị mụn viêm nặng',
    image: '/images/journeys/lan-cover.jpg',
    duration: '3 tháng',
    result: 'Da sạch mụn 95%',
  },
  {
    id: '2',
    slug: 'tre-hoa-da-co-minh',
    customerName: 'Cô Minh',
    title: 'Lấy lại 10 năm tuổi xuân với Thermage FLX',
    image: '/images/journeys/minh-cover.jpg',
    duration: '1 liệu trình',
    result: 'Xóa nhăn vùng mắt, nâng cơ',
  },
  {
    id: '3',
    slug: 'giam-beo-chi-thanh',
    customerName: 'Chị Thanh',
    title: 'Giảm 15cm vòng eo sau sinh',
    image: '/images/journeys/thanh-cover.jpg',
    duration: '2 tháng',
    result: 'Vòng eo 85cm -> 70cm',
  },
];

export const BeautyJourneysGrid = ({ items }: { items?: JourneyItem[] }) => {
  const journeys = items && items.length > 0 ? items : MOCK_JOURNEYS;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {journeys.map((journey) => (
        <Link 
          key={journey.id} 
          href={`/beauty-journeys/${journey.slug}`}
          className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-border/50"
        >
          <div className="relative h-56 overflow-hidden">
            <ImageWithFallback
              src={journey.image}
              fallbackSrc="/images/placeholder-journey.jpg"
              alt={journey.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">
              {journey.customerName}
            </div>
          </div>
          
          <div className="p-6">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
              <Calendar className="w-3 h-3" />
              <span>{journey.duration}</span>
            </div>
            <h3 className="font-playfair font-bold text-lg mb-3 group-hover:text-primary transition-colors line-clamp-2">
              {journey.title}
            </h3>
            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              <span className="text-sm font-medium text-muted-foreground">
                Kết quả: <span className="text-foreground">{journey.result}</span>
              </span>
              <span className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};
