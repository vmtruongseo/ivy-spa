import { Metadata } from "next";
import { BLOG_POSTS, BLOG_CATEGORIES } from "@/data/blog";
import { BlogList } from "@/components/blog/BlogList";
import { Container } from "@/components/ui/container";
import { getPayloadClient } from "@/lib/payload";
import { BlogPost, BlogCategory } from "@/types/blog";
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: "Blog & Tin Tức | IVY Beauty & Spa",
  description: "Cập nhật những xu hướng làm đẹp mới nhất, kiến thức chăm sóc da và tin tức từ IVY Beauty & Spa.",
};

export default async function BlogPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Blog Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'blog',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching blog page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  let posts: BlogPost[] = BLOG_POSTS;
  let categories: BlogCategory[] = BLOG_CATEGORIES;

  try {
    // Fetch Posts
    const { docs: postDocs } = await payload.find({
      collection: 'posts',
      depth: 2,
      limit: 100,
      locale: 'all',
    });

    // Fetch Categories
    const { docs: categoryDocs } = await payload.find({
      collection: 'categories',
      depth: 1,
      limit: 100,
      locale: 'all',
    });

    if (postDocs.length > 0) {
      posts = postDocs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        excerpt: doc.excerpt || { vi: '', en: '' },
        featuredImage: doc.image?.url || doc.imageUrl || '',
        category: Array.isArray(doc.category) ? doc.category[0]?.id : doc.category?.id || 'uncategorized',
        author: {
          staffId: doc.author?.id || 'admin',
          name: doc.author?.name || 'IVY Team',
          role: 'Editor',
        },
        publishedDate: doc.publishedDate || new Date().toISOString(),
        readTime: 5, // Default read time
        tags: doc.tags?.map((t: any) => t.tag) || [],
        featured: false,
        content: { vi: '', en: '' }, // Content not needed for list view
        seo: {
          metaTitle: doc.title,
          metaDescription: doc.excerpt,
          keywords: [],
        },
        relatedPosts: [],
      }));
    }

    if (categoryDocs.length > 0) {
      categories = categoryDocs.map((doc: any) => ({
        id: doc.id,
        name: doc.name,
        icon: doc.icon || 'book',
        color: doc.color || '#0ABAB5',
      }));
    }

  } catch (error) {
    console.error('Error fetching blog data:', error);
  }

  // Sort posts by date (newest first)
  const sortedPosts = [...posts].sort((a, b) => 
    new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
  );

  return (
    <main className="min-h-screen bg-[#FFFAFB] pb-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 pt-32 pb-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Blog & Kiến Thức
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              Khám phá những bí quyết làm đẹp, xu hướng thẩm mỹ mới nhất và câu chuyện từ các chuyên gia của IVY Beauty & Spa.
            </p>
          </div>
        </Container>
        
        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-30">
          <div className="absolute top-10 left-10 w-64 h-64 bg-ivy-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-ivy-gold/10 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Main Content */}
      <Container>
        <BlogList 
          posts={sortedPosts} 
          categories={categories} 
          lang="vi"
        />
      </Container>
    </main>
  );
}
