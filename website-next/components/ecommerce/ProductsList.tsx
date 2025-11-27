'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Product, ProductCategory } from '@/types/product';
import { ProductCard, ProductCardSkeleton } from './ProductCard';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductsListProps {
  products: Product[];
  categories: ProductCategory[];
  activeCategory?: string;
}

export function ProductsList({ products, categories, activeCategory }: ProductsListProps) {
  const { language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>(activeCategory || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);

  // Infinite scroll state
  const [visibleCount, setVisibleCount] = useState(12);
  const loadMore = () => setVisibleCount(prev => prev + 12);
  const loadMoreRef = useInfiniteScroll(loadMore);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(12);
  }, [searchQuery, selectedCategory, priceRange]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch = 
        product.name[language].toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];

      return matchesCategory && matchesSearch && matchesPrice;
    });
  }, [products, selectedCategory, searchQuery, priceRange, language]);

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-10">
          
          {/* Sidebar Filters */}
          <div className="w-full lg:w-64 flex-shrink-0 space-y-8">
            {/* Search */}
            <div className="relative">
              <Input
                placeholder={language === 'vi' ? 'Tìm kiếm sản phẩm...' : 'Search products...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>

            {/* Categories */}
            <div>
              <h3 className="font-playfair text-lg font-bold text-spa-ink mb-4">
                {language === 'vi' ? 'Danh Mục' : 'Categories'}
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-sm text-sm transition-colors flex items-center justify-between group",
                    selectedCategory === 'all' 
                      ? "bg-spa-primary/10 text-spa-primary font-medium" 
                      : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {language === 'vi' ? 'Tất cả sản phẩm' : 'All Products'}
                  <span className="text-xs text-gray-400 group-hover:text-spa-primary">{products.length}</span>
                </button>
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-sm text-sm transition-colors flex items-center justify-between group",
                      selectedCategory === category.id 
                        ? "bg-spa-primary/10 text-spa-primary font-medium" 
                        : "text-gray-600 hover:bg-gray-50"
                    )}
                  >
                    {category.name[language]}
                    <span className="text-xs text-gray-400 group-hover:text-spa-primary">
                      {products.filter(p => p.category === category.id).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range (Simplified) */}
            <div>
              <h3 className="font-playfair text-lg font-bold text-spa-ink mb-4">
                {language === 'vi' ? 'Khoảng Giá' : 'Price Range'}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Input 
                    type="number" 
                    value={priceRange[0]} 
                    onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                    className="h-9 text-sm"
                  />
                  <span className="text-gray-400">-</span>
                  <Input 
                    type="number" 
                    value={priceRange[1]} 
                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-500">
                {language === 'vi' 
                  ? `Hiển thị ${filteredProducts.length} sản phẩm` 
                  : `Showing ${filteredProducts.length} products`}
              </p>
              
              {/* Sort Dropdown could go here */}
            </div>

            {filteredProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.slice(0, visibleCount).map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Infinite Scroll Sentinel */}
                {visibleCount < filteredProducts.length && (
                  <div ref={loadMoreRef} className="py-8 flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-spa-primary"></div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 bg-gray-50 rounded-sm border border-dashed border-gray-200">
                <p className="text-gray-500 font-medium mb-4">
                  {language === 'vi' 
                    ? 'Không tìm thấy sản phẩm nào phù hợp.' 
                    : 'No products found matching your criteria.'}
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setPriceRange([0, 1000]);
                  }}
                >
                  {language === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProductsListSkeleton() {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Sidebar Skeleton */}
          <div className="w-full lg:w-64 flex-shrink-0 space-y-8">
            <Skeleton className="h-10 w-full" />
            <div className="space-y-4">
              <Skeleton className="h-6 w-32" />
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            </div>
          </div>

          {/* Grid Skeleton */}
          <div className="flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
