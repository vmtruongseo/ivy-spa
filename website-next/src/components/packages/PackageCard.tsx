
import React from 'react';
import Image from 'next/image';
import { Package } from '@/src/types/package-shim';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/components/features/language/LanguageContext';

type PackageCardProps = {
    pkg: any;
};

export const PackageCard: React.FC<PackageCardProps> = ({ pkg }) => {
    const { language } = useLanguage();

    const name = typeof pkg.name === 'string' ? pkg.name : (pkg.name?.[language] || pkg.name?.en || 'Package');
    const description = typeof pkg.description === 'string' ? pkg.description : (pkg.description?.[language] || pkg.description?.en || '');
    const price = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(pkg.price);

    const imageUrl = pkg.image && typeof pkg.image === 'object' && pkg.image.url ? pkg.image.url : (typeof pkg.image === 'string' ? pkg.image : '/images/placeholder-package.jpg');

    return (
        <div className="h-full flex flex-col bg-white dark:bg-[#262929] rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-shadow duration-300">
            <div className="relative h-48 w-full">
                <Image
                    src={imageUrl}
                    alt={name}
                    fill
                    className="object-cover"
                />
            </div>

            <div className="p-6 flex flex-col flex-1">
                <h3 className="font-playfair text-xl font-bold text-spa-ink dark:text-[#e8e6e3] mb-2">{name}</h3>
                <p className="font-montserrat text-lg font-semibold text-[#0ABAB5] mb-4">{price}</p>

                <div className="font-futura text-sm text-gray-600 dark:text-gray-400 mb-6 flex-1 line-clamp-3">
                    {typeof description === 'string' ? description : <div dangerouslySetInnerHTML={{ __html: description }} />}
                </div>

                {pkg.items && pkg.items.length > 0 && (
                    <div className="space-y-2 mb-6">
                        {pkg.items.slice(0, 3).map((item: any, idx: number) => {
                            const itemName = item.item && typeof item.item === 'object' && item.item.name ? (typeof item.item.name === 'string' ? item.item.name : (item.item.name[language] || item.item.name.en)) : 'Item';
                            return (
                                <div key={idx} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                                    <CheckCircle size={16} className="text-[#0ABAB5]" />
                                    <span>{item.quantity}x {itemName}</span>
                                </div>
                            );
                        })}
                    </div>
                )}

                <Button className="w-full bg-[#0ABAB5] hover:bg-[#099f9a] text-white">
                    {language === 'vi' ? 'Xem Chi Tiết' : 'View Details'}
                </Button>
            </div>
        </div>
    );
};
