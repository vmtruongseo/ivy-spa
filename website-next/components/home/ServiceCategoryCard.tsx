"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  ArrowRight, 
  Sparkles, 
  Stethoscope, 
  Microscope, 
  Smile, 
  Brain, 
  Activity, 
  Flower2, 
  Palette, 
  Eye, 
  Gift, 
  Scissors, 
  Zap,
  Star,
  LucideIcon
} from 'lucide-react';
import { ServiceCategory } from '@/types/service';
import { cn } from '@/lib/utils';
import styles from './ServiceCategoryCard.module.css';

// Map icon strings to Lucide components
const ICON_MAP: Record<string, LucideIcon> = {
  spa: Sparkles,
  medical_services: Stethoscope,
  biotech: Microscope,
  face_retouching_natural: Smile,
  psychology_alt: Brain,
  fitness_center: Activity,
  self_improvement: Flower2,
  brush: Palette,
  remove_red_eye: Eye,
  card_giftcard: Gift,
  content_cut: Scissors,
  flash_on: Zap,
};

interface ServiceCategoryCardProps {
  category: ServiceCategory;
  isFeatured?: boolean;
  serviceCount?: number;
  featuredServices?: string[];
}

export function ServiceCategoryCard({ 
  category, 
  isFeatured = false,
  serviceCount = 0,
  featuredServices = []
}: ServiceCategoryCardProps) {
  const Icon = ICON_MAP[category.icon] || Sparkles;

  return (
    <div className={cn(styles.categoryCard, isFeatured && styles.categoryFeatured)}>
      {isFeatured && (
        <div className={styles.categoryBadge}>
          <Star className="w-4 h-4 fill-current" />
          Dịch Vụ Nổi Bật
        </div>
      )}

      <div className={styles.categoryImage}>
        <Image
          src={category.image || 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600&h=400&q=80&fit=crop'}
          alt={category.name.vi}
          fill
          className="object-cover"
        />
        <div className={styles.categoryOverlay}>
          <span className={styles.categoryCount}>{serviceCount} Dịch Vụ</span>
        </div>
      </div>

      <div className={styles.categoryContent}>
        <div className={styles.categoryIcon}>
          <Icon className="w-7 h-7 text-ivy-primary" />
        </div>

        <h3 className={styles.categoryTitle}>
          {category.name.vi}
        </h3>

        <p className={styles.categoryDescription}>
          {category.description.vi}
        </p>

        {featuredServices.length > 0 && (
          <ul className={styles.categoryServices}>
            {featuredServices.map((service, index) => (
              <li key={index}>{service}</li>
            ))}
          </ul>
        )}

        <Link href={`/services/category/${category.slug || category.id}`} className={styles.categoryLink}>
          <span>Xem Chi Tiết</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
