'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, ChevronsUpDown, ChevronsDown, ChevronsUp, LayoutGrid, List, LayoutTemplate, ChevronDown, ChevronUp } from 'lucide-react';
import { Product, ProductCategory } from '@/types/product';
import { ProductCard } from './ProductCard';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface ProductsStickyLayoutProps {
  products: Product[];
  categories: ProductCategory[];
}

type ViewMode = 'grid' | 'list' | 'card';
type SortOption = 'default' | 'price-low' | 'price-high' | 'rating' | 'bestseller' | 'new';

export function ProductsStickyLayout({ products, categories }: ProductsStickyLayoutProps) {
  const { language } = useLanguage();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all'); // 'all' means show all categories as accordions
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [showFilters, setShowFilters] = useState(false); // For mobile/tablet filter pills toggle

  // Accordion State - Default all open
  const allCategoryIds = useMemo(() => categories.map(c => c.id), [categories]);
  const [openAccordions, setOpenAccordions] = useState<string[]>(allCategoryIds);

  // Filter Logic
  const filteredProducts = useMemo(() => {
    let result = products;

    // 1. Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name[language].toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query)
      );
    }

    // 2. Category (if specific one selected via pills, though usually we show all in accordions)
    // If 'all' is selected, we show all categories that have matching products.
    // If a specific category is selected, we might just scroll to it or filter to show only that one.
    // The HTML version seems to use pills to filter/scroll. Let's assume filtering for now.
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // 3. Sort
    switch (sortOption) {
      case 'price-low':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result = [...result].sort((a, b) => b.rating - a.rating);
        break;
      case 'bestseller':
        result = result.filter(p => p.bestseller); // Or sort by sales if available
        break;
      case 'new':
        result = result.filter(p => p.new); // Or sort by date
        break;
    }

    return result;
  }, [products, searchQuery, selectedCategory, sortOption, language]);

  // Group products by category
  const productsByCategory = useMemo(() => {
    const grouped: Record<string, Product[]> = {};

    // Initialize with empty arrays for all categories to preserve order
    categories.forEach(cat => {
      grouped[cat.id] = [];
    });

    filteredProducts.forEach(product => {
      if (grouped[product.category]) {
        grouped[product.category].push(product);
      } else {
        // Handle products with unknown category or 'other'
        if (!grouped['other']) grouped['other'] = [];
        grouped['other'].push(product);
      }
    });

    return grouped;
  }, [filteredProducts, categories]);

  // Handlers
  const handleExpandAll = () => setOpenAccordions(allCategoryIds);
  const handleCollapseAll = () => setOpenAccordions([]);

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const isSelectionMode = selectedIds.length > 0;

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredProducts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProducts.map(p => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(item => item !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} products?`)) return;

    // In a real app, this would call an API. 
    // For now, we'll just simulate it and clear selection.
    alert(`Simulated deletion of ${selectedIds.length} items`);
    setSelectedIds([]);
  };

  return (
    <section className="pb-24 bg-spa-body min-h-screen">
      <div className="container mx-auto px-4 max-w-[1600px]">

        {/* Sticky Controls Wrapper */}
        <div className="sticky top-[80px] z-40 bg-spa-body/95 backdrop-blur-sm py-4 border-b border-gray-100 transition-all duration-300">
          <div className="flex flex-col gap-4">

            {/* Top Row: Search, Filter Toggle, Sort, View Toggle */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">

              {/* Search */}
              <div className="relative w-full md:w-96">
                <Input
                  placeholder={language === 'vi' ? 'Tìm kiếm sản phẩm...' : 'Search products...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-200 focus:border-spa-primary rounded-full h-10"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>

              {/* Controls Group */}
              <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">

                {/* Bulk Select Toggle */}
                <Button
                  variant={selectedIds.length > 0 ? "default" : "outline"}
                  size="sm"
                  onClick={toggleSelectAll}
                  className={cn("rounded-full gap-2", selectedIds.length > 0 ? "bg-spa-primary text-white" : "border-gray-200 text-gray-600")}
                >
                  {selectedIds.length > 0 ? (selectedIds.length === filteredProducts.length ? 'Deselect All' : 'Select All') : 'Select All'}
                </Button>

                {/* Filter Toggle (Mobile/Tablet mainly) */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn("gap-2 rounded-full border-gray-200 hover:border-spa-primary hover:text-spa-primary", showFilters && "border-spa-primary text-spa-primary bg-spa-primary/5")}
                >
                  <Filter className="w-4 h-4" />
                  <span>{language === 'vi' ? 'Lọc' : 'Filter'}</span>
                </Button>

                {/* Sort Select */}
                <Select value={sortOption} onValueChange={(v) => setSortOption(v as SortOption)}>
                  <SelectTrigger className="w-[180px] rounded-full border-gray-200 h-9">
                    <SelectValue placeholder={language === 'vi' ? 'Sắp xếp' : 'Sort by'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">{language === 'vi' ? 'Mặc định' : 'Default'}</SelectItem>
                    <SelectItem value="price-low">{language === 'vi' ? 'Giá: Thấp → Cao' : 'Price: Low to High'}</SelectItem>
                    <SelectItem value="price-high">{language === 'vi' ? 'Giá: Cao → Thấp' : 'Price: High to Low'}</SelectItem>
                    <SelectItem value="rating">{language === 'vi' ? 'Đánh giá cao nhất' : 'Highest Rated'}</SelectItem>
                    <SelectItem value="bestseller">{language === 'vi' ? 'Bán chạy nhất' : 'Best Sellers'}</SelectItem>
                    <SelectItem value="new">{language === 'vi' ? 'Mới nhất' : 'Newest'}</SelectItem>
                  </SelectContent>
                </Select>

                {/* Accordion Controls */}
                <div className="flex items-center border-l border-r border-gray-200 px-3 gap-1">
                  <Button variant="ghost" size="icon" onClick={handleExpandAll} title="Expand All" className="h-8 w-8 rounded-full">
                    <ChevronsDown className="w-4 h-4 text-gray-500" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleCollapseAll} title="Collapse All" className="h-8 w-8 rounded-full">
                    <ChevronsUp className="w-4 h-4 text-gray-500" />
                  </Button>
                </div>

                {/* View Toggle */}
                <div className="flex items-center bg-white border border-gray-200 rounded-full p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn("p-1.5 rounded-full transition-colors", viewMode === 'grid' ? "bg-spa-primary text-white" : "text-gray-400 hover:text-spa-primary")}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn("p-1.5 rounded-full transition-colors", viewMode === 'list' ? "bg-spa-primary text-white" : "text-gray-400 hover:text-spa-primary")}
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('card')}
                    className={cn("p-1.5 rounded-full transition-colors", viewMode === 'card' ? "bg-spa-primary text-white" : "text-gray-400 hover:text-spa-primary")}
                  >
                    <LayoutTemplate className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>

            {/* Bulk Action Toolbar */}
            {selectedIds.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between animate-in slide-in-from-top-2">
                <div className="flex items-center gap-3">
                  <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {selectedIds.length}
                  </span>
                  <span className="text-sm text-blue-800 font-medium">Selected</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="destructive" onClick={handleBulkDelete} className="h-8">
                    Delete Selected
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 border-blue-200 text-blue-700 hover:bg-blue-100" onClick={() => setSelectedIds([])}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Category Filter Pills (Collapsible) */}
            <div className={cn("overflow-hidden transition-all duration-300", showFilters ? "max-h-20 opacity-100" : "max-h-0 opacity-0 md:max-h-20 md:opacity-100")}>
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    "whitespace-nowrap px-4 py-1.5 rounded-full text-sm border transition-all",
                    selectedCategory === 'all'
                      ? "bg-spa-primary text-white border-spa-primary shadow-md"
                      : "bg-white text-gray-600 border-gray-200 hover:border-spa-primary hover:text-spa-primary"
                  )}
                >
                  {language === 'vi' ? 'Tất cả' : 'All'}
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      "whitespace-nowrap px-4 py-1.5 rounded-full text-sm border transition-all",
                      selectedCategory === cat.id
                        ? "bg-spa-primary text-white border-spa-primary shadow-md"
                        : "bg-white text-gray-600 border-gray-200 hover:border-spa-primary hover:text-spa-primary"
                    )}
                  >
                    {cat.name[language]}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Products Display Area - Accordions */}
        <div className="mt-8 space-y-8">
          <Accordion type="multiple" value={openAccordions} onValueChange={setOpenAccordions} className="space-y-8">
            {categories.map(category => {
              const categoryProducts = productsByCategory[category.id] || [];

              // Skip empty categories if we are filtering or searching
              if (categoryProducts.length === 0) return null;

              // If a specific category is selected, only show that one
              if (selectedCategory !== 'all' && selectedCategory !== category.id) return null;

              return (
                <AccordionItem key={category.id} value={category.id} className="border-none">
                  <div className="flex items-center justify-between mb-6 group cursor-pointer" onClick={() => {
                    if (openAccordions.includes(category.id)) {
                      setOpenAccordions(prev => prev.filter(id => id !== category.id));
                    } else {
                      setOpenAccordions(prev => [...prev, category.id]);
                    }
                  }}>
                    <div className="flex items-center gap-4">
                      <h2 className="font-playfair text-3xl text-spa-ink group-hover:text-spa-primary transition-colors">
                        {category.name[language]}
                      </h2>
                      <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-medium group-hover:bg-spa-primary/10 group-hover:text-spa-primary transition-colors">
                        {categoryProducts.length}
                      </span>
                    </div>
                    <div className="h-[1px] flex-1 bg-gray-200 mx-6 group-hover:bg-spa-primary/30 transition-colors" />
                    <ChevronDown className={cn("w-6 h-6 text-gray-400 transition-transform duration-300", openAccordions.includes(category.id) && "rotate-180")} />
                  </div>

                  <AccordionContent className="pt-2 pb-8">
                    <div className={cn(
                      "grid gap-6",
                      viewMode === 'grid' && "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
                      viewMode === 'list' && "grid-cols-1",
                      viewMode === 'card' && "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" // Card view usually larger
                    )}>
                      {categoryProducts.map(product => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          selectable={true}
                          selected={selectedIds.includes(product.id)}
                          onSelect={() => toggleSelectOne(product.id)}
                        // Pass view mode if ProductCard supports it, otherwise it defaults to card style
                        // Assuming ProductCard is responsive or we might need to adjust its styling based on viewMode
                        />
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>

          {/* Empty State */}
          {filteredProducts.length === 0 && (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg font-playfair">
                {language === 'vi' ? 'Không tìm thấy sản phẩm nào.' : 'No products found.'}
              </p>
              <Button
                variant="link"
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="mt-2 text-spa-primary"
              >
                {language === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
              </Button>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
