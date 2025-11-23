import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PreFooterCTA } from "@/components/layout/PreFooterCTA";
import { MainLayout } from "@/components/layout/MainLayout";
import { QuickContactDock } from '@/components/layout/QuickContactDock';
import { ClientOverlays } from '@/components/layout/ClientOverlays';
import { Providers } from "@/components/providers";

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <Header />
      <MainLayout>
        {children}
      </MainLayout>
      <PreFooterCTA />
      <Footer />
      <ClientOverlays />
      <QuickContactDock />
    </Providers>
  );
}
