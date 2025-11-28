'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ShoppingBag, Star, Minus, Plus, Check, Truck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/types/product';
import { useCart } from '@/components/features/cart/CartContext';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/container';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getProductImage, DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { RichText } from '@/components/ui/RichText';

interface ProductDetailProps {
  product: Product;
}

export function ProductDetail({ product }: ProductDetailProps) {
  const { addItem } = useCart();
  const { language } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const mainImage = getProductImage(product);
  const [selectedImage, setSelectedImage] = useState(mainImage);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name[language],
      price: product.price,
      quantity: quantity,
      image: mainImage
    });
  };

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= product.stockQuantity) {
      setQuantity(newQuantity);
    }
  };

  return (
    <section className="py-12 md:py-20 bg-white">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left Column: Images */}
          <div className="space-y-6">
            <div className="relative aspect-square bg-gray-50 rounded-sm overflow-hidden border border-gray-100">
              <ImageWithFallback
                src={selectedImage}
                fallbackSrc={DEFAULT_IMAGES.product}
                alt={product.name[language]}
                fill
                className="object-cover"
                priority
              />
              {product.bestseller && (
                <div className="absolute top-4 left-4 bg-spa-gold text-white text-xs font-bold px-3 py-1.5 uppercase tracking-wider rounded-sm">
                  Best Seller
                </div>
              )}
            </div>
            
            {product.images && product.images.length > 0 && (
              <div className="grid grid-cols-4 gap-4">
                <button
                  onClick={() => setSelectedImage(mainImage)}
                  className={cn(
                    "relative aspect-square bg-gray-50 rounded-sm overflow-hidden border transition-all",
                    selectedImage === mainImage ? "border-spa-primary ring-1 ring-spa-primary" : "border-gray-100 hover:border-gray-300"
                  )}
                >
                  <ImageWithFallback
                    src={mainImage}
                    fallbackSrc={DEFAULT_IMAGES.product}
                    alt="Main view"
                    fill
                    className="object-cover"
                  />
                </button>
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={cn(
                      "relative aspect-square bg-gray-50 rounded-sm overflow-hidden border transition-all",
                      selectedImage === img ? "border-spa-primary ring-1 ring-spa-primary" : "border-gray-100 hover:border-gray-300"
                    )}
                  >
                    <ImageWithFallback
                      src={img}
                      fallbackSrc={DEFAULT_IMAGES.product}
                      alt={`View ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Details */}
          <div className="flex flex-col">
            <div className="mb-2 text-sm text-gray-500 font-montserrat uppercase tracking-wider">
              {product.brand}
            </div>
            
            <h1 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink mb-4">
              {product.name[language]}
            </h1>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                <div className="flex text-spa-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={cn(
                        "w-4 h-4", 
                        i < Math.floor(product.rating) ? "fill-current" : "text-gray-300"
                      )} 
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-500 ml-2">
                  ({product.reviewCount} {language === 'vi' ? 'đánh giá' : 'reviews'})
                </span>
              </div>
              <div className="w-px h-4 bg-gray-300" />
              <div className={cn(
                "text-sm font-medium flex items-center gap-1.5",
                product.inStock ? "text-green-600" : "text-red-500"
              )}>
                {product.inStock ? (
                  <><Check className="w-4 h-4" /> {language === 'vi' ? 'Còn hàng' : 'In Stock'}</>
                ) : (
                  <>{language === 'vi' ? 'Hết hàng' : 'Out of Stock'}</>
                )}
              </div>
            </div>

            <div className="flex items-baseline gap-4 mb-8">
              <span className="font-montserrat font-bold text-3xl text-spa-primary">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-gray-400 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="prose prose-sm text-gray-600 mb-8">
              <p>{product.shortDescription[language]}</p>
            </div>

            {/* Add to Cart Section */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8 pb-8 border-b border-gray-100">
              <div className="flex items-center border border-gray-200 rounded-sm w-fit">
                <button 
                  onClick={() => handleQuantityChange(-1)}
                  className="p-3 hover:bg-gray-50 text-gray-500 transition-colors disabled:opacity-50"
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-medium text-spa-ink">{quantity}</span>
                <button 
                  onClick={() => handleQuantityChange(1)}
                  className="p-3 hover:bg-gray-50 text-gray-500 transition-colors disabled:opacity-50"
                  disabled={quantity >= product.stockQuantity}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <Button 
                size="lg" 
                className="flex-1 bg-spa-ink hover:bg-spa-primary text-white transition-colors h-auto py-3 text-base uppercase tracking-wide"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                {language === 'vi' ? 'Thêm vào giỏ hàng' : 'Add to Cart'}
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-spa-primary/10 rounded-full text-spa-primary">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-spa-ink mb-1">
                    {language === 'vi' ? 'Giao hàng miễn phí' : 'Free Shipping'}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {language === 'vi' ? 'Cho đơn hàng trên $100' : 'On orders over $100'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-spa-primary/10 rounded-full text-spa-primary">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-spa-ink mb-1">
                    {language === 'vi' ? 'Chính hãng 100%' : '100% Authentic'}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {language === 'vi' ? 'Đảm bảo chất lượng' : 'Quality guarantee'}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="w-full justify-start border-b border-gray-200 rounded-none bg-transparent h-auto p-0 mb-6">
                <TabsTrigger 
                  value="description"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-spa-primary data-[state=active]:text-spa-primary data-[state=active]:bg-transparent px-0 py-3 mr-8 text-base font-medium text-gray-500 hover:text-spa-ink transition-colors"
                >
                  {language === 'vi' ? 'Mô tả' : 'Description'}
                </TabsTrigger>
                {product.ingredients && (
                  <TabsTrigger 
                    value="ingredients"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-spa-primary data-[state=active]:text-spa-primary data-[state=active]:bg-transparent px-0 py-3 mr-8 text-base font-medium text-gray-500 hover:text-spa-ink transition-colors"
                  >
                    {language === 'vi' ? 'Thành phần' : 'Ingredients'}
                  </TabsTrigger>
                )}
                {product.howToUse && (
                  <TabsTrigger 
                    value="usage"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-spa-primary data-[state=active]:text-spa-primary data-[state=active]:bg-transparent px-0 py-3 mr-8 text-base font-medium text-gray-500 hover:text-spa-ink transition-colors"
                  >
                    {language === 'vi' ? 'Cách dùng' : 'How to Use'}
                  </TabsTrigger>
                )}
              </TabsList>
              
              <TabsContent value="description" className="prose prose-sm max-w-none text-gray-600">
                {product.content ? (
                  <RichText content={product.content} />
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: product.description[language] }} />
                )}
                
                {product.benefits && (
                  <div className="mt-6">
                    <h4 className="font-bold text-spa-ink mb-3">
                      {language === 'vi' ? 'Lợi ích chính:' : 'Key Benefits:'}
                    </h4>
                    <ul className="list-none pl-0 space-y-2">
                      {product.benefits[language].map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-spa-primary mt-1 flex-shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </TabsContent>

              {product.ingredients && (
                <TabsContent value="ingredients" className="prose prose-sm max-w-none text-gray-600">
                  <div dangerouslySetInnerHTML={{ __html: product.ingredients[language] }} />
                </TabsContent>
              )}

              {product.howToUse && (
                <TabsContent value="usage" className="prose prose-sm max-w-none text-gray-600">
                  <div dangerouslySetInnerHTML={{ __html: product.howToUse[language] }} />
                </TabsContent>
              )}
            </Tabs>
          </div>
        </div>
      </Container>
    </section>
  );
}
