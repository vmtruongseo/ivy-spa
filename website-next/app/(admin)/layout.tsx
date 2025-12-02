import React from 'react';
import { Playfair, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "@/app/globals.css";
import { Providers } from '@/components/providers';
import { Toaster } from "@/components/ui/sonner";
import { getFinanceSettings } from '@/src/modules/core/api/getFinanceSettings';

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

export const metadata = {
  title: 'Admin Dashboard | IVY Spa',
  description: 'Management Dashboard for IVY Spa',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const financeSettings = await getFinanceSettings();

  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable} ${futura.variable}`}>
      <body className="font-futura antialiased bg-gray-50 text-gray-900">
        <Providers financeSettings={financeSettings}>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
