'use client';

import PushNotificationBell from './PushNotificationBell';

export default function PushNotificationManager() {
  return (
    <div className="fixed bottom-4 right-4 z-50">
       <PushNotificationBell placement="bottom-right" />
    </div>
  );
}
