'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Search, LayoutGrid } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';

// Duplicate of AVAILABLE_BLOCKS from SmartBlockSelector (should ideally share this constant)
const AVAILABLE_BLOCKS = [
    { slug: 'hero', label: 'Hero Section', category: 'Hero', description: 'Large banner with heading, image, and CTA' },
    { slug: 'heroSlider', label: 'Hero Slider', category: 'Hero', description: 'Carousel of hero slides' },
    { slug: 'contactHero', label: 'Contact Hero', category: 'Contact', description: 'Hero section specifically for contact pages' },

    { slug: 'content', label: 'Content Section', category: 'Content', description: 'Standard rich text content area' },
    { slug: 'timeline', label: 'Timeline', category: 'Content', description: 'Vertical timeline for history or steps' },
    { slug: 'blogPreview', label: 'Blog Preview', category: 'Content', description: 'Latest blog posts grid' },
    { slug: 'beautyJourneys', label: 'Beauty Journeys', category: 'Content', description: 'Customer success stories' },

    { slug: 'serviceGrid', label: 'Service Grid', category: 'Services', description: 'Grid of services with icons' },
    { slug: 'serviceMatrix', label: 'Service Matrix', category: 'Services', description: 'Detailed table or comparison of services' },
    { slug: 'serviceSearch', label: 'Service Search', category: 'Services', description: 'Search bar for finding services' },

    { slug: 'gallery', label: 'Gallery', category: 'Media', description: 'Image gallery with lightbox' },
    { slug: 'videoGallery', label: 'Video Gallery', category: 'Media', description: 'Video playlist or grid' },

    { slug: 'cta', label: 'Call to Action', category: 'Marketing', description: 'Promotional banner with button' },
    { slug: 'promotions', label: 'Promotions', category: 'Marketing', description: 'Special offers and deals' },
    { slug: 'newsletter', label: 'Newsletter', category: 'Marketing', description: 'Email subscription form' },

    { slug: 'bestSeller', label: 'Best Seller', category: 'Sales', description: 'Top selling products or services' },
    { slug: 'pricing', label: 'Pricing', category: 'Sales', description: 'Pricing tables' },
    { slug: 'featured-packages', label: 'Featured Packages', category: 'Sales', description: 'Highlighted packages' },
    { slug: 'packagesList', label: 'Packages List', category: 'Sales', description: 'List of all available packages' },
    { slug: 'productsList', label: 'Products List', category: 'Sales', description: 'List of products' },
    { slug: 'productGrid', label: 'Product Grid', category: 'Sales', description: 'Grid of products' },
    { slug: 'productDetail', label: 'Product Detail', category: 'Sales', description: 'Detailed product view' },
    { slug: 'trackOrder', label: 'Track Order', category: 'Sales', description: 'Order tracking form' },

    { slug: 'aboutIntro', label: 'About Intro', category: 'About', description: 'Introduction text for About page' },
    { slug: 'process', label: 'Process', category: 'About', description: 'Step-by-step process explanation' },
    { slug: 'whyChooseUs', label: 'Why Choose Us', category: 'About', description: 'Feature grid highlighting benefits' },
    { slug: 'about', label: 'About Section', category: 'About', description: 'General about section' },
    { slug: 'team', label: 'Team', category: 'About', description: 'Team member profiles' },

    { slug: 'contactLocations', label: 'Contact Locations', category: 'Contact', description: 'List of store locations' },
    { slug: 'contactMap', label: 'Contact Map', category: 'Contact', description: 'Google Maps integration' },
    { slug: 'contactAlternative', label: 'Contact Alternative', category: 'Contact', description: 'Alternative contact layout' },
    { slug: 'contactForm', label: 'Contact Form', category: 'Contact', description: 'Inquiry form' },

    { slug: 'testimonials', label: 'Testimonials', category: 'Social Proof', description: 'Client reviews carousel' },
    { slug: 'socialProof', label: 'Social Proof', category: 'Social Proof', description: 'Stats, partners, or press logos' },
    { slug: 'reviewsHub', label: 'Reviews Hub', category: 'Social Proof', description: 'Aggregated reviews display' },

    { slug: 'faq', label: 'FAQ', category: 'Support', description: 'Frequently Asked Questions' },

    { slug: 'certificates', label: 'Certificates', category: 'Trust', description: 'Certifications and awards' },


    { slug: 'section', label: 'Section / Layout', category: 'Layout', description: 'Layout container with columns' },
    { slug: 'filter', label: 'Filter Section', category: 'Tools', description: 'Filter tools for lists' },
    { slug: 'search', label: 'Search Section', category: 'Tools', description: 'Global search bar' },
    { slug: 'facilities', label: 'Facilities Section', category: 'About', description: 'Facilities details with gallery' },
];

const CATEGORIES = Array.from(new Set(AVAILABLE_BLOCKS.map(b => b.category)));

interface FrontendBlockSelectorProps {
    onAddBlock: (slug: string) => void;
}

export const FrontendBlockSelector: React.FC<FrontendBlockSelectorProps> = ({ onAddBlock }) => {
    const [open, setOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const handleSelect = (slug: string) => {
        onAddBlock(slug);
        setOpen(false);
    };

    const filteredBlocks = selectedCategory
        ? AVAILABLE_BLOCKS.filter(b => b.category === selectedCategory)
        : AVAILABLE_BLOCKS;

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="outline" className="w-full h-12 border-dashed border-2 text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Content Block
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[400px] sm:w-[540px] flex flex-col p-0">
                <SheetHeader className="p-6 pb-2 border-b">
                    <SheetTitle className="flex items-center gap-2">
                        <LayoutGrid className="w-5 h-5 text-primary" />
                        Browse Content Blocks
                    </SheetTitle>
                </SheetHeader>

                <div className="px-6 py-4 overflow-x-auto whitespace-nowrap scrollbar-none border-b bg-muted/30">
                    <div className="flex gap-2">
                        <Badge
                            variant={selectedCategory === null ? "default" : "outline"}
                            className="cursor-pointer hover:bg-primary/90 transition-colors px-3 py-1"
                            onClick={() => setSelectedCategory(null)}
                        >
                            All
                        </Badge>
                        {CATEGORIES.map(cat => (
                            <Badge
                                key={cat}
                                variant={selectedCategory === cat ? "default" : "outline"}
                                className="cursor-pointer hover:bg-primary/90 transition-colors px-3 py-1"
                                onClick={() => setSelectedCategory(cat)}
                            >
                                {cat}
                            </Badge>
                        ))}
                    </div>
                </div>

                <div className="flex-1 overflow-hidden">
                    <Command className="h-full border-none shadow-none">
                        <CommandInput placeholder="Search blocks by name..." className="border-none focus:ring-0" />
                        <CommandList className="h-full max-h-[unset] overflow-y-auto p-4">
                            <CommandEmpty>No blocks found.</CommandEmpty>
                            <CommandGroup heading={selectedCategory ? `${selectedCategory} Blocks` : "All Blocks"}>
                                <div className="grid grid-cols-1 gap-2">
                                    {filteredBlocks.map((block) => (
                                        <CommandItem
                                            key={block.slug}
                                            onSelect={() => handleSelect(block.slug)}
                                            className="cursor-pointer p-4 border rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
                                        >
                                            <div className="flex items-start justify-between w-full">
                                                <div className="flex flex-col gap-1">
                                                    <span className="font-semibold text-base group-hover:text-primary transition-colors">{block.label}</span>
                                                    <span className="text-sm text-muted-foreground line-clamp-1">{block.description}</span>
                                                    <div className="flex items-center mt-2">
                                                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-md font-medium">
                                                            {block.category}
                                                        </span>
                                                    </div>
                                                </div>
                                                <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                                                    <Plus className="h-5 w-5" />
                                                </Button>
                                            </div>
                                        </CommandItem>
                                    ))}
                                </div>
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </div>
            </SheetContent>
        </Sheet>
    );
};
