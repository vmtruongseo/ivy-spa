"use client";

import { BlogPost, BlogCategory } from "@/types/blog";
import { BlogCard } from "./BlogCard";

interface RelatedPostsProps {
  currentPostId: string;
  categoryId: string;
  posts: BlogPost[];
  categories: BlogCategory[];
  lang?: "vi" | "en";
}

export function RelatedPosts({ currentPostId, categoryId, posts, categories, lang = "vi" }: RelatedPostsProps) {
  // Find posts in the same category, excluding current post
  const relatedPosts = posts
    .filter(post => post.category === categoryId && post.id !== currentPostId)
    .slice(0, 3); // Limit to 3 posts

  if (relatedPosts.length === 0) return null;

  return (
    <section className="py-16 border-t border-gray-100">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold font-playfair text-gray-900">
          {lang === 'vi' ? 'Bài viết liên quan' : 'Related Articles'}
        </h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {relatedPosts.map(post => {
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
    </section>
  );
}
