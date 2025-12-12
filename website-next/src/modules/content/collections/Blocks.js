"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Blocks = void 0;
var HeroBlock_1 = require("../blocks/HeroBlock");
var ContentBlock_1 = require("../blocks/ContentBlock");
var GalleryBlock_1 = require("../blocks/GalleryBlock");
var CTABlock_1 = require("../blocks/CTABlock");
var ServiceGridBlock_1 = require("../blocks/ServiceGridBlock");
var AboutIntroBlock_1 = require("../blocks/AboutIntroBlock");
var TimelineBlock_1 = require("../blocks/TimelineBlock");
var ContactHeroBlock_1 = require("../blocks/ContactHeroBlock");
var ContactLocationsBlock_1 = require("../blocks/ContactLocationsBlock");
var HeroSliderBlock_1 = require("../blocks/HeroSliderBlock");
var BestSellerBlock_1 = require("../blocks/BestSellerBlock");
var ServiceMatrixBlock_1 = require("../blocks/ServiceMatrixBlock");
var TestimonialsBlock_1 = require("../blocks/TestimonialsBlock");
var BlogPreviewBlock_1 = require("../blocks/BlogPreviewBlock");
var FAQBlock_1 = require("../blocks/FAQBlock");
var CertificatesBlock_1 = require("../blocks/CertificatesBlock");
var SocialProofBlock_1 = require("../blocks/SocialProofBlock");
var ProcessBlock_1 = require("../blocks/ProcessBlock");
var WhyChooseUsBlock_1 = require("../blocks/WhyChooseUsBlock");
var AboutBlock_1 = require("../blocks/AboutBlock");
var TeamBlock_1 = require("../blocks/TeamBlock");
var PricingBlock_1 = require("../blocks/PricingBlock");
var PromotionsBlock_1 = require("../blocks/PromotionsBlock");
var FeaturedPackagesBlock_1 = require("../blocks/FeaturedPackagesBlock");
var ReviewsHubBlock_1 = require("../blocks/ReviewsHubBlock");
var BeautyJourneysBlock_1 = require("../blocks/BeautyJourneysBlock");
var ServiceSearchBlock_1 = require("../blocks/ServiceSearchBlock");
var NewsletterBlock_1 = require("../blocks/NewsletterBlock");
var PackagesListBlock_1 = require("../blocks/PackagesListBlock");
exports.Blocks = {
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
        read: function () { return true; },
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
                HeroBlock_1.HeroBlock,
                ContentBlock_1.ContentBlock,
                GalleryBlock_1.GalleryBlock,
                CTABlock_1.CTABlock,
                ServiceGridBlock_1.ServiceGridBlock,
                AboutIntroBlock_1.AboutIntroBlock,
                TimelineBlock_1.TimelineBlock,
                ContactHeroBlock_1.ContactHeroBlock,
                ContactLocationsBlock_1.ContactLocationsBlock,
                HeroSliderBlock_1.HeroSliderBlock,
                BestSellerBlock_1.BestSellerBlock,
                ServiceMatrixBlock_1.ServiceMatrixBlock,
                TestimonialsBlock_1.TestimonialsBlock,
                BlogPreviewBlock_1.BlogPreviewBlock,
                FAQBlock_1.FAQBlock,
                CertificatesBlock_1.CertificatesBlock,
                SocialProofBlock_1.SocialProofBlock,
                ProcessBlock_1.ProcessBlock,
                WhyChooseUsBlock_1.WhyChooseUsBlock,
                AboutBlock_1.AboutBlock,
                TeamBlock_1.TeamBlock,
                PricingBlock_1.PricingBlock,
                PromotionsBlock_1.PromotionsBlock,
                FeaturedPackagesBlock_1.FeaturedPackagesBlock,
                ReviewsHubBlock_1.ReviewsHubBlock,
                BeautyJourneysBlock_1.BeautyJourneysBlock,
                ServiceSearchBlock_1.ServiceSearchBlock,
                NewsletterBlock_1.NewsletterBlock,
                PackagesListBlock_1.PackagesListBlock,
            ],
            localized: true,
        },
    ],
};
