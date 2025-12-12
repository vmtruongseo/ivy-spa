import React from 'react';
import BlogPreview from '@/components/home/BlogPreview';
import { BlogPost } from '@/types/blog';
import { Media } from '@/payload-types';

type BlogPreviewBlockProps = {
  title: string;
  subtitle?: string;
  posts: {
    relationTo: 'blog-posts';
    value: any;
  }[];
};

export const BlogPreviewBlock: React.FC<BlogPreviewBlockProps> = (props) => {
  const { posts } = props;

  if (!posts || !Array.isArray(posts)) {
    return null;
  }

  const mappedPosts: BlogPost[] = posts.map((item) => {
    const post = item.value;
    if (typeof post !== 'object') return null;

    return {
      id: post.id,
      title: {
        vi: post.title,
        en: post.title, // Assuming title is not localized in Payload yet or we use same for both
      },
      excerpt: {
        vi: post.excerpt || '',
        en: post.excerpt || '',
      },
      featuredImage: typeof post.featuredImage === 'object' ? post.featuredImage?.url : post.featuredImage,
      publishedDate: post.publishedDate,
      author: {
        staffId: typeof post.author === 'object' ? post.author?.id : 'admin',
        name: typeof post.author === 'object' ? post.author?.name : 'Admin',
        role: 'Editor',
      },
      category: typeof post.category === 'object' ? post.category?.title : 'General',
      slug: post.slug,
      readTime: 5, // Default or calculate
      tags: [],
      featured: false,
      content: { vi: '', en: '' }, // Not needed for preview
      seo: {
        metaTitle: { vi: '', en: '' },
        metaDescription: { vi: '', en: '' },
        keywords: []
      },
      relatedPosts: []
    };
  }).filter(Boolean) as BlogPost[];

  return <BlogPreview posts={mappedPosts} />;
};
