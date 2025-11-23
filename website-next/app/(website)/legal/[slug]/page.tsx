import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { LEGAL_DOCUMENTS } from "@/data/legal";
import { Container } from "@/components/ui/container";
import { 
  Files, ClipboardList, Cookie, Share2, ShieldCheck, Scale, Clock, HelpCircle,
  Calendar, XCircle, CreditCard, Sparkles, BadgeCheck, ChevronRight, ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LegalPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Icon mapping
const iconMap: Record<string, any> = {
  collections: Files,
  assignment: ClipboardList,
  cookie: Cookie,
  share: Share2,
  security: ShieldCheck,
  gavel: Scale,
  schedule: Clock,
  contact_support: HelpCircle,
  event: Calendar,
  cancel: XCircle,
  payment: CreditCard,
  spa: Sparkles,
  verified: BadgeCheck,
};

export async function generateStaticParams() {
  return LEGAL_DOCUMENTS.map((doc) => ({
    slug: doc.slug,
  }));
}

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCUMENTS.find((d) => d.slug === slug);

  if (!doc) {
    return {
      title: "Trang không tồn tại",
    };
  }

  return {
    title: `${doc.title} | IVY Beauty & Spa`,
    description: doc.description,
  };
}

export default async function LegalPage({ params }: LegalPageProps) {
  const { slug } = await params;
  const doc = LEGAL_DOCUMENTS.find((d) => d.slug === slug);

  if (!doc) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#FFFAFB] pb-20">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 py-4">
        <Container>
          <nav className="flex items-center text-sm text-gray-500 font-futura">
            <Link href="/" className="hover:text-ivy-primary transition-colors">Trang chủ</Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-ivy-primary font-medium">{doc.title}</span>
          </nav>
        </Container>
      </div>

      {/* Header */}
      <section className="py-12 md:py-20 text-center">
        <Container>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-playfair text-gray-900 mb-6">
            {doc.title}
          </h1>
          <p className="text-lg text-gray-600 font-futura max-w-3xl mx-auto mb-6">
            {doc.description}
          </p>
          <div className="inline-flex items-center gap-2 text-sm text-gray-500 font-montserrat bg-gray-100 px-4 py-2 rounded-full">
            <Clock className="w-4 h-4" />
            <span>Cập nhật lần cuối: {doc.lastUpdated}</span>
          </div>
        </Container>
      </section>

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
          {/* Sidebar / Table of Contents */}
          <aside className="lg:col-span-4 order-2 lg:order-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="font-playfair font-bold text-xl text-gray-900 mb-6 pb-4 border-b border-gray-100">
                Mục Lục
              </h2>
              <nav className="space-y-1">
                {doc.sections.map((section) => (
                  <a 
                    key={section.id}
                    href={`#${section.id}`}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-ivy-primary/5 text-gray-600 hover:text-ivy-primary transition-all group"
                  >
                    <ArrowRight className="w-4 h-4 mt-1 text-gray-400 group-hover:text-ivy-primary transition-colors" />
                    <span className="text-sm font-medium font-futura">{section.title}</span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="lg:col-span-8 order-1 lg:order-2 space-y-8">
            {doc.sections.map((section) => {
              const Icon = section.icon ? iconMap[section.icon] : Files;
              
              return (
                <section 
                  key={section.id} 
                  id={section.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 scroll-mt-24"
                >
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                    <div className="w-12 h-12 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary flex-shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold font-playfair text-gray-900">
                      {section.title}
                    </h2>
                  </div>
                  
                  <div 
                    className="prose prose-gray max-w-none font-futura prose-headings:font-montserrat prose-a:text-ivy-primary prose-strong:text-gray-900"
                    dangerouslySetInnerHTML={{ __html: section.content }}
                  />
                </section>
              );
            })}
          </div>
        </div>
      </Container>
    </main>
  );
}
