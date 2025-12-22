'use client'

import React from 'react';
import { Prescription } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Pill, User, Stethoscope } from 'lucide-react';
import { format } from 'date-fns';

interface PrescriptionListProps {
  data: Prescription[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function PrescriptionList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: PrescriptionListProps) {

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
        <Pill className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">No prescriptions found</h3>
        <p className="text-gray-500">Medical prescriptions will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((prescription) => (
          <Card key={prescription.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <Pill className="w-5 h-5 text-ivy-primary" />
                  <span className="font-medium text-gray-900">
                    {typeof (prescription as any).booking === 'object' ? ((prescription as any).booking as any)?.code || 'Prescription' : 'Prescription'}
                  </span>
                </div>
                <Badge variant="outline">
                  {format(new Date(prescription.createdAt), 'MMM d, yyyy')}
                </Badge>
              </div>

              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>
                    {typeof prescription.customer === 'object' ? (prescription.customer as any)?.fullName || (prescription.customer as any)?.email : 'Unknown Customer'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4" />
                  <span>
                    Dr. {typeof prescription.doctor === 'object' ? (prescription.doctor as any)?.name || (prescription.doctor as any)?.email : 'Unknown Doctor'}
                  </span>
                </div>

                {prescription.medications && prescription.medications.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs font-medium text-gray-500 mb-1">Medications:</p>
                    <ul className="list-disc list-inside text-xs space-y-1">
                      {prescription.medications.slice(0, 3).map((med, idx) => (
                        <li key={idx} className="line-clamp-1">
                          {med.name} ({med.dosage})
                        </li>
                      ))}
                      {prescription.medications.length > 3 && (
                        <li className="text-gray-400">+{prescription.medications.length - 3} more</li>
                      )}
                    </ul>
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
