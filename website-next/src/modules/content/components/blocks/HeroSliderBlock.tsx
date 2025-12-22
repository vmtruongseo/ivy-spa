import React from 'react';
import HeroSlider from '@/components/home/HeroSlider';
import { Media, HomePage } from '@/payload-types';
import {
  Calendar,
  Compass,
  ArrowRight,
  Link as LinkIcon,
  Star,
  ShieldCheck,
  Award,
  Users,
  Heart
} from 'lucide-react';
import { getPayloadClient } from '@/lib/payload';

type SlideType = {
  type: 'image' | 'video';
  image?: Media | string;
  video?: Media | string;
  videoUrl?: string | { en?: string; vi?: string };
  imageUrl?: string | { en?: string; vi?: string };
  title: string;
  highlightText?: string;
  description: string;
  primaryAction: {
    label: string;
    type: 'link' | 'button';
    link?: string;
    url?: string;
    action?: 'booking';
  };
  secondaryAction?: {
    label: string;
    type: 'link' | 'button';
    link?: string;
    url?: string;
    action?: 'booking';
  };
  badges?: {
    label: string;
    icon: 'star' | 'shield' | 'award' | 'users' | 'heart';
    gold?: boolean;
  }[];
  id?: string;
};

type HeroSliderBlockProps = {
  source?: 'global' | 'inline';
  slides?: SlideType[];
  // Global data passed from server component
  globalSlides?: SlideType[];
};

export const HeroSliderBlock: React.FC<HeroSliderBlockProps> = async (props) => {
  const { source = 'global', slides: inlineSlides, globalSlides } = props;

  let slides: SlideType[] = [];

  if (source === 'global') {
    // Use globalSlides if already fetched, otherwise fetch from global
    if (globalSlides && globalSlides.length > 0) {
      slides = globalSlides;
    } else {
      try {
        const payload = await getPayloadClient();
        const homePage = await payload.findGlobal({
          slug: 'home-page',
          depth: 2,
        });
        slides = (homePage?.heroSlides as SlideType[]) || [];
      } catch (error) {
        console.error('Failed to fetch global home slider:', error);
        slides = [];
      }
    }
  } else {
    slides = inlineSlides || [];
  }

  if (!slides || !Array.isArray(slides) || slides.length === 0) {
    return null;
  }

  const mappedSlides = slides.map((slide, index) => {
    // Logic to determine SRC based on type and type-specific fields
    let src = '';

    if (slide.type === 'image') {
      // Check uploaded image first
      if (typeof slide.image === 'object' && slide.image?.url) {
        src = slide.image.url;
      } else if (typeof slide.image === 'string' && slide.image) {
        src = slide.image;
      }
      // Fallback to imageUrl (external URL) - can be localized object or string
      if (!src && (slide as any).imageUrl) {
        const imageUrl = (slide as any).imageUrl;
        if (typeof imageUrl === 'string') {
          src = imageUrl;
        } else if (typeof imageUrl === 'object') {
          // Handle localized: { en: "...", vi: "..." }
          src = imageUrl.vi || imageUrl.en || '';
        }
      }
    } else if (slide.type === 'video') {
      // Check videoUrl first (from config) - can be localized object or string
      if (slide.videoUrl) {
        if (typeof slide.videoUrl === 'string') {
          src = slide.videoUrl;
        } else {
          // Handle localized: { en: "...", vi: "..." }
          const localized = slide.videoUrl as { en?: string; vi?: string };
          src = localized.vi || localized.en || '';
        }
      }
      // Fallback to externalVideoUrl
      if (!src && (slide as any).externalVideoUrl) {
        const extVideo = (slide as any).externalVideoUrl;
        if (typeof extVideo === 'string') {
          src = extVideo;
        } else if (typeof extVideo === 'object') {
          src = extVideo.vi || extVideo.en || '';
        }
      }
      // Fallback to video upload field
      if (!src && slide.video) {
        if (typeof slide.video === 'object' && slide.video?.url) {
          src = slide.video.url;
        } else if (typeof slide.video === 'string') {
          src = slide.video;
        }
      }

      // Debug log for video src
      console.log('[HeroSliderBlock] Video slide src:', { type: slide.type, videoUrl: slide.videoUrl, extractedSrc: src });
    }

    const alt = slide.type === 'image'
      ? (typeof slide.image === 'object' ? slide.image?.alt : slide.title)
      : slide.title;

    // Helper to get icon based on action type
    const getIcon = (actionType: string | undefined, linkType: string) => {
      if (actionType === 'booking') return <Calendar className="w-5 h-5" />;
      if (linkType === 'link') return <LinkIcon className="w-5 h-5" />;
      return <ArrowRight className="w-5 h-5" />;
    };

    // Helper to get badge icon
    const getBadgeIcon = (iconName: string) => {
      switch (iconName) {
        case 'shield': return <ShieldCheck className="w-4 h-4" />;
        case 'award': return <Award className="w-4 h-4" />;
        case 'users': return <Users className="w-4 h-4" />;
        case 'heart': return <Heart className="w-4 h-4" />;
        case 'star':
        default: return <Star className="w-4 h-4" />;
      }
    };

    return {
      id: index + 1,
      type: slide.type,
      src: src || '',
      alt: alt || slide.title,
      title: slide.title,
      highlightText: slide.highlightText,
      description: slide.description,
      primaryAction: {
        label: slide.primaryAction.label,
        type: slide.primaryAction.type,
        href: slide.primaryAction.link,
        action: slide.primaryAction.action,
        icon: getIcon(slide.primaryAction.action, slide.primaryAction.type),
      },
      secondaryAction: slide.secondaryAction ? {
        label: slide.secondaryAction.label,
        type: slide.secondaryAction.type,
        href: slide.secondaryAction.link,
        action: slide.secondaryAction.action,
        icon: getIcon(slide.secondaryAction.action, slide.secondaryAction.type),
      } : {
        label: '',
        type: 'button',
        action: 'booking',
        icon: <Compass className="w-5 h-5" /> // Default fallback
      },
      badges: slide.badges?.map(badge => ({
        label: badge.label,
        gold: badge.gold,
        icon: getBadgeIcon(badge.icon)
      }))
    };
  });

  return <HeroSlider initialSlides={mappedSlides as any} />;
};
