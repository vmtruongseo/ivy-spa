import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getPayloadClient } from '@/lib/payload';
import { Package } from '@/src/types/package-shim';
import { formatCurrency } from '@/lib/utils';
import { CheckCircle, Clock, Sparkles, ShoppingBag, Star, ShieldCheck } from 'lucide-react';
import { PackageAddToCartButton } from '@/components/packages/PackageAddToCartButton';
import { PackageItemQuickView } from '@/components/packages/PackageItemQuickView';

interface Props {
  params: Promise<{ slug: string }>;
}

const getImageUrl = (media: any) => {
  if (!media) return null;
  if (typeof media === 'string') return media;
  return media.url;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const payload = await getPayloadClient();
  
  const { docs } = await payload.find({
    collection: 'packages' as any,
    where: {
        or: [
            { id: { equals: slug } },
        ]
    },
    limit: 1,
  });

  if (docs.length === 0) {
    return {
      title: 'Package Not Found',
    };
  }

  const pkg = docs[0] as unknown as Package;

  return {
    title: `${typeof pkg.name === 'string' ? pkg.name : pkg.name?.vi} | IVY Beauty & Spa`,
    description: typeof pkg.description === 'string' ? pkg.description : pkg.description?.vi,
  };
}

export default async function PackageDetailPage({ params }: Props) {
  const { slug } = await params;
  const payload = await getPayloadClient();
  
  const { docs } = await payload.find({
    collection: 'packages' as any,
    where: {
        or: [
            { id: { equals: slug } },
        ]
    },
    limit: 1,
  });

  if (docs.length === 0) {
    notFound();
  }

  const pkg = docs[0] as unknown as Package;
  const savings = pkg.originalPrice && pkg.price 
    ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100) 
    : 0;

  // --- Data Aggregation Logic ---
  
  // 1. Main Image: Use package image -> first item image -> placeholder
  const firstItem = pkg.items?.[0]?.item?.value || pkg.items?.[0]?.item;
  const mainImage = getImageUrl(pkg.image) || getImageUrl(firstItem?.image) || getImageUrl(firstItem?.images?.[0]?.image);

  // 2. Gallery: Collect all unique images from items
  const galleryImages = pkg.items?.reduce((acc: string[], curr: any) => {
      const item = curr.item?.value || curr.item;
      const img = getImageUrl(item?.image) || getImageUrl(item?.images?.[0]?.image);
      if (img && !acc.includes(img) && img !== mainImage) {
          acc.push(img);
      }
      return acc;
  }, []) || [];

  // 3. Highlights & Benefits
  const allHighlights = pkg.items?.flatMap((i: any) => {
      const item = i.item?.value || i.item;
      return item?.highlights || [];
  }).filter(Boolean) || [];

  const allBenefits = pkg.items?.flatMap((i: any) => {
      const item = i.item?.value || i.item;
      return item?.benefits || [];
  }).filter(Boolean) || [];

  // 4. Prepare included items for cart
  const includedItemsForCart = pkg.items?.map((item: any) => {
      const relationType = item.item?.relationTo;
      const value = item.item?.value || item.item;
      const itemName = typeof value === 'object' 
          ? (value.name?.vi || value.name) 
          : (relationType === 'products' ? 'Product' : 'Service');
      
      return {
          name: itemName,
          quantity: item.quantity,
          type: relationType === 'products' ? 'product' as const : 'service' as const
      };
  }) || [];

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#0ABAB5]/5 to-[#0ABAB5]/10 py-12 border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Image Area */}
                <div className="w-full md:w-2/5 space-y-4">
                    <div className="aspect-square bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 relative group">
                        {mainImage ? (
                            <Image 
                                src={mainImage} 
                                alt="Package Main Image" 
                                fill 
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-ivy-primary/20">
                                <Sparkles className="w-24 h-24 opacity-50" />
                            </div>
                        )}
                    </div>
                    
                    {/* Mini Gallery */}
                    {galleryImages.length > 0 && (
                        <div className="grid grid-cols-4 gap-2">
                            {galleryImages.slice(0, 4).map((img, idx) => (
                                <div key={idx} className="aspect-square rounded-lg overflow-hidden border border-gray-100 relative cursor-pointer hover:opacity-80 transition-opacity">
                                    <Image src={img} alt={`Gallery ${idx}`} fill className="object-cover" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="flex-1">
                    {savings > 0 && (
                        <span className="inline-block bg-[#BF9850] text-white text-sm font-bold px-3 py-1 rounded-full mb-4 shadow-sm">
                            SAVE {savings}%
                        </span>
                    )}
                    <h1 className="font-playfair text-4xl font-bold text-gray-900 mb-4">
                        {typeof pkg.name === 'string' ? pkg.name : pkg.name?.vi}
                    </h1>
                    <p className="text-gray-600 mb-6 text-lg">
                        {typeof pkg.description === 'string' ? pkg.description : pkg.description?.vi}
                    </p>
                    
                    <div className="flex items-center gap-6 mb-8">
                        <div className="flex items-center gap-2 text-gray-700 font-medium">
                            <Clock className="w-5 h-5 text-ivy-primary" />
                            <span>{pkg.validityDays} Days Validity</span>
                        </div>
                        {pkg.isOutcomeBased && (
                            <div className="flex items-center gap-2 text-[#BF9850]">
                                <ShieldCheck className="w-5 h-5" />
                                <span className="font-bold">Outcome Based Guarantee</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-end gap-4 mb-8">
                        <div className="text-4xl font-bold text-ivy-primary font-montserrat">
                            {formatCurrency(pkg.price)}
                        </div>
                        {pkg.originalPrice && (
                            <div className="text-xl text-gray-400 line-through mb-1 font-medium">
                                {formatCurrency(pkg.originalPrice)}
                            </div>
                        )}
                    </div>

                    <PackageAddToCartButton 
                        pkg={{
                            id: pkg.id,
                            name: typeof pkg.name === 'string' ? pkg.name : pkg.name?.vi,
                            price: pkg.price,
                            image: mainImage,
                            includedItems: includedItemsForCart
                        }}
                    />

                    {/* Quick Highlights */}
                    {allHighlights.length > 0 && (
                        <div className="mt-8 pt-8 border-t border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <Star className="w-4 h-4 text-[#BF9850]" />
                                Package Highlights
                            </h3>
                            <div className="grid grid-cols-1 gap-2">
                                {allHighlights.slice(0, 4).map((h: any, idx: number) => (
                                    <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                                        <div className="w-1.5 h-1.5 rounded-full bg-ivy-primary" />
                                        <span>{h.text || h.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Column: Included Items & Benefits */}
            <div className="md:col-span-2 space-y-8">
                
                {/* Included Items */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h2 className="font-playfair text-2xl font-bold mb-6 text-gray-900">What's Included</h2>
                    <ul className="space-y-4">
                        {pkg.items?.map((item: any, index: number) => {
                            // Handle polymorphic relationship (relationTo + value)
                            const relationType = item.item?.relationTo;
                            const value = item.item?.value || item.item; // Fallback if not polymorphic structure
                            
                            const itemName = typeof value === 'object' 
                                ? (value.name?.vi || value.name) 
                                : (relationType === 'products' ? 'Product' : 'Service');
                            
                            const itemDescription = typeof value === 'object'
                                ? (value.description?.vi || value.description || (relationType === 'products' ? 'Premium Product' : 'Premium Service'))
                                : (relationType === 'products' ? 'Premium Product' : 'Premium Service');

                            return (
                            <li key={index} className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-ivy-primary/30 transition-colors group">
                                <div className="bg-white p-2 rounded-full shadow-sm text-ivy-primary border border-gray-100 shrink-0">
                                    <CheckCircle className="w-6 h-6" />
                                </div>
                                <div className="flex-grow min-w-0">
                                    <div className="font-bold text-lg text-gray-900 truncate">
                                        {item.quantity}x {itemName}
                                    </div>
                                    <div className="text-gray-500 text-sm line-clamp-2">
                                        {typeof itemDescription === 'string' ? itemDescription : 'Premium Item'}
                                    </div>
                                </div>
                                <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <PackageItemQuickView 
                                        item={value} 
                                        type={relationType === 'products' ? 'product' : 'service'} 
                                    />
                                </div>
                            </li>
                            );
                        })}
                    </ul>
                </div>

                {/* Benefits Section (if available) */}
                {allBenefits.length > 0 && (
                    <div className="bg-gradient-to-br from-[#0ABAB5]/5 to-white rounded-2xl p-8 shadow-sm border border-gray-100">
                        <h2 className="font-playfair text-2xl font-bold mb-6 text-gray-900">Key Benefits</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {allBenefits.map((benefit: any, idx: number) => (
                                <div key={idx} className="flex gap-3">
                                    <div className="mt-1 text-[#BF9850]">
                                        <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900">{benefit.title}</h4>
                                        <p className="text-sm text-gray-600">{benefit.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Policy */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h2 className="font-playfair text-2xl font-bold mb-6 text-gray-900">Terms & Policy</h2>
                    <div className="prose max-w-none text-gray-600">
                        <p>Standard package terms apply. Valid for {pkg.validityDays} days from date of purchase. Non-refundable and non-transferable unless specified otherwise.</p>
                    </div>
                </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
                    <h3 className="font-bold text-lg mb-4 text-gray-900">Why Buy Packages?</h3>
                    <ul className="space-y-3">
                        <li className="flex gap-3 text-sm text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            <span>Save up to 30% compared to single sessions</span>
                        </li>
                        <li className="flex gap-3 text-sm text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            <span>Priority booking for package holders</span>
                        </li>
                        <li className="flex gap-3 text-sm text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            <span>Shareable with family members (Select packages)</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
