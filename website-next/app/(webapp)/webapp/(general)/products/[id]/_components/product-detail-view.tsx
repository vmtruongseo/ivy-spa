'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Product, Category, Media } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, DollarSign, Tag, Package, Barcode } from 'lucide-react';
import { RichText } from '@/components/ui/RichText';
import Image from 'next/image';
import ProductEditDialog from './product-edit-dialog';

interface ProductDetailViewProps {
  product: Product;
}

export default function ProductDetailView({ product }: ProductDetailViewProps) {
  const router = useRouter();

  const categoryName = typeof product.category === 'object' && product.category ? product.category.name : 'Uncategorized';
  const imageUrl = typeof product.image === 'object' && product.image?.url ? product.image.url : product.imageUrl;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Badge variant="outline">{categoryName}</Badge>
              {product.sku && (
                <span className="flex items-center gap-1">
                  <Barcode className="h-3 w-3" /> {product.sku}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <ProductEditDialog product={product} />
          <Button variant="outline" onClick={() => router.push(`/webapp/products/${product.id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" /> Full Editor
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              {product.description ? (
                <RichText content={product.description} />
              ) : (
                <p className="text-muted-foreground">No description available.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Image */}
          <Card className="overflow-hidden">
            <div className="aspect-square relative bg-muted">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No Image
                </div>
              )}
            </div>
          </Card>

          {/* Pricing & Info */}
          <Card>
            <CardHeader>
              <CardTitle>Product Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" /> Price
                </span>
                <span className="font-bold text-lg">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                </span>
              </div>
              {product.manageStock && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Package className="h-4 w-4" /> Stock
                  </span>
                  <span className={product.stockQuantity && product.stockQuantity < (product.lowStockThreshold || 5) ? "text-red-500 font-bold" : ""}>
                    {product.stockQuantity || 0} units
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Tag className="h-4 w-4" /> Category
                </span>
                <span>{categoryName}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
