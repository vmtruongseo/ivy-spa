'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Category } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Folder, Layers, Star } from 'lucide-react';
import CategoryEditDialog from './category-edit-dialog';

interface CategoryDetailViewProps {
  category: Category;
}

export default function CategoryDetailView({ category }: CategoryDetailViewProps) {
  const router = useRouter();

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{category.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Badge variant="outline" className="capitalize">{category.type}</Badge>
              <span className="flex items-center gap-1">
                <span className="text-xs">Slug: {category.slug}</span>
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <CategoryEditDialog category={category} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-base">{category.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Type</label>
                  <p className="text-base capitalize">{category.type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Slug</label>
                  <p className="text-base font-mono text-sm">{category.slug}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Parent Category</label>
                  <p className="text-base">
                    {category.parent && typeof category.parent === 'object' 
                      ? category.parent.name 
                      : 'None'}
                  </p>
                </div>
              </div>
              
              {category.description && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-muted-foreground">Description</label>
                  <p className="text-base mt-1">{category.description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status/Meta */}
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Featured</span>
                <Badge variant={category.isFeatured ? "default" : "secondary"}>
                  {category.isFeatured ? "Yes" : "No"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Order</span>
                <span className="text-sm">{category.order || 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
