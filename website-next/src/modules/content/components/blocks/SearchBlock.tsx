import React from 'react';
import { Search } from 'lucide-react';

interface SearchBlockProps {
  title?: string;
  placeholder?: string;
  targetCollection?: 'all' | 'services' | 'products' | 'posts';
  showResults?: boolean;
}

export const SearchBlock: React.FC<SearchBlockProps> = ({
  title,
  placeholder = 'Search...',
  targetCollection = 'all',
  showResults = true,
}) => {
  return (
    <section className="py-8 bg-white">
      <div className="container mx-auto px-4">
        {title && (
          <h2 className="text-2xl font-playfair font-bold text-ivy-ink mb-6 text-center">
            {title}
          </h2>
        )}
        <div className="max-w-2xl mx-auto relative">
          <input
            type="text"
            placeholder={placeholder}
            className="w-full px-6 py-4 pl-12 rounded-full border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all font-futura"
          />
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        </div>
        {/* Results placeholder */}
        {showResults && (
          <div className="mt-8 text-center text-gray-500 text-sm">
            {/* Results would go here */}
          </div>
        )}
      </div>
    </section>
  );
};
