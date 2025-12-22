import { HeroBlock } from './HeroBlock';
import { ContentBlock } from './ContentBlock';
import { GalleryBlock } from './GalleryBlock';
import { CTABlock } from './CTABlock';
import { ServiceGridBlock } from './ServiceGridBlock';
import { AboutIntroBlock } from './AboutIntroBlock';
import { TimelineBlock } from './TimelineBlock';
import { ContactHeroBlock } from './ContactHeroBlock';
import { ContactLocationsBlock } from './ContactLocationsBlock';
import { ContactMapBlock } from './ContactMapBlock';
import { ContactAlternativeBlock } from './ContactAlternativeBlock';
import { ContactFormBlock } from './ContactFormBlock';
import { HeroSliderBlock } from './HeroSliderBlock';
import { BestSellerBlock } from './BestSellerBlock';
import { ServiceMatrixBlock } from './ServiceMatrixBlock';
import { TestimonialsBlock } from './TestimonialsBlock';
import { BlogPreviewBlock } from './BlogPreviewBlock';
import { FAQBlock } from './FAQBlock';
import { CertificatesBlock } from './CertificatesBlock';
import { SocialProofBlock } from './SocialProofBlock';
import { ProcessBlock } from './ProcessBlock';
import { WhyChooseUsBlock } from './WhyChooseUsBlock';
import { AboutBlock } from './AboutBlock';
import { TeamBlock } from './TeamBlock';
import { PricingBlock } from './PricingBlock';
import { PromotionsBlock } from './PromotionsBlock';
import { FeaturedPackagesBlock } from './FeaturedPackagesBlock';
import { ReviewsHubBlock } from './ReviewsHubBlock';
import { BeautyJourneysBlock } from './BeautyJourneysBlock';
import { ServiceSearchBlock } from './ServiceSearchBlock';
import { NewsletterBlock } from './NewsletterBlock';
import { PackagesListBlock } from './PackagesListBlock';
import { FilterBlock } from './FilterBlock';
import { SearchBlock } from './SearchBlock';
import { ProductsListBlock } from './ProductsListBlock';
import { ProductGridBlock } from './ProductGridBlock';
import { ProductDetailBlock } from './ProductDetailBlock';
import { VideoGalleryBlock } from './VideoGalleryBlock';
import { TrackOrderBlock } from './TrackOrderBlock';
import { SectionBlock } from './SectionBlock';
import { FacilitiesBlock } from './FacilitiesBlock';

export const contentBlocks = [
  HeroBlock,
  ContentBlock,
  GalleryBlock,
  CTABlock,
  ServiceGridBlock,
  AboutIntroBlock,
  TimelineBlock,
  ContactHeroBlock,
  ContactLocationsBlock,
  ContactMapBlock,
  ContactAlternativeBlock,
  ContactFormBlock,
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
  FilterBlock,
  SearchBlock,
  NewsletterBlock,
  PackagesListBlock,
  ProductsListBlock,
  ProductGridBlock,
  ProductDetailBlock,
  VideoGalleryBlock,
  TrackOrderBlock,
  SectionBlock,
  FacilitiesBlock,
];

// Populate recursive fields for SectionBlock
// @ts-ignore
SectionBlock.fields[2].fields[0].blocks = contentBlocks.filter(b => b.slug !== 'section' && b.slug !== 'sectionBlock' && b.slug !== 'facilities' && b.slug !== 'facilitiesBlock');
