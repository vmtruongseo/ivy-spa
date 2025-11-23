import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BLOG_CATEGORIES, BLOG_POSTS } from '@/data/blog';
import { Container } from '@/components/ui/container';
import { BlogCard } from '@/components/blog/BlogCard';

interface BlogCategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return BLOG_CATEGORIES.map((category) => ({
    slug: category.id,
  }));
}

export async function generateMetadata({ params }: BlogCategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = BLOG_CATEGORIES.find((c) => c.id === slug);

  if (!category) {
    return {
      title: 'Category Not Found',
    };
  }

  return {
    title: `${category.name.vi} | Blog IVY Beauty & Spa`,
    description: `Các bài viết về ${category.name.vi} tại IVY Beauty & Spa`,
  };
}

export default async function BlogCategoryPage({ params }: BlogCategoryPageProps) {
  const { slug } = await params;
  const category = BLOG_CATEGORIES.find((c) => c.id === slug);

  if (!category) {
    notFound();
  }

  const categoryPosts = BLOG_POSTS.filter((post) => post.category === category.id);
  
  // Sort by date descending
  const sortedPosts = [...categoryPosts].sort((a, b) => 
    new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
  );

  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-32">
      <Container>
        <div className="text-center mb-12">
          <span 
            className="inline-block px-4 py-1 rounded-full text-sm font-medium mb-4"
            style={{ 
              backgroundColor: `${category.color}15`, 
              color: category.color 
            }}
          >
            Danh Mục
          </span>
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-gray-900 mb-4">
            {category.name.vi}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Khám phá các bài viết chuyên sâu về {category.name.vi.toLowerCase()} từ đội ngũ chuyên gia của chúng tôi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sortedPosts.length > 0 ? (
            sortedPosts.map((post) => (
              <BlogCard key={post.id} post={post} category={category} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500">Hiện chưa có bài viết nào trong danh mục này.</p>
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}
