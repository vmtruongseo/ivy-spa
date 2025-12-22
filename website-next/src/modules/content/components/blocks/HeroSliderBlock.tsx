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
    const getSrcForLocale = (locale: 'en' | 'vi') => {
      // Helper to access localized or string value
      const getVal = (val: any) => {
        if (!val) return null;
        if (typeof val === 'string') return val;
        // Check for specific locale, fallback to other if not strict, but here we want specific
        // Actually, Payload fallback might return EN for VI if VI is missing, depending on config.
        // We will try specific locale first.
        return val[locale] || val['en'] || val['vi'] || Object.values(val)[0] || '';
      };

      if (slide.type === 'image') {
        // 1. Check uploaded image (Media object)
        // slide.image might be object with id, url OR localized object { en: Media, vi: Media }
        let mediaUrl = '';
        if (slide.image) {
          if ((slide.image as any)[locale]?.url) {
            mediaUrl = (slide.image as any)[locale].url;
          } else if ((slide.image as any).url) {
            mediaUrl = (slide.image as any).url;
          } else if (typeof slide.image === 'string') {
            // ID string or URL string? Assuming URL if string, but typically it is Media object
            mediaUrl = slide.image;
          }
        }
        if (mediaUrl) return mediaUrl;

        // 2. Fallback to imageUrl (external)
        if ((slide as any).imageUrl) {
          const extUrl = getVal((slide as any).imageUrl);
          if (extUrl) return extUrl;
        }
      } else if (slide.type === 'video') {
        // 1. Check videoUrl (text)
        if (slide.videoUrl) {
          const vidUrl = getVal(slide.videoUrl);
          if (vidUrl) return vidUrl;
        }

        // 2. Check externalVideoUrl (legacy text)
        if ((slide as any).externalVideoUrl) {
          const extVidUrl = getVal((slide as any).externalVideoUrl);
          if (extVidUrl) return extVidUrl;
        }

        // 3. Check video upload (Media)
        if (slide.video) {
          let vidMediaUrl = '';
          if ((slide.video as any)[locale]?.url) {
            vidMediaUrl = (slide.video as any)[locale].url;
          } else if ((slide.video as any).url) {
            vidMediaUrl = (slide.video as any).url;
          } else if (typeof slide.video === 'string') {
            vidMediaUrl = slide.video;
          }
          if (vidMediaUrl) return vidMediaUrl;
        }
      }
      return '';
    };

    const src = {
      en: getSrcForLocale('en'),
      vi: getSrcForLocale('vi')
    };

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
