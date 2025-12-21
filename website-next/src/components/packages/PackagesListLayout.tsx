
import React from 'react';
import { Container } from '@/components/ui/container';
import { Package } from '@/src/types/package-shim';
import { PackageCard } from './PackageCard';
import { cn } from '@/lib/utils';

type PackagesListLayoutProps = {
    heading?: string;
    subheading?: string;
    packages: any[];
};

export const PackagesListLayout: React.FC<PackagesListLayoutProps> = ({
    heading,
    subheading,
    packages,
}) => {
    return (
        <section className="py-20 bg-gray-50 dark:bg-[#1a1d1d]">
            <Container>
                {(heading || subheading) && (
                    <div className="text-center mb-12">
                        {subheading && (
                            <span className="block font-montserrat text-sm font-semibold text-[#0ABAB5] uppercase tracking-widest mb-2">
                                {subheading}
                            </span>
                        )}
                        {heading && (
                            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink dark:text-[#e8e6e3]">
                                {heading}
                            </h2>
                        )}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {packages.map((pkg) => (
                        <div key={pkg.id} className="h-full">
                            <PackageCard pkg={pkg as any} />
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
};
