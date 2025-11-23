"use client";

import { useState, useMemo, useEffect } from "react";
import { BlogPost, BlogCategory } from "@/types/blog";
import { BlogCard } from "./BlogCard";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

interface BlogListProps {
  posts: BlogPost[];
  categories: BlogCategory[];
  lang?: "vi" | "en";
}

export function BlogList({ posts, categories, lang = "vi" }: BlogListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Infinite scroll state
  const [visibleCount, setVisibleCount] = useState(9);
  const loadMore = () => setVisibleCount(prev => prev + 9);
  const loadMoreRef = useInfiniteScroll(loadMore);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(9);
  }, [searchQuery, selectedCategory]);

  // Filter posts based on category and search query
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
      const matchesSearch = 
        post.title[lang].toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt[lang].toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesCategory && matchesSearch;
    });
  }, [posts, selectedCategory, searchQuery, lang]);

  return (
    <div className="space-y-10">
      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-6 justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
          <button
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
              selectedCategory === "all"
                ? "bg-ivy-primary text-white shadow-md"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            )}
          >
            {lang === 'vi' ? 'Tất cả' : 'All'}
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                selectedCategory === category.id
                  ? "text-white shadow-md"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              )}
              style={selectedCategory === category.id ? { backgroundColor: category.color } : {}}
            >
              {category.name[lang]}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder={lang === 'vi' ? 'Tìm kiếm bài viết...' : 'Search articles...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-ivy-primary/20 focus:border-ivy-primary transition-all text-sm"
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Posts Grid */}
      {filteredPosts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.slice(0, visibleCount).map((post) => {
              const category = categories.find(c => c.id === post.category);
              return (
                <BlogCard 
                  key={post.id} 
                  post={post} 
                  category={category}
                  lang={lang}
                />
              );
            })}
          </div>

          {/* Infinite Scroll Sentinel */}
          {visibleCount < filteredPosts.length && (
            <div ref={loadMoreRef} className="py-8 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ivy-primary"></div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-500 font-medium">
            {lang === 'vi' 
              ? 'Không tìm thấy bài viết nào phù hợp.' 
              : 'No articles found matching your criteria.'}
          </p>
          <button 
            onClick={() => { setSelectedCategory("all"); setSearchQuery(""); }}
            className="mt-4 text-ivy-primary hover:underline text-sm font-semibold"
          >
            {lang === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
          </button>
        </div>
      )}
    </div>
  );
}
