import React from 'react';
import { Metadata } from 'next';
import { Playfair, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "@/app/globals.css";
import { Toaster } from "@/components/ui/sonner";
import { KioskExitButton } from "@/components/kiosk/KioskExitButton";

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
  title: 'IVY Spa - Guest Kiosk',
  description: 'Self-service kiosk for check-in and consent forms',
};

export default function KioskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable} ${futura.variable}`}>
      <body className="bg-ivy-cream min-h-screen font-futura text-ivy-ink overflow-hidden selection:bg-ivy-primary selection:text-white">
        <main className="h-screen w-full flex flex-col relative">
            {/* Kiosk Header - Minimal */}
            <header className="h-20 flex items-center justify-center border-b border-ivy-gold/20 bg-white/80 backdrop-blur-sm z-10">
                <h1 className="font-playfair text-2xl font-bold tracking-widest text-ivy-primary">IVY BEAUTY & SPA</h1>
            </header>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto p-8 md:p-12 flex flex-col items-center justify-center">
                {children}
            </div>

            {/* Kiosk Footer - Branding */}
            <footer className="h-16 flex items-center justify-center text-xs text-gray-400 uppercase tracking-widest">
                Timeless Elegance
            </footer>
            <KioskExitButton />
        </main>
        <Toaster />
      </body>
    </html>
  );
}
