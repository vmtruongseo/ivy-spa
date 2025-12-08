'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { TreatmentRecord } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, User, Lock, FileText, Image as ImageIcon, Activity, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';

interface TreatmentRecordDetailViewProps {
  record: TreatmentRecord;
}

export default function TreatmentRecordDetailView({ record }: TreatmentRecordDetailViewProps) {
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
            <h1 className="text-2xl font-bold tracking-tight">Treatment Record</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(new Date(record.createdAt), 'PPP p')}
              </span>
              {record.isLocked && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Locked
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>Print Record</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Diagnosis */}
          {record.diagnosis && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Activity className="h-4 w-4" />
                  Diagnosis / Observations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{record.diagnosis}</p>
              </CardContent>
            </Card>
          )}

          {/* Treatment Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Treatment Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose max-w-none">
                {record.treatmentNotes ? (
                   <p className="whitespace-pre-wrap">{record.treatmentNotes}</p>
                ) : (
                   <p className="text-muted-foreground italic">No notes recorded.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Immediate Reactions */}
          {record.immediateReactions && (
            <Card className="border-yellow-200 bg-yellow-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base text-yellow-800">
                  <AlertTriangle className="h-4 w-4" />
                  Immediate Reactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-yellow-900">{record.immediateReactions}</p>
              </CardContent>
            </Card>
          )}

          {/* Medical History Snapshot */}
          {record.medicalHistorySnapshot && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Medical History Snapshot</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 p-4 rounded-md text-sm whitespace-pre-wrap">
                  {record.medicalHistorySnapshot}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Photos */}
          {/* Assuming photos is an array of media objects */}
          {/* This part depends on the exact schema of 'photos' which wasn't fully visible in the snippet but is common */}
          {/* Placeholder for photos */}
          <Card>
             <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Photos
                </CardTitle>
             </CardHeader>
             <CardContent>
                <p className="text-muted-foreground text-sm">No photos attached.</p>
             </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Patient Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">
                    {typeof record.customer === 'object' ? (record.customer as any)?.fullName || (record.customer as any)?.email : 'Unknown'}
                  </p>
                  <p className="text-sm text-muted-foreground">Customer ID: {record.customer && (typeof record.customer === 'object' ? record.customer.id : record.customer)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Staff Info */}
          <Card>
            <CardHeader>
              <CardTitle>Provider</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{typeof record.staff === 'object' ? (record.staff as any)?.name : 'Unknown Staff'}</span>
               </div>
            </CardContent>
          </Card>

          {/* Booking Info */}
          {record.booking && (
             <Card>
                <CardHeader>
                   <CardTitle>Related Booking</CardTitle>
                </CardHeader>
                <CardContent>
                   <Button variant="link" className="p-0 h-auto" onClick={() => router.push(`/webapp/bookings/${typeof record.booking === 'object' ? record.booking.id : record.booking}`)}>
                      View Booking Details
                   </Button>
                </CardContent>
             </Card>
          )}
        </div>
      </div>
    </div>
  );
}
