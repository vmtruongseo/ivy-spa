import React from 'react';
import { notFound } from 'next/navigation';
import { auth } from "@/auth";
import { VideoCall } from '@/components/features/video/VideoCall';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function VideoCallPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();

  if (!id) {
    notFound();
  }
  
  let userName = 'Guest';
  let role: 'staff' | 'guest' = 'guest';

  if (session?.user) {
      // Check if staff
      const userRoles = (session.user.roles as string[]) || [];
      if (userRoles.includes('admin') || userRoles.includes('manager') || userRoles.includes('staff')) {
          role = 'staff';
          userName = session.user.name || 'Agent';
      } else {
          userName = session.user.name || 'Customer';
      }
  }

  return (
    <VideoCall bookingId={id} role={role} userName={userName} />
  );
}
