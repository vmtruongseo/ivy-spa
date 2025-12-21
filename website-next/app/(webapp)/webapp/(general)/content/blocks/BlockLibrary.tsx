'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    LayoutGrid,
    Type,
    Image as ImageIcon,
    Phone,
    Star,
    MessageSquare,
    Search,
    Calendar,
    Users,
    Gift,
    ArrowRight,
    ShoppingBag,
    Newspaper,
    Award,
    Plus
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// Block templates with metadata
const BLOCK_TEMPLATES = [
    // Hero & Landing
    { slug: 'hero', label: 'Hero Section', category: 'Hero', icon: LayoutGrid, description: 'Full-width hero with heading, subheading, and background image' },
    { slug: 'heroSlider', label: 'Hero Slider', category: 'Hero', icon: LayoutGrid, description: 'Animated slider with multiple slides' },

    // Content
    { slug: 'content', label: 'Rich Content', category: 'Content', icon: Type, description: 'Rich text editor content block' },
    { slug: 'timeline', label: 'Timeline', category: 'Content', icon: Calendar, description: 'Chronological timeline with milestone events' },
    { slug: 'faq', label: 'FAQ', category: 'Content', icon: MessageSquare, description: 'Accordion-style frequently asked questions' },

    // Services
    { slug: 'serviceGrid', label: 'Service Grid', category: 'Services', icon: LayoutGrid, description: 'Grid of service cards with images' },
    { slug: 'serviceMatrix', label: 'Service Matrix', category: 'Services', icon: LayoutGrid, description: 'Comparison matrix of services' },
    { slug: 'bestSeller', label: 'Best Sellers', category: 'Services', icon: Star, description: 'Highlight top-selling services' },
    { slug: 'pricing', label: 'Pricing Table', category: 'Services', icon: ShoppingBag, description: 'Service pricing with categories' },

    // About
    { slug: 'about', label: 'About Section', category: 'About', icon: Users, description: 'About us with stats and image' },
    { slug: 'aboutIntro', label: 'About Intro', category: 'About', icon: Users, description: 'Introduction section with features' },
    { slug: 'team', label: 'Team', category: 'About', icon: Users, description: 'Team members grid with photos' },
    { slug: 'process', label: 'Process', category: 'About', icon: ArrowRight, description: 'Step-by-step process flow' },
    { slug: 'whyChooseUs', label: 'Why Choose Us', category: 'About', icon: Award, description: 'Feature highlights with icons' },

    // Contact
    { slug: 'contactHero', label: 'Contact Hero', category: 'Contact', icon: Phone, description: 'Contact page header with info' },
    { slug: 'contactForm', label: 'Contact Form', category: 'Contact', icon: MessageSquare, description: 'Contact submission form' },
    { slug: 'contactMap', label: 'Location Map', category: 'Contact', icon: ImageIcon, description: 'Interactive location map' },
    { slug: 'contactLocations', label: 'Branch Locations', category: 'Contact', icon: LayoutGrid, description: 'Multiple location cards' },

    // Social Proof
    { slug: 'testimonials', label: 'Testimonials', category: 'Social Proof', icon: MessageSquare, description: 'Customer testimonials carousel' },
    { slug: 'reviewsHub', label: 'Reviews Hub', category: 'Social Proof', icon: Star, description: 'Reviews from multiple platforms' },
    { slug: 'socialProof', label: 'Social Proof Stats', category: 'Social Proof', icon: Star, description: 'Counter stats with icons' },
    { slug: 'certificates', label: 'Certificates', category: 'Social Proof', icon: Award, description: 'Certification badges display' },
    { slug: 'beautyJourneys', label: 'Before/After', category: 'Social Proof', icon: ImageIcon, description: 'Before and after comparisons' },

    // Media
    { slug: 'gallery', label: 'Image Gallery', category: 'Media', icon: ImageIcon, description: 'Responsive image gallery grid' },
    { slug: 'videoGallery', label: 'Video Gallery', category: 'Media', icon: ImageIcon, description: 'Video showcase with lightbox' },

    // Marketing
    { slug: 'cta', label: 'Call to Action', category: 'Marketing', icon: ArrowRight, description: 'CTA button with background' },
    { slug: 'newsletter', label: 'Newsletter', category: 'Marketing', icon: Newspaper, description: 'Email signup form' },
    { slug: 'promotions', label: 'Promotions', category: 'Marketing', icon: Gift, description: 'Active promotions carousel' },
    { slug: 'featured-packages', label: 'Packages', category: 'Marketing', icon: Gift, description: 'Featured treatment packages' },

    // Products
    { slug: 'productGrid', label: 'Product Grid', category: 'Products', icon: ShoppingBag, description: 'Product cards grid layout' },
    { slug: 'productDetail', label: 'Product Detail', category: 'Products', icon: ShoppingBag, description: 'Single product view' },
    { slug: 'packagesList', label: 'Packages List', category: 'Products', icon: Gift, description: 'Service packages listing' },

    // Blog
    { slug: 'blogPreview', label: 'Blog Preview', category: 'Blog', icon: Newspaper, description: 'Latest blog posts grid' },

    // Tools
    { slug: 'search', label: 'Search', category: 'Tools', icon: Search, description: 'Search input with results' },
    { slug: 'filter', label: 'Filter', category: 'Tools', icon: Search, description: 'Filtering controls panel' },
    { slug: 'trackOrder', label: 'Track Order', category: 'Tools', icon: Search, description: 'Order tracking form' },
];

const CATEGORIES = Array.from(new Set(BLOCK_TEMPLATES.map(b => b.category)));

interface BlockLibraryProps {
    onUseTemplate?: (slug: string) => void;
}

export default function BlockLibrary({ onUseTemplate }: BlockLibraryProps) {
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTemplates = BLOCK_TEMPLATES.filter(template => {
        const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
        const matchesSearch = template.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            template.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const handleUseTemplate = (slug: string) => {
        if (onUseTemplate) {
            onUseTemplate(slug);
        }
    };

    return (
        <div className="space-y-6">
            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search templates..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ivy-primary focus:border-transparent"
                    />
                </div>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
                <Button
                    variant={selectedCategory === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory('all')}
                    className={cn(selectedCategory === 'all' && 'bg-ivy-primary hover:bg-ivy-primary/90')}
                >
                    All ({BLOCK_TEMPLATES.length})
                </Button>
                {CATEGORIES.map(category => {
                    const count = BLOCK_TEMPLATES.filter(t => t.category === category).length;
                    return (
                        <Button
                            key={category}
                            variant={selectedCategory === category ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedCategory(category)}
                            className={cn(selectedCategory === category && 'bg-ivy-primary hover:bg-ivy-primary/90')}
                        >
                            {category} ({count})
                        </Button>
                    );
                })}
            </div>

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map(template => {
                    const Icon = template.icon;
                    return (
                        <div
                            key={template.slug}
                            className="group bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-ivy-primary/30 transition-all"
                        >
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-ivy-primary/10 rounded-lg flex items-center justify-center shrink-0">
                                    <Icon className="w-6 h-6 text-ivy-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-gray-900 truncate">{template.label}</h3>
                                        <Badge variant="outline" className="text-xs shrink-0">
                                            {template.category}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-2">{template.description}</p>
                                </div>
                            </div>

                            <div className="mt-4 flex gap-2">
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                >
                                    <Link href={`/webapp/content/blocks/new?template=${template.slug}`}>
                                        <Plus className="w-4 h-4 mr-1" />
                                        Use Template
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredTemplates.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No templates found matching your search.
                </div>
            )}
        </div>
    );
}
