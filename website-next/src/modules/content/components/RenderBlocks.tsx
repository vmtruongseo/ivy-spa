import React from 'react';
import { HeroBlock } from './blocks/HeroBlock';
import { ContentBlock } from './blocks/ContentBlock';
import { ServiceGridBlock } from '@/src/modules/content/components/blocks/ServiceGridBlock';
import { AboutIntroBlock } from './blocks/AboutIntroBlock';
import { TimelineBlock } from './blocks/TimelineBlock';
import { ContactHeroBlock } from './blocks/ContactHeroBlock';
import { ContactLocationsBlock } from './blocks/ContactLocationsBlock';
import { ContactMapBlock } from './blocks/ContactMapBlock';
import { ContactAlternativeBlock } from './blocks/ContactAlternativeBlock';
import { ContactFormBlock } from './blocks/ContactFormBlock';
import { HeroSliderBlock } from './blocks/HeroSliderBlock';
import { BestSellerBlock } from './blocks/BestSellerBlock';
import { ContactSectionBlock } from './blocks/ContactSectionBlock';
import { ServiceMatrixBlock } from './blocks/ServiceMatrixBlock';
import { TestimonialsBlock } from './blocks/TestimonialsBlock';
import { BlogPreviewBlock } from './blocks/BlogPreviewBlock';
import { FAQBlock } from './blocks/FAQBlock';
import { CertificatesBlock } from './blocks/CertificatesBlock';
import { SocialProofBlock } from './blocks/SocialProofBlock';
import { ProcessBlock } from './blocks/ProcessBlock';
import { WhyChooseUsBlock } from './blocks/WhyChooseUsBlock';
import { AboutBlock } from './blocks/AboutBlock';
import { FeaturedPackagesBlock } from './blocks/FeaturedPackagesBlock';
import { GalleryBlock } from './blocks/GalleryBlock';
import { CTABlock } from './blocks/CTABlock';
import { TeamBlock } from './blocks/TeamBlock';
import { PricingBlock } from './blocks/PricingBlock';
import { PromotionsBlock } from './blocks/PromotionsBlock';
import { ReviewsHubBlock } from './blocks/ReviewsHubBlock';
import { BeautyJourneysBlock } from './blocks/BeautyJourneysBlock';
import { ServiceSearchBlock } from './blocks/ServiceSearchBlock';
import { NewsletterBlock } from './blocks/NewsletterBlock';
import { PackagesListBlock } from './blocks/PackagesListBlock';
import { ProductsListBlock } from './blocks/ProductsListBlock';
import { FilterBlock } from './blocks/FilterBlock';
import { SearchBlock } from './blocks/SearchBlock';
import { ProductGridBlock } from './blocks/ProductGridBlock';
import { ProductDetailBlock } from './blocks/ProductDetailBlock';
import { VideoGalleryBlock } from './blocks/VideoGalleryBlock';
import { TrackOrderBlock } from './blocks/TrackOrderBlock';
import { SectionBlock } from './blocks/SectionBlock';
import { FacilitiesBlock } from './blocks/FacilitiesBlock';

const blockComponents = {
  'hero': HeroBlock,
  'content': ContentBlock,
  'serviceGrid': ServiceGridBlock,
  'aboutIntro': AboutIntroBlock,
  'timeline': TimelineBlock,
  'contactHero': ContactHeroBlock,
  'contactLocations': ContactLocationsBlock,
  'contactMap': ContactMapBlock,
  'contactAlternative': ContactAlternativeBlock,
  'contactForm': ContactFormBlock,
  'heroSlider': HeroSliderBlock,
  'bestSeller': BestSellerBlock,
  'serviceMatrix': ServiceMatrixBlock,
  'testimonials': TestimonialsBlock,
  'blogPreview': BlogPreviewBlock,
  'faq': FAQBlock,
  'certificates': CertificatesBlock,
  'socialProof': SocialProofBlock,
  'process': ProcessBlock,
  'whyChooseUs': WhyChooseUsBlock,
  'about': AboutBlock,
  'featured-packages': FeaturedPackagesBlock,
  'gallery': GalleryBlock,
  'cta': CTABlock,
  'team': TeamBlock,
  'pricing': PricingBlock,
  'promotions': PromotionsBlock,
  'reviewsHub': ReviewsHubBlock,
  'beautyJourneys': BeautyJourneysBlock,
  'serviceSearch': ServiceSearchBlock,
  'newsletter': NewsletterBlock,
  'packagesList': PackagesListBlock,
  'productsList': ProductsListBlock,
  'filter': FilterBlock,
  'search': SearchBlock,
  'productGrid': ProductGridBlock,
  'productDetail': ProductDetailBlock,
  'videoGallery': VideoGalleryBlock,
  'trackOrder': TrackOrderBlock,
  'section': SectionBlock,
  'facilities': FacilitiesBlock,
  'contactSection': ContactSectionBlock,
};

type RenderBlocksProps = {
  layout: {
    blockType: string;
    [key: string]: any;
  }[];
};

export const RenderBlocks: React.FC<RenderBlocksProps> = ({ layout }) => {
  if (!layout || !Array.isArray(layout) || layout.length === 0) {
    return null;
  }

  return (
    <>
      {layout.map((block, index) => {
        const BlockComponent = blockComponents[block.blockType as keyof typeof blockComponents];

        if (BlockComponent) {
          const Component = BlockComponent as any;
          return <Component key={index} {...block} />;
        }

        return null;
      })}
    </>
  );
};
