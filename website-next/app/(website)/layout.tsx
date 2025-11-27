import type { Metadata } from "next";
import { Playfair, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "../globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PreFooterCTA } from "@/components/layout/PreFooterCTA";
import { MainLayout } from "@/components/layout/MainLayout";
import { QuickContactDock } from '@/components/layout/QuickContactDock';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { ClientOverlays } from '@/components/layout/ClientOverlays';
import { Providers } from "@/components/providers";
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { getNavigation } from '@/src/modules/core/api/getNavigation';
import { getLocations } from '@/src/modules/core/api/getLocations';

const playfair = Playfair({
  subsets: ["latin", "vietnamese"],
  variable: "--font-playfair",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  variable: "--font-montserrat",
  display: "swap",
});

const futura = localFont({
  src: [
    { path: "../fonts/SFUFuturaLight.ttf", weight: "300", style: "normal" },
    { path: "../fonts/SFUFuturaLightOblique.ttf", weight: "300", style: "italic" },
    { path: "../fonts/SFUFuturaLight.ttf", weight: "400", style: "normal" },
    { path: "../fonts/SFUFuturaLightOblique.ttf", weight: "400", style: "italic" },
    { path: "../fonts/SFUFuturaRegular.ttf", weight: "500", style: "normal" },
    { path: "../fonts/SFUFuturaObliqueTTF.ttf", weight: "500", style: "italic" },
    { path: "../fonts/SFUFuturaHeavy.ttf", weight: "600", style: "normal" },
    { path: "../fonts/SFUFuturaHeavyOblique.ttf", weight: "600", style: "italic" },
    { path: "../fonts/SFUFuturaBold.ttf", weight: "700", style: "normal" },
    { path: "../fonts/SFUFuturaBoldOblique.ttf", weight: "700", style: "italic" },
    { path: "../fonts/SFUFuturaExtraBold.ttf", weight: "800", style: "normal" },
    { path: "../fonts/SFUFuturaExtraBoldOblique.ttf", weight: "800", style: "italic" },
  ],
  variable: "--font-futura",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | IVY Beauty & Spa",
    default: "IVY Beauty & Spa - Luxury Medical Aesthetics",
  },
  description: "Trải nghiệm dịch vụ thẩm mỹ y khoa chuẩn 5 sao tại IVY Beauty & Spa. Chuyên điều trị nám, mụn và trẻ hóa da với công nghệ hiện đại.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://ivybeautyspa.com",
    siteName: "IVY Beauty & Spa",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "IVY Beauty & Spa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@ivybeautyspa",
    creator: "@ivybeautyspa",
  },
  icons: {
    icon: "/assets/images/ico.svg",
    shortcut: "/assets/images/ico.svg",
    apple: "/assets/images/ico.svg",
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0ABAB5',
};

export default async function WebsiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [headerNav, footer1, footer2, footer3, locations] = await Promise.all([
    getNavigation('header'),
    getNavigation('footer-1'),
    getNavigation('footer-2'),
    getNavigation('footer-3'),
    getLocations(),
  ]);

  return (
    <html lang="vi" suppressHydrationWarning>
      <body
        className={`${playfair.variable} ${montserrat.variable} ${futura.variable} antialiased font-sans bg-ivy-body-bg text-ivy-ink overflow-x-hidden pb-24 lg:pb-0`}
      >
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
        <ServiceWorkerRegister />
        <Providers>
          <Header menuData={headerNav} />
          <MainLayout>
            {children}
          </MainLayout>
          <PreFooterCTA />
          <Footer 
            menuData={{
              col1: footer1,
              col2: footer2,
              col3: footer3
            }} 
          />
          <ClientOverlays locations={locations} />
          <QuickContactDock />
          <MobileBottomNav />
          <InstallPrompt />
        </Providers>
      </body>
    </html>
  );
}
