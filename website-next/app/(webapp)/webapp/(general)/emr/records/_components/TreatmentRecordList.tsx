'use client'

import React from 'react';
import { TreatmentRecord } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { FileText, User, Calendar, Lock } from 'lucide-react';
import { format } from 'date-fns';

interface TreatmentRecordListProps {
  data: TreatmentRecord[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function TreatmentRecordList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: TreatmentRecordListProps) {

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">No records found</h3>
        <p className="text-gray-500">Clinical treatment records will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((record) => (
          <Card key={record.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-ivy-primary" />
                  <span className="font-medium text-gray-900">
                    {typeof record.booking === 'object' ? (record.booking as any)?.code || 'Record' : 'Record'}
                  </span>
                </div>
                <Badge variant={record.isLocked ? 'secondary' : 'default'}>
                  {record.isLocked ? <Lock className="w-3 h-3 mr-1" /> : null}
                  {record.isLocked ? 'Locked' : 'Open'}
                </Badge>
              </div>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>
                    {typeof record.customer === 'object' ? (record.customer as any)?.fullName || (record.customer as any)?.email : 'Unknown Customer'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(record.createdAt), 'MMM d, yyyy')}</span>
                </div>
                {record.staff && (
                  <div className="text-xs text-gray-500">
                    Staff: {typeof record.staff === 'object' ? (record.staff as any)?.name || (record.staff as any)?.email : record.staff}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {totalPages > 1 && (
        <ListPagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          showingCount={data.length}
        />
      )}
    </div>
  );
}
