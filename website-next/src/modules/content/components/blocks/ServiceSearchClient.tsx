'use client';

import React, { useState, useMemo } from 'react';
import { Container } from '@/components/ui/container';
import { cn, formatCurrency } from '@/lib/utils';
import { Search, Filter, Grid, List, LayoutGrid, X, RotateCcw, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import Link from 'next/link';

export type ServiceItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string; // ID or slug
  image: string;
  slug: string;
};

type CategoryItem = {
  id: string;
  name: string;
  slug: string;
};

type ServiceSearchClientProps = {
  heading?: string;
  subheading?: string;
  defaultViewMode?: 'grid' | 'list' | 'card';
  services: ServiceItem[];
  categories: CategoryItem[];
};

export const ServiceSearchClient: React.FC<ServiceSearchClientProps> = ({
  heading,
  subheading,
  defaultViewMode = 'card',
  services,
  categories,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'card'>(defaultViewMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPriceRange('all');
    setSortBy('popular');
  };

  const filteredServices = useMemo(() => {
    return services.filter(service => {
      // Search
      if (searchQuery && !service.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Category
      if (selectedCategory !== 'all' && service.category !== selectedCategory) {
        return false;
      }
      // Price
      if (priceRange !== 'all') {
        if (priceRange === 'under-500') return service.price < 500000;
        if (priceRange === '500-1000') return service.price >= 500000 && service.price <= 1000000;
        if (priceRange === 'over-1000') return service.price > 1000000;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      return 0; // Default or popular
    });
  }, [services, searchQuery, selectedCategory, priceRange, sortBy]);

  return (
    <section className="py-12 bg-background min-h-screen">
      <Container>
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
            {heading || 'Tìm Kiếm Dịch Vụ'}
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {subheading || 'Khám phá các liệu trình chăm sóc sắc đẹp chuyên sâu tại IVY Spa'}
          </p>
        </div>

        {/* Filter Controls */}
        <div className="bg-card border rounded-lg p-6 mb-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            
            {/* Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Tìm kiếm</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Tên dịch vụ..." 
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Danh mục</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả danh mục" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả danh mục</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Mức giá</label>
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả mức giá" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả mức giá</SelectItem>
                  <SelectItem value="under-500">Dưới 500k</SelectItem>
                  <SelectItem value="500-1000">500k - 1 triệu</SelectItem>
                  <SelectItem value="over-1000">Trên 1 triệu</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Sắp xếp</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Phổ biến nhất" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Phổ biến nhất</SelectItem>
                  <SelectItem value="price-asc">Giá tăng dần</SelectItem>
                  <SelectItem value="price-desc">Giá giảm dần</SelectItem>
                  <SelectItem value="name-asc">Tên A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* View Mode & Reset */}
          <div className="flex items-center justify-between mt-6 pt-6 border-t">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Hiển thị:</span>
              <div className="flex bg-muted p-1 rounded-md">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={cn("p-2 rounded-sm transition-all", viewMode === 'grid' ? "bg-white shadow-sm" : "hover:bg-white/50")}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={cn("p-2 rounded-sm transition-all", viewMode === 'list' ? "bg-white shadow-sm" : "hover:bg-white/50")}
                >
                  <List className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setViewMode('card')}
                  className={cn("p-2 rounded-sm transition-all", viewMode === 'card' ? "bg-white shadow-sm" : "hover:bg-white/50")}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={handleReset} className="text-muted-foreground hover:text-foreground">
              <RotateCcw className="w-4 h-4 mr-2" />
              Đặt lại bộ lọc
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="mb-8 text-sm text-muted-foreground">
          Tìm thấy <span className="font-bold text-foreground">{filteredServices.length}</span> dịch vụ phù hợp
        </div>

        {filteredServices.length > 0 ? (
          <div className={cn(
            "grid gap-6",
            viewMode === 'grid' ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : 
            viewMode === 'list' ? "grid-cols-1" : 
            "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" // card mode
          )}>
            {filteredServices.map(service => (
              <div key={service.id} className={cn(
                "group bg-white rounded-xl overflow-hidden border border-border/50 hover:shadow-lg transition-all",
                viewMode === 'list' ? "flex gap-6 p-4" : "flex flex-col"
              )}>
                <div className={cn(
                  "relative overflow-hidden bg-muted",
                  viewMode === 'list' ? "w-48 h-32 rounded-lg flex-shrink-0" : "aspect-[4/3]"
                )}>
                  <ImageWithFallback
                    src={service.image}
                    fallbackSrc="/images/placeholder-service.jpg"
                    alt={service.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                
                <div className={cn("flex flex-col", viewMode === 'list' ? "flex-grow justify-center" : "p-5 flex-grow")}>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-playfair font-bold text-lg group-hover:text-primary transition-colors">
                      {service.name}
                    </h3>
                    {viewMode !== 'grid' && (
                      <span className="font-bold text-primary whitespace-nowrap ml-4">
                        {formatCurrency(service.price)}
                      </span>
                    )}
                  </div>
                  
                  {viewMode !== 'grid' && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {service.description}
                    </p>
                  )}
                  
                  {viewMode === 'grid' && (
                    <div className="mt-auto pt-2">
                       <span className="font-bold text-primary text-sm">
                        {formatCurrency(service.price)}
                      </span>
                    </div>
                  )}

                  {viewMode !== 'grid' && (
                    <div className="mt-auto pt-4 border-t border-border/50 flex justify-between items-center">
                      <Link href={`/services/${service.slug}`} className="text-sm font-medium hover:underline">
                        Xem chi tiết
                      </Link>
                      <Button size="sm" className="rounded-full">
                        Đặt lịch <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-lg border border-dashed">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Không tìm thấy dịch vụ nào</h3>
            <p className="text-muted-foreground mb-6">
              Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc của bạn
            </p>
            <Button onClick={handleReset}>Xóa bộ lọc</Button>
          </div>
        )}
      </Container>
    </section>
  );
};
