'use client';

import React from 'react';
import { HeroBlock } from './HeroBlock';
import { ContentBlock } from './ContentBlock';
import { GalleryBlock } from './GalleryBlock';
import { CTABlock } from './CTABlock';
import { ServiceGridBlock } from './ServiceGridBlock';
import { AboutIntroBlock } from './AboutIntroBlock';
import { TimelineBlock } from './TimelineBlock';
import { ContactHeroBlock } from './ContactHeroBlock';
import { ContactLocationsBlock } from './ContactLocationsBlock';
import { HeroSliderBlock } from './HeroSliderBlock';
import { SocialProofBlock } from './SocialProofBlock';
import { AboutBlock } from './AboutBlock';
import { ServiceMatrixBlock } from './ServiceMatrixBlock';
import { BestSellerBlock } from './BestSellerBlock';
import { WhyChooseUsBlock } from './WhyChooseUsBlock';
import { CertificatesBlock } from './CertificatesBlock';
import { TestimonialsBlock } from './TestimonialsBlock';
import { FAQBlock } from './FAQBlock';
import { BlogPreviewBlock } from './BlogPreviewBlock';
import { TeamBlock } from './TeamBlock';

const blockComponents = {
  hero: HeroBlock,
  content: ContentBlock,
  gallery: GalleryBlock,
  cta: CTABlock,
  serviceGrid: ServiceGridBlock,
  aboutIntro: AboutIntroBlock,
  timeline: TimelineBlock,
  contactHero: ContactHeroBlock,
  contactLocations: ContactLocationsBlock,
  heroSlider: HeroSliderBlock,
  socialProof: SocialProofBlock,
  about: AboutBlock,
  serviceMatrix: ServiceMatrixBlock,
  bestSeller: BestSellerBlock,
  whyChooseUs: WhyChooseUsBlock,
  certificates: CertificatesBlock,
  testimonials: TestimonialsBlock,
  faq: FAQBlock,
  blogPreview: BlogPreviewBlock,
  team: TeamBlock,
};

export const RenderBlocks = ({ blocks }: { blocks: any[] }) => {
  if (!blocks || !Array.isArray(blocks)) return null;

  return (
    <>
      {blocks.map((block, index) => {
        const BlockComponent = blockComponents[block.blockType as keyof typeof blockComponents];
        if (BlockComponent) {
          return <BlockComponent key={index} block={block} />;
        }
        return (
          <div key={index} className="p-8 text-center border-2 border-dashed border-gray-300 rounded-lg m-4">
            <p className="text-gray-500">
              Preview not available for block type: <span className="font-mono font-bold">{block.blockType}</span>
            </p>
          </div>
        );
      })}
    </>
  );
};
