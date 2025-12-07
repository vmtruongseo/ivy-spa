'use client'

import React from 'react';
import { ConsentForm } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { Edit, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Link from 'next/link';
import { format } from 'date-fns';

interface ConsentFormsListProps {
  data: ConsentForm[];
}

export default function ConsentFormsList({ data }: ConsentFormsListProps) {
  const getLocalized = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No consent forms found.
          </div>
        ) : (
          data.map((form) => (
            <Card key={form.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                    <FileText size={24} />
                  </div>
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/webapp/operations/consent-forms/${form.id}/edit`}>
                      <Edit size={16} className="text-gray-500" />
                    </Link>
                  </Button>
                </div>
                
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-1" title={getLocalized(form.title)}>
                  {getLocalized(form.title)}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">
                  {getLocalized(form.description) || 'No description'}
                </p>
                
                <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t">
                  <span>Scope: <span className="capitalize text-gray-600">{form.mediaConsentScope}</span></span>
                  <span>{format(new Date(form.updatedAt), 'MMM d, yyyy')}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
