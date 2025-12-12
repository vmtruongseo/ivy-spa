import { CollectionConfig } from 'payload';
import { HeroBlock } from '../blocks/HeroBlock';
import { ContentBlock } from '../blocks/ContentBlock';
import { GalleryBlock } from '../blocks/GalleryBlock';
import { CTABlock } from '../blocks/CTABlock';
import { ServiceGridBlock } from '../blocks/ServiceGridBlock';
import { AboutIntroBlock } from '../blocks/AboutIntroBlock';
import { TimelineBlock } from '../blocks/TimelineBlock';
import { ContactHeroBlock } from '../blocks/ContactHeroBlock';
import { ContactLocationsBlock } from '../blocks/ContactLocationsBlock';
import { HeroSliderBlock } from '../blocks/HeroSliderBlock';
import { BestSellerBlock } from '../blocks/BestSellerBlock';
import { ServiceMatrixBlock } from '../blocks/ServiceMatrixBlock';
import { TestimonialsBlock } from '../blocks/TestimonialsBlock';
import { BlogPreviewBlock } from '../blocks/BlogPreviewBlock';
import { FAQBlock } from '../blocks/FAQBlock';
import { CertificatesBlock } from '../blocks/CertificatesBlock';
import { SocialProofBlock } from '../blocks/SocialProofBlock';
import { ProcessBlock } from '../blocks/ProcessBlock';
import { WhyChooseUsBlock } from '../blocks/WhyChooseUsBlock';
import { AboutBlock } from '../blocks/AboutBlock';
import { TeamBlock } from '../blocks/TeamBlock';
import { PricingBlock } from '../blocks/PricingBlock';
import { PromotionsBlock } from '../blocks/PromotionsBlock';
import { FeaturedPackagesBlock } from '../blocks/FeaturedPackagesBlock';
import { ReviewsHubBlock } from '../blocks/ReviewsHubBlock';
import { BeautyJourneysBlock } from '../blocks/BeautyJourneysBlock';
import { ServiceSearchBlock } from '../blocks/ServiceSearchBlock';
import { NewsletterBlock } from '../blocks/NewsletterBlock';
import { PackagesListBlock } from '../blocks/PackagesListBlock';

export const Blocks: CollectionConfig = {
  slug: 'blocks',
  labels: {
    singular: 'Reusable Block',
    plural: 'Reusable Blocks',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'type', 'updatedAt'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Block Name',
    },
    {
      name: 'content',
      type: 'blocks',
      maxRows: 1,
      blocks: [
        HeroBlock,
        ContentBlock,
        GalleryBlock,
        CTABlock,
        ServiceGridBlock,
        AboutIntroBlock,
        TimelineBlock,
        ContactHeroBlock,
        ContactLocationsBlock,
        HeroSliderBlock,
        BestSellerBlock,
        ServiceMatrixBlock,
        TestimonialsBlock,
        BlogPreviewBlock,
        FAQBlock,
        CertificatesBlock,
        SocialProofBlock,
        ProcessBlock,
        WhyChooseUsBlock,
        AboutBlock,
        TeamBlock,
        PricingBlock,
        PromotionsBlock,
        FeaturedPackagesBlock,
        ReviewsHubBlock,
        BeautyJourneysBlock,
        ServiceSearchBlock,
        NewsletterBlock,
        PackagesListBlock,
      ],
      localized: true,
    },
  ],
};
