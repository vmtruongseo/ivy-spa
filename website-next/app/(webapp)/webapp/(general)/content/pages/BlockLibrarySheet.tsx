'use client'

import React from 'react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, LayoutTemplate, Type, Image as ImageIcon, Grid, List, Mail, Map, ShoppingBag, Video, Info, Search } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";


interface BlockLibrarySheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAddBlock: (type: string) => void;
}

interface BlockCategory {
    name: string;
    blocks: {
        type: string;
        label: string;
        description: string;
        icon: React.ElementType;
        tags: string[]; // Added tags
    }[];
}

export function BlockLibrarySheet({ open, onOpenChange, onAddBlock }: BlockLibrarySheetProps) {
    const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedTag, setSelectedTag] = React.useState<string | null>(null);

    const categories: BlockCategory[] = [
        {
            name: "Hero & Headers",
            blocks: [
                { type: 'hero', label: 'Hero Section', description: 'Large banner with heading and background.', icon: LayoutTemplate, tags: ['home', 'landing'] },
                { type: 'heroSlider', label: 'Hero Slider', description: 'Rotating slider for featured content.', icon: LayoutTemplate, tags: ['home'] },
                { type: 'aboutIntro', label: 'Intro Section', description: 'Brief introduction with title and description.', icon: Type, tags: ['about', 'home'] },
                { type: 'contactHero', label: 'Contact Hero', description: 'Hero section specifically for contact pages.', icon: LayoutTemplate, tags: ['contact'] },
            ]
        },
        {
            name: "Content & Media",
            blocks: [
                { type: 'content', label: 'Rich Text', description: 'General wysiwyg content block.', icon: Type, tags: ['general', 'blog'] },
                { type: 'gallery', label: 'Image Gallery', description: 'Grid of images with lightbox.', icon: ImageIcon, tags: ['general', 'portfolio'] },
                { type: 'videoGallery', label: 'Video Gallery', description: 'Curated list of videos.', icon: Video, tags: ['general'] },
                { type: 'cta', label: 'Call to Action', description: 'Promotional banner with button.', icon: LayoutTemplate, tags: ['home', 'landing', 'marketing'] },
            ]
        },
        {
            name: "Services & Products",
            blocks: [
                { type: 'serviceGrid', label: 'Service Grid', description: 'Grid display of services.', icon: Grid, tags: ['services', 'home'] },
                { type: 'serviceMatrix', label: 'Service Matrix', description: 'Detailed table or list of services.', icon: List, tags: ['services'] },
                { type: 'featuredPackages', label: 'Featured Packages', description: 'Highlight specific packages.', icon: ShoppingBag, tags: ['home', 'services'] },
                { type: 'packagesList', label: 'Packages List', description: 'List all available packages.', icon: List, tags: ['services'] },
                { type: 'productGrid', label: 'Product Grid', description: 'Grid of products.', icon: ShoppingBag, tags: ['shop', 'home'] },
                { type: 'productsList', label: 'Products List', description: 'List of featured products.', icon: List, tags: ['shop'] },
                { type: 'trackOrder', label: 'Track Order', description: 'Order tracking form for customers.', icon: ShoppingBag, tags: ['shop', 'customer'] },
            ]
        },
        {
            name: "Trust & Social",
            blocks: [
                { type: 'testimonials', label: 'Testimonials', description: 'Customer reviews and feedback.', icon: Info, tags: ['home', 'about', 'social'] },
                { type: 'socialProof', label: 'Social Proof', description: 'Stats, numbers, or logos.', icon: Info, tags: ['home', 'about'] },
                { type: 'reviewsHub', label: 'Reviews Hub', description: 'Aggregated reviews section.', icon: Info, tags: ['social'] },
                { type: 'team', label: 'Team Grid', description: 'Showcase your staff members.', icon: Grid, tags: ['about'] },
                { type: 'certificates', label: 'Certificates', description: 'Display awards and certifications.', icon: ImageIcon, tags: ['about'] },
            ]
        },
        {
            name: "Information",
            blocks: [
                { type: 'faq', label: 'FAQ', description: 'Frequently Asked Questions accordion.', icon: List, tags: ['support', 'services'] },
                { type: 'timeline', label: 'Timeline', description: 'Chronological events display.', icon: List, tags: ['about'] },
                { type: 'process', label: 'Process Steps', description: 'Step-by-step process guide.', icon: List, tags: ['services', 'home'] },
                { type: 'facilities', label: 'Facilities', description: 'Showcase rooms or equipment.', icon: ImageIcon, tags: ['about', 'services'] },
                { type: 'blogPreview', label: 'Blog Preview', description: 'Latest blog posts.', icon: LayoutTemplate, tags: ['home', 'blog'] },
            ]
        },
        {
            name: "Contact & Forms",
            blocks: [
                { type: 'contactForm', label: 'Contact Form', description: 'Standard enquiry form.', icon: Mail, tags: ['contact'] },
                { type: 'contactMap', label: 'Map', description: 'Google Maps integration.', icon: Map, tags: ['contact'] },
                { type: 'contactLocations', label: 'Locations', description: 'List of branch locations.', icon: Map, tags: ['contact'] },
                { type: 'newsletter', label: 'Newsletter', description: 'Email subscription form.', icon: Mail, tags: ['footer', 'marketing'] },
                { type: 'contactAlternative', label: 'Alt Contact', description: 'Alternative contact methods list.', icon: Info, tags: ['contact'] },
            ]
        },
        {
            name: "Layout",
            blocks: [
                { type: 'section', label: 'Section Wrapper', description: 'Empty section with background settings.', icon: LayoutTemplate, tags: ['layout', 'general'] },
                { type: 'filter', label: 'Filter Bar', description: 'Category/Tag filter for lists.', icon: List, tags: ['shop', 'services'] },
                { type: 'search', label: 'Search Bar', description: 'Search input for content.', icon: List, tags: ['shop', 'blog'] },
            ]
        }
    ];

    const commonTags = ['home', 'about', 'contact', 'services', 'shop', 'blog'];

    const filteredCategories = categories.map(cat => ({
        ...cat,
        blocks: cat.blocks.filter(block => {
            const matchesCategory = selectedCategory ? cat.name === selectedCategory : true;
            const matchesSearch = searchQuery.toLowerCase() === '' ||
                block.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                block.description.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesTag = selectedTag ? block.tags.includes(selectedTag) : true;

            return matchesCategory && matchesSearch && matchesTag;
        })
    })).filter(cat => cat.blocks.length > 0);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-3xl sm:w-[800px] p-0 flex flex-col" side="right">
                <SheetHeader className="p-6 border-b shrink-0">
                    <SheetTitle>Add Content Block</SheetTitle>
                    <SheetDescription>
                        Choose a building block to add to your page layout.
                    </SheetDescription>

                    {/* Search Bar */}
                    <div className="px-6 relative">
                        <Input
                            placeholder="Search blocks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-gray-50 border-0 focus-visible:ring-1"
                        />
                    </div>

                    {/* Tag Filter */}
                    <ScrollArea className="w-full whitespace-nowrap border-b pb-2 pt-2 -mx-6 px-6">
                        <div className="flex w-max space-x-2 p-1">
                            <span className="text-sm font-medium text-gray-500 self-center mr-2">Quick:</span>
                            <Button
                                variant={selectedTag === null ? "secondary" : "ghost"}
                                size="sm"
                                className="rounded-full bg-gray-100 hover:bg-gray-200"
                                onClick={() => setSelectedTag(null)}
                            >
                                All
                            </Button>
                            {commonTags.map((tag) => (
                                <Button
                                    key={tag}
                                    variant={selectedTag === tag ? "secondary" : "ghost"}
                                    size="sm"
                                    className={cn("rounded-full capitalize", selectedTag === tag ? "bg-black text-white hover:bg-black/90" : "bg-gray-50 hover:bg-gray-100")}
                                    onClick={() => setSelectedTag(tag)}
                                >
                                    {tag}
                                </Button>
                            ))}
                        </div>
                    </ScrollArea>

                    {/* Category Filter */}
                    <ScrollArea className="w-full whitespace-nowrap border-b pb-2 pt-2 -mx-6 px-6">
                        <div className="flex w-max space-x-2 p-1">
                            <Button
                                variant={selectedCategory === null ? "secondary" : "ghost"}
                                size="sm"
                                className="rounded-full"
                                onClick={() => setSelectedCategory(null)}
                            >
                                All Categories
                            </Button>
                            {categories.map((category) => (
                                <Button
                                    key={category.name}
                                    variant={selectedCategory === category.name ? "secondary" : "ghost"}
                                    size="sm"
                                    className="rounded-full"
                                    onClick={() => setSelectedCategory(category.name)}
                                >
                                    {category.name}
                                </Button>
                            ))}
                        </div>
                    </ScrollArea>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto bg-gray-50/30">
                    <div className="p-6 space-y-8">
                        {filteredCategories.map((category) => (
                            <div key={category.name} className="space-y-4">
                                <div className="flex items-center gap-2 sticky top-0 bg-white/95 backdrop-blur py-3 z-10 border-b -mx-6 px-6 shadow-sm">
                                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                        {category.name}
                                    </h3>
                                    <span className="text-xs bg-gray-100 text-gray-500 py-0.5 px-2 rounded-full">
                                        {category.blocks.length}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {category.blocks.map((block) => (
                                        <button
                                            key={block.type}
                                            onClick={() => {
                                                onAddBlock(block.type);
                                                onOpenChange(false);
                                            }}
                                            className="flex flex-col items-start p-4 border rounded-xl hover:border-black hover:shadow-md transition-all text-left bg-white group focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 h-full relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Plus className="w-4 h-4 text-gray-400" />
                                            </div>
                                            <div className="p-2.5 bg-gray-50 rounded-lg mb-3 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                                <block.icon className="w-5 h-5 text-gray-700 group-hover:text-blue-600" />
                                            </div>
                                            <span className="font-semibold text-sm mb-1 text-gray-900">{block.label}</span>
                                            <span className="text-xs text-muted-foreground leading-snug line-clamp-2">
                                                {block.description}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
