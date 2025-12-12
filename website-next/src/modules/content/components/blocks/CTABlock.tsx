"use client";

import React from "react";
import { BadgeCheck, Sparkles, Award } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Media } from "@/payload-types";

type CTABlockProps = {
  heading: string;
  subheading?: string;
  buttonText: string;
  buttonLink: string;
  backgroundImage?: string | Media;
};

export const CTABlock: React.FC<CTABlockProps> = ({ heading, subheading, buttonText, buttonLink, backgroundImage }) => {
  const bgUrl = typeof backgroundImage === 'string' ? backgroundImage : backgroundImage?.url;

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-br from-[rgba(10,186,181,0.05)] to-[rgba(191,152,80,0.05)] dark:from-[rgba(16,200,194,0.05)] dark:to-[rgba(191,152,80,0.05)]">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(10,186,181,0.1) 0%, transparent 20%), radial-gradient(circle at 80% 80%, rgba(191,152,80,0.1) 0%, transparent 20%)" }}></div>
      
      {bgUrl && (
         <div className="absolute inset-0 opacity-10 pointer-events-none bg-cover bg-center" style={{ backgroundImage: `url(${bgUrl})` }}></div>
      )}

      <div className="container mx-auto px-6 max-w-[1200px] relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4 leading-tight">
            {heading}
          </h2>
          {subheading && (
            <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              {subheading}
            </p>
          )}
        </div>

        {/* Button */}
        <div className="text-center mt-8">
            <Link href={buttonLink} className="inline-block bg-ivy-primary text-white px-8 py-3 rounded-full font-montserrat font-bold hover:bg-ivy-primary-hover transition-colors">
                {buttonText}
            </Link>
        </div>
      </div>
    </section>
  );
};
