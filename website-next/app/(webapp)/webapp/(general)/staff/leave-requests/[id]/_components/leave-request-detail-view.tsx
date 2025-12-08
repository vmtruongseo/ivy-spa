'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LeaveRequest } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, User, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface LeaveRequestDetailViewProps {
  request: LeaveRequest;
}

export default function LeaveRequestDetailView({ request }: LeaveRequestDetailViewProps) {
  const router = useRouter();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Leave Request</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span>Submitted: {format(new Date(request.createdAt), 'PPP')}</span>
              {getStatusBadge(request.status || 'pending')}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {request.status === 'pending' && (
            <>
              <Button className="bg-red-500 hover:bg-red-600 text-white border-red-500 hover:border-red-600">Reject</Button>
              <Button className="bg-green-600 hover:bg-green-700">Approve</Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Request Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Type</label>
                  <p className="text-base capitalize">{request.type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Duration</label>
                  <p className="text-base flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(request.startDate), 'MMM d')} - {format(new Date(request.endDate), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <label className="text-sm font-medium text-muted-foreground">Reason</label>
                <p className="text-base mt-1 whitespace-pre-wrap">{request.reason}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Staff Info */}
          <Card>
            <CardHeader>
              <CardTitle>Staff Member</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <User className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium">
                    {typeof request.staff === 'object' ? (request.staff as any)?.name : 'Unknown Staff'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {typeof request.staff === 'object' ? (request.staff as any)?.email : ''}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
