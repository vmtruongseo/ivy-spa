'use client';

import React, { useState } from 'react';
import { useField } from '@payloadcms/ui';
import { Button } from '@/components/ui/button';
import { Plus, Search, Filter } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';

// We need to know the available blocks. 
// Since we can't easily import the server-side registry here in a client component without some setup,
// we will define the list of blocks we know about or pass them as props if possible.
// However, Payload UI fields don't easily accept custom props from config.
// So we'll duplicate the list of slugs/labels or try to infer it.
// For now, I'll hardcode the list based on the registry to ensure it works.
// In a real app, you might want to fetch this or pass it via a context.

const AVAILABLE_BLOCKS = [
  { slug: 'hero', label: 'Hero Section', category: 'Hero' },
  { slug: 'content', label: 'Content Section', category: 'Content' },
  { slug: 'gallery', label: 'Gallery', category: 'Media' },
  { slug: 'cta', label: 'Call to Action', category: 'Marketing' },
  { slug: 'serviceGrid', label: 'Service Grid', category: 'Services' },
  { slug: 'aboutIntro', label: 'About Intro', category: 'About' },
  { slug: 'timeline', label: 'Timeline', category: 'Content' },
  { slug: 'contactHero', label: 'Contact Hero', category: 'Contact' },
  { slug: 'contactLocations', label: 'Contact Locations', category: 'Contact' },
  { slug: 'contactMap', label: 'Contact Map', category: 'Contact' },
  { slug: 'contactAlternative', label: 'Contact Alternative', category: 'Contact' },
  { slug: 'contactForm', label: 'Contact Form', category: 'Contact' },
  { slug: 'heroSlider', label: 'Hero Slider', category: 'Hero' },
  { slug: 'bestSeller', label: 'Best Seller', category: 'Sales' },
  { slug: 'serviceMatrix', label: 'Service Matrix', category: 'Services' },
  { slug: 'testimonials', label: 'Testimonials', category: 'Social Proof' },
  { slug: 'blogPreview', label: 'Blog Preview', category: 'Content' },
  { slug: 'faq', label: 'FAQ', category: 'Support' },
  { slug: 'certificates', label: 'Certificates', category: 'Trust' },
  { slug: 'socialProof', label: 'Social Proof', category: 'Social Proof' },
  { slug: 'process', label: 'Process', category: 'About' },
  { slug: 'whyChooseUs', label: 'Why Choose Us', category: 'About' },
  { slug: 'about', label: 'About Section', category: 'About' },
  { slug: 'team', label: 'Team', category: 'About' },
  { slug: 'pricing', label: 'Pricing', category: 'Sales' },
  { slug: 'promotions', label: 'Promotions', category: 'Marketing' },
  { slug: 'featured-packages', label: 'Featured Packages', category: 'Sales' },
  { slug: 'reviewsHub', label: 'Reviews Hub', category: 'Social Proof' },
  { slug: 'beautyJourneys', label: 'Beauty Journeys', category: 'Content' },
  { slug: 'serviceSearch', label: 'Service Search', category: 'Services' },
  { slug: 'filter', label: 'Filter Section', category: 'Tools' },
  { slug: 'search', label: 'Search Section', category: 'Tools' },
  { slug: 'newsletter', label: 'Newsletter', category: 'Marketing' },
  { slug: 'packagesList', label: 'Packages List', category: 'Sales' },
  { slug: 'productsList', label: 'Products List', category: 'Sales' },
];

const CATEGORIES = Array.from(new Set(AVAILABLE_BLOCKS.map(b => b.category)));

export const SmartBlockSelector: React.FC = () => {
  const { value, setValue } = useField<any[]>({ path: 'layout' });
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const handleAddBlock = (blockSlug: string) => {
    const newBlock = {
      blockType: blockSlug,
      // Add default values if needed
    };

    const currentValue = Array.isArray(value) ? value : [];
    setValue([...currentValue, newBlock]);
    setOpen(false);
  };

  const filteredBlocks = selectedCategory
    ? AVAILABLE_BLOCKS.filter(b => b.category === selectedCategory)
    : AVAILABLE_BLOCKS;

  return (
    <div className="mb-4">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full border-dashed border-2 h-12 text-gray-500 hover:text-ivy-primary hover:border-ivy-primary">
            <Plus className="mr-2 h-4 w-4" />
            Add Block (Search & Filter)
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add Content Block</DialogTitle>
          </DialogHeader>
          
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            <Badge 
              variant={selectedCategory === null ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(null)}
            >
              All
            </Badge>
            {CATEGORIES.map(cat => (
              <Badge
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </Badge>
            ))}
          </div>

          <Command className="rounded-lg border shadow-md">
            <CommandInput placeholder="Search blocks..." />
            <CommandList>
              <CommandEmpty>No blocks found.</CommandEmpty>
              <CommandGroup heading="Available Blocks">
                {filteredBlocks.map((block) => (
                  <CommandItem
                    key={block.slug}
                    onSelect={() => handleAddBlock(block.slug)}
                    className="cursor-pointer"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium">{block.label}</span>
                      <span className="text-xs text-gray-500">{block.category}</span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </div>
  );
};
