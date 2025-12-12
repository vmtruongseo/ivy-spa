import React from 'react';
import { Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FilterBlockProps {
  title?: string;
  targetCollection: 'services' | 'products' | 'posts';
  filterType?: ('category' | 'price' | 'tags' | 'availability')[];
  layout?: 'sidebar' | 'topbar';
}

export const FilterBlock: React.FC<FilterBlockProps> = ({
  title,
  targetCollection,
  filterType = ['category'],
  layout = 'sidebar',
}) => {
  return (
    <section className="py-8 bg-white border-b border-gray-100">
      <div className="container mx-auto px-4">
        <div className={`flex ${layout === 'sidebar' ? 'flex-col md:flex-row' : 'flex-col'} gap-6`}>
          {title && (
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Filter className="w-5 h-5 text-ivy-primary" />
              <h3 className="font-playfair font-bold text-lg text-ivy-ink">{title}</h3>
            </div>
          )}
          
          <div className="flex flex-wrap gap-4 items-center">
            {filterType.includes('category') && (
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="facial">Facial</SelectItem>
                  <SelectItem value="body">Body</SelectItem>
                </SelectContent>
              </Select>
            )}

            {filterType.includes('price') && (
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Price Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Prices</SelectItem>
                  <SelectItem value="low">Under 500k</SelectItem>
                  <SelectItem value="mid">500k - 2M</SelectItem>
                  <SelectItem value="high">Above 2M</SelectItem>
                </SelectContent>
              </Select>
            )}
            
             {filterType.includes('availability') && (
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="tomorrow">Tomorrow</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
