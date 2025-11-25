'use client';

import { useEffect } from 'react';
import { usePushNotification } from '@/contexts/PushNotificationContext';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function NotificationsPage() {
  const { 
    notifications, 
    loading, 
    markAllAsRead, 
    handleNotificationClick,
    fetchNotifications 
  } = usePushNotification();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-playfair font-bold text-ivy-text">Notifications</h2>
        {notifications.length > 0 && (
          <button 
            onClick={markAllAsRead}
            className="flex items-center gap-2 text-sm text-ivy-primary hover:text-ivy-primary/80 transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-12 text-gray-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
          <span className="text-sm">Loading notifications...</span>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500">You have no notifications.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notif) => (
            <div 
              key={notif.id} 
              onClick={() => handleNotificationClick(notif)}
              className={`border border-gray-100 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer relative ${
                !notif.read ? 'bg-blue-50/30 border-blue-100' : 'bg-white'
              }`}
            >
              {!notif.read && (
                <div className="absolute left-0 top-4 w-1 h-8 bg-ivy-primary rounded-r-full" />
              )}
              <div className="flex justify-between items-start mb-2">
                <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md ${
                  notif.type === 'transactional' ? 'bg-blue-100 text-blue-700' :
                  notif.type === 'marketing' ? 'bg-purple-100 text-purple-700' :
                  'bg-gray-200 text-gray-700'
                }`}>
                  {notif.type}
                </span>
                <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                  {format(new Date(notif.sentAt), 'MMM d, yyyy HH:mm')}
                </span>
              </div>
              <h4 className={`text-base mb-1 ${!notif.read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                {notif.title}
              </h4>
              <p className={`text-sm ${!notif.read ? 'text-gray-800' : 'text-gray-500'}`}>
                {notif.body}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
