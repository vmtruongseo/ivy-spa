'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Service, Category, Media, InventoryItem } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Clock, DollarSign, Tag, CheckCircle } from 'lucide-react';
import { RichText } from '@/components/ui/RichText';
import Image from 'next/image';
import ServiceEditDialog from './service-edit-dialog';

interface ServiceDetailViewProps {
  service: Service;
}

export default function ServiceDetailView({ service }: ServiceDetailViewProps) {
  const router = useRouter();

  const categoryName = typeof service.category === 'object' && service.category ? service.category.name : 'Uncategorized';
  const imageUrl = typeof service.image === 'object' && service.image?.url ? service.image.url : service.imageUrl;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{service.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Badge variant="outline">{categoryName}</Badge>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {service.duration} mins
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <ServiceEditDialog service={service} />
          <Button variant="outline" onClick={() => router.push(`/webapp/services/${service.id}/edit`)}>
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
              {service.description ? (
                <RichText content={service.description} />
              ) : (
                <p className="text-muted-foreground">No description available.</p>
              )}
            </CardContent>
          </Card>

          {/* Highlights */}
          {(service.highlights?.length || 0) > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Highlights</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.highlights?.map((highlight, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-primary mt-0.5" />
                      <span>{highlight.text}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Image */}
          <Card className="overflow-hidden">
            <div className="aspect-video relative bg-muted">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={service.name}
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
              <CardTitle>Service Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" /> Price
                </span>
                <span className="font-bold text-lg">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(service.price)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" /> Duration
                </span>
                <span>{service.duration} minutes</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Tag className="h-4 w-4" /> Category
                </span>
                <span>{categoryName}</span>
              </div>
            </CardContent>
          </Card>
          
          {/* Consumables */}
           {(service.consumables?.length || 0) > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Consumables</CardTitle>
              </CardHeader>
              <CardContent>
                 <ul className="space-y-2">
                  {service.consumables?.map((item, index) => {
                     const itemName = typeof item.item === 'object' && item.item ? (item.item as InventoryItem).name : 'Unknown Item';
                     return (
                        <li key={index} className="flex justify-between text-sm">
                          <span>{itemName}</span>
                          <span className="font-medium">x{item.quantity}</span>
                        </li>
                     )
                  })}
                 </ul>
              </CardContent>
            </Card>
           )}

        </div>
      </div>
    </div>
  );
}
