import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_POSTS, BLOG_CATEGORIES } from "@/data/blog";
import { Container } from "@/components/ui/container";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { Calendar, Clock, User, ChevronLeft, Facebook, Twitter, Linkedin } from "lucide-react";
import { getPayloadClient } from "@/lib/payload";
import { BlogPost } from "@/types/blog";
import { getBlogImage, DEFAULT_IMAGES } from "@/lib/image-fallback";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Helper to map Payload doc to BlogPost
const mapPayloadToBlogPost = (doc: any): BlogPost => {
  const title = typeof doc.title === 'string' ? { vi: doc.title, en: doc.title } : (doc.title || { vi: '', en: '' });
  const excerpt = typeof doc.excerpt === 'string' ? { vi: doc.excerpt, en: doc.excerpt } : (doc.excerpt || { vi: '', en: '' });
  
  // Handle content - if it's Lexical (object), we might need to serialize it or pass it as is
  const content = doc.content || { vi: '', en: '' };

  return {
    id: doc.id,
    slug: doc.slug,
    title,
    excerpt,
    featuredImage: doc.imageUrl || (doc.image?.url ? doc.image.url : '/images/blog/placeholder.jpg'),
    category: typeof doc.category === 'object' ? doc.category?.id : doc.category,
    author: {
      staffId: typeof doc.author === 'object' ? doc.author?.id : 'admin',
      name: typeof doc.author === 'object' ? (doc.author?.name || doc.author?.email) : 'Admin',
      role: 'Editor'
    },
    publishedDate: doc.publishedDate || new Date().toISOString(),
    readTime: doc.readTime || 5,
    tags: doc.tags?.map((t: any) => typeof t === 'object' ? t.name : t) || [],
    featured: doc.featured || false,
    content,
    seo: {
      metaTitle: { vi: doc.meta?.title || title.vi, en: '' },
      metaDescription: { vi: doc.meta?.description || excerpt.vi, en: '' },
      keywords: []
    },
    relatedPosts: []
  };
};

// Generate static params for all posts
export async function generateStaticParams() {
  const posts = BLOG_POSTS;
  
  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'blogs',
      limit: 100,
      select: { slug: true },
    });
    if (docs.length > 0) {
      return docs.map((post) => ({
        slug: post.slug,
      }));
    }
  } catch (e) {
    console.error("Failed to fetch slugs from Payload", e);
  }

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

// Generate metadata for the page
export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  let post: BlogPost | null = null;

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'blogs',
      where: {
        slug: {
          equals: slug,
        },
      },
      limit: 1,
    });
    if (docs.length > 0) {
      post = mapPayloadToBlogPost(docs[0]);
    }
  } catch (e) {
    console.error("Error fetching post metadata", e);
  }

  if (!post) {
    post = BLOG_POSTS.find((p) => p.slug === slug) || null;
  }

  if (!post) {
    return {
      title: "Bài viết không tồn tại",
    };
  }

  return {
    title: `${post.title.vi} | IVY Beauty & Spa`,
    description: post.excerpt.vi,
    openGraph: {
      title: post.title.vi,
      description: post.excerpt.vi,
      images: [post.featuredImage],
      type: "article",
      publishedTime: post.publishedDate,
      authors: [post.author.name],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  let post: BlogPost | null = null;

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'blogs',
      where: {
        slug: {
          equals: slug,
        },
      },
      limit: 1,
    });
    if (docs.length > 0) {
      post = mapPayloadToBlogPost(docs[0]);
    }
  } catch (e) {
    console.error("Error fetching post", e);
  }

  if (!post) {
    post = BLOG_POSTS.find((p) => p.slug === slug) || null;
  }

  if (!post) {
    notFound();
  }

  const category = BLOG_CATEGORIES.find((c) => c.id === post?.category);
  const lang = "vi"; // Default language
  const imageSrc = getBlogImage(post);

  // Handle content rendering
  const contentHtml = typeof post.content[lang] === 'string' 
    ? post.content[lang] 
    : (typeof post.content === 'string' ? post.content : '');

  const isLexical = typeof post.content[lang] === 'object' || typeof post.content === 'object';

  return (
    <main className="min-h-screen bg-[#FFFAFB] pt-24 pb-20">
      <article>
        {/* Header / Hero */}
        <div className="bg-white border-b border-gray-100 pb-12 pt-8">
          <Container>
            <div className="max-w-4xl mx-auto">
              {/* Breadcrumb / Back Link */}
              <Link 
                href="/blog" 
                className="inline-flex items-center text-sm text-gray-500 hover:text-ivy-primary transition-colors mb-8 group"
              >
                <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                Quay lại Blog
              </Link>

              {/* Category Badge */}
              {category && (
                <span 
                  className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase rounded-full shadow-sm mb-6"
                  style={{ backgroundColor: category.color }}
                >
                  {category.name[lang]}
                </span>
              )}

              {/* Title */}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-playfair text-gray-900 leading-tight mb-6">
                {post.title[lang]}
              </h1>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 font-medium border-b border-gray-100 pb-8 mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="text-gray-900">{post.author.name}</span>
                  <span className="text-gray-300 mx-1">•</span>
                  <span className="text-gray-500">{post.author.role}</span>
                </div>
                
                <div className="flex items-center gap-6 ml-auto md:ml-0">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <time dateTime={post.publishedDate}>
                      {new Date(post.publishedDate).toLocaleDateString('vi-VN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </time>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{post.readTime} phút đọc</span>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </div>

        {/* Featured Image */}
        <Container>
          <div className="max-w-5xl mx-auto -mt-8 mb-12 relative z-10">
            <div className="relative aspect-[21/9] rounded-2xl overflow-hidden shadow-xl">
              <ImageWithFallback
                src={imageSrc}
                fallbackSrc={DEFAULT_IMAGES.blog}
                alt={post.title[lang]}
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>
        </Container>

        {/* Content Body */}
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
            {/* Main Content */}
            <div className="lg:col-span-8 lg:col-start-3">
              {contentHtml ? (
                <div 
                  className="prose prose-lg prose-headings:font-playfair prose-headings:text-gray-900 prose-p:text-gray-600 prose-p:font-futura prose-a:text-ivy-primary prose-img:rounded-xl max-w-none"
                  dangerouslySetInnerHTML={{ __html: contentHtml }}
                />
              ) : (
                <div className="prose prose-lg max-w-none">
                  {isLexical ? (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
                      <p>Content is in Rich Text format (Lexical) and needs a renderer.</p>
                    </div>
                  ) : (
                    <p>Nội dung đang được cập nhật.</p>
                  )}
                </div>
              )}

              {/* Tags (Placeholder) */}
              <div className="mt-12 pt-8 border-t border-gray-100">
                <div className="flex flex-wrap gap-2">
                  {post.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Share Buttons */}
              <div className="mt-8 flex items-center gap-4">
                <span className="text-sm font-bold text-gray-900">Chia sẻ bài viết:</span>
                <div className="flex gap-2">
                  <button className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                    <Facebook className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 rounded-full bg-[#1DA1F2] text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                    <Twitter className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 rounded-full bg-[#0A66C2] text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                    <Linkedin className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </article>

      {/* Related Posts */}
      <Container>
        <div className="max-w-6xl mx-auto mt-12">
          <RelatedPosts 
            currentPostId={post.id}
            categoryId={post.category}
            posts={BLOG_POSTS}
            categories={BLOG_CATEGORIES}
            lang={lang}
          />
        </div>
      </Container>
    </main>
  );
}
