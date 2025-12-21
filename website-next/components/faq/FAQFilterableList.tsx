"use client";

import React, { useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';
import FAQAccordion from '@/components/home/FAQAccordion';
import { FAQItem } from '@/types/faq';
import { cn } from '@/lib/utils';

interface FAQFilterableListProps {
  items: FAQItem[];
}

const CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'general', label: 'Chung' },
  { id: 'services', label: 'Dịch vụ' },
  { id: 'booking', label: 'Đặt lịch' },
  { id: 'payment', label: 'Thanh toán' },
  { id: 'aftercare', label: 'Chăm sóc' },
];

export default function FAQFilterableList({ items }: FAQFilterableListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Filter by Category
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }

      // Filter by Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const questionMatch = item.question.toLowerCase().includes(query);

        // Check answer content
        let answerMatch = false;
        if (typeof item.answer === 'string') {
          answerMatch = item.answer.toLowerCase().includes(query);
        } else if (typeof item.answer === 'object' && item.answer !== null) {
          // Extract text from Lexical JSON
          const extractText = (node: any): string => {
            if (!node) return '';
            if (typeof node === 'string') return node;
            if (node.text) return node.text;
            if (node.children && Array.isArray(node.children)) {
              return node.children.map(extractText).join(' ');
            }
            if (node.root && node.root.children) {
              return node.root.children.map(extractText).join(' ');
            }
            return '';
          };

          const answerText = extractText(item.answer).toLowerCase();
          answerMatch = answerText.includes(query);
        }

        return questionMatch || answerMatch;
      }

      return true;
    });
  }, [items, activeCategory, searchQuery]);

  return (
    <div className="max-w-4xl mx-auto px-4">
      {/* Search and Filter Controls */}
      <div className="mb-12 space-y-6">
        {/* Search Input */}
        <div className="relative max-w-xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Tìm kiếm câu hỏi..."
            className="block w-full pl-11 pr-4 py-3 bg-white dark:bg-[#262929] border border-gray-200 dark:border-gray-700 rounded-full text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-ivy-primary focus:border-transparent transition-all shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-3">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                "px-5 py-2 rounded-full text-sm font-medium transition-all duration-200",
                activeCategory === category.id
                  ? "bg-ivy-primary text-white shadow-md transform scale-105"
                  : "bg-white dark:bg-[#262929] text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-ivy-primary hover:text-ivy-primary"
              )}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filteredItems.length > 0 ? (
        <FAQAccordion
          items={filteredItems}
          showHeader={false}
          className="py-0 bg-transparent"
        />
      ) : (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
            <Search className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Không tìm thấy kết quả
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Thử thay đổi từ khóa hoặc danh mục tìm kiếm của bạn.
          </p>
          <button
            onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
            className="mt-4 text-ivy-primary hover:underline font-medium"
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </div>
  );
}
