'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { Room } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Bed, MapPin } from 'lucide-react';

interface RoomDetailViewProps {
  room: Room;
}

export default function RoomDetailView({ room }: RoomDetailViewProps) {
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
            <h1 className="text-2xl font-bold tracking-tight">{room.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Badge variant={room.status === 'available' ? 'default' : 'secondary'} className="capitalize">
                {room.status}
              </Badge>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {typeof room.location === 'object' ? room.location.name : 'Unknown Location'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {/* Placeholder for Edit Dialog */}
          <Button variant="outline" disabled>Edit Room (Coming Soon)</Button>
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
                  <p className="text-base">{room.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Capacity</label>
                  <p className="text-base">{room.capacity || 1} beds</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Location</label>
                  <p className="text-base">
                    {typeof room.location === 'object' ? room.location.name : room.location}
                  </p>
                </div>
              </div>
              
              {room.description && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-muted-foreground">Description</label>
                  <p className="text-base mt-1">{room.description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Equipment or other info */}
          <Card>
            <CardHeader>
              <CardTitle>Equipment</CardTitle>
            </CardHeader>
            <CardContent>
               <p className="text-muted-foreground text-sm">Room equipment list will appear here.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
