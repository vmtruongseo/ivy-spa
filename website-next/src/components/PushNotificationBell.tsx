import { useRef, useEffect, useState } from 'react';
import { Bell, X, Loader2, CheckCheck, Settings, Volume2, Play } from 'lucide-react';
import Link from 'next/link';
import { usePushNotification } from '@/contexts/PushNotificationContext';
import { cn } from '@/lib/utils';
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

import { formatDateFriendly } from '@/lib/date-utils';

interface PushNotificationBellProps {
  placement?: 'bottom-right' | 'header' | 'dock' | 'bottom-nav';
  className?: string;
  userPreferences?: {
    dateFormat?: 'normal' | 'human' | null;
    language?: 'en' | 'vi' | null;
  } | null;
}

export default function PushNotificationBell({ placement = 'header', className, userPreferences }: PushNotificationBellProps) {
  const {
    subscription,
    notifications,
    unreadCount,
    loading,
    showInbox,
    setShowInbox,
    toggleInbox,
    subscribeToPush,
    markAllAsRead,
    handleNotificationClick,
    soundSettings,
    updateSoundSettings,
    playTestSound
  } = usePushNotification();

  const [showSettings, setShowSettings] = useState(false);
  const inboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      if (inboxRef.current && !inboxRef.current.contains(target)) {
        // Check if click is inside a Radix Portal (Select, Dialog, etc.)
        const isRadixPortal = target.closest('[data-radix-portal]') || 
                              target.closest('[role="listbox"]') ||
                              target.closest('[role="dialog"]') ||
                              target.closest('[data-radix-popper-content-wrapper]');
        
        if (!isRadixPortal) {
          setShowInbox(false);
          setShowSettings(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [setShowInbox]);

  const handleBellClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!subscription) {
      subscribeToPush();
    } else {
      toggleInbox();
    }
  };

  const toggleSettings = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowSettings(!showSettings);
  };

  return (
    <div className={cn("relative", className)} ref={inboxRef}>
      <button
        onClick={handleBellClick}
        className={cn(
          "relative group transition-all duration-300",
          placement === 'dock' 
            ? "w-10 h-10 rounded-full bg-white text-ivy-primary shadow-lg flex items-center justify-center hover:scale-110 active:scale-105"
            : placement === 'bottom-nav'
            ? "w-full h-full flex items-center justify-center text-gray-500 hover:text-gray-900"
            : "bg-white text-ivy-primary p-2 rounded-full hover:bg-gray-50 border border-gray-200"
        )}
        aria-label="Notifications"
      >
        <Bell className={cn(
          "transition-transform",
          placement === 'dock' ? "w-5 h-5" : "w-6 h-6",
          placement === 'bottom-nav' ? "w-6 h-6" : "",
          unreadCount > 0 ? 'animate-swing' : ''
        )} />
        {!subscription ? (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-4 h-4 flex items-center justify-center rounded-full animate-pulse shadow-sm border-2 border-white">
            !
          </span>
        ) : (
          <span className={`absolute -top-1 -right-1 text-white text-xs font-bold w-4 h-4 flex items-center justify-center rounded-full shadow-sm border-2 border-white transition-all p-2 ${
            unreadCount > 0 ? 'bg-ivy-primary scale-100' : 'bg-gray-300 scale-0'
          }`}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showInbox && (
        <div className={cn(
          "absolute w-80 md:w-96 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[600px] animate-in duration-200 z-50",
          placement === 'bottom-right' && "bottom-16 right-0 slide-in-from-bottom-5",
          placement === 'header' && "top-12 right-0 slide-in-from-top-2",
          placement === 'dock' && "bottom-0 right-14 slide-in-from-right-5 origin-bottom-right",
          placement === 'bottom-nav' && "bottom-16 right-0 slide-in-from-bottom-5"
        )}>
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
            <div className="flex items-center gap-2">
              {showSettings ? (
                <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-gray-900 flex items-center gap-1 text-sm font-medium">
                  ← Back
                </button>
              ) : (
                <>
                  <h3 className="font-bold text-gray-900 text-lg">Inbox</h3>
                  {unreadCount > 0 && (
                    <span className="bg-ivy-primary text-white text-xs px-2 py-0.5 rounded-full font-medium">
                      {unreadCount} new
                    </span>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center gap-1">
              {!showSettings && (
                <button 
                  onClick={markAllAsRead}
                  className="p-2 text-gray-400 hover:text-ivy-primary hover:bg-gray-50 rounded-full transition-colors"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={() => setShowInbox(false)} 
                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {showSettings ? (
            <div className="p-4 space-y-6 bg-gray-50/50 flex-1">
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  Sound Settings
                </h4>
                
                <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                  <span className="text-sm text-gray-700">Enable Sound</span>
                  <Switch 
                    checked={soundSettings.enabled}
                    onCheckedChange={(checked) => updateSoundSettings({ ...soundSettings, enabled: checked })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-gray-500 font-medium uppercase">Notification Sound</label>
                  <div className="flex gap-2">
                    <Select 
                      value={soundSettings.file} 
                      onValueChange={(val) => updateSoundSettings({ ...soundSettings, file: val })}
                      disabled={!soundSettings.enabled}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select sound" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="notification.mp3">Default (Ding)</SelectItem>
                        <SelectItem value="notification-aero.mp3">Aero</SelectItem>
                        <SelectItem value="new-notification.mp3">Chime</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => playTestSound(soundSettings.file)}
                      disabled={!soundSettings.enabled}
                      title="Test Sound"
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-y-auto flex-1 bg-gray-50/50 max-h-[400px]">
              {loading ? (
                <div className="flex flex-col justify-center items-center p-12 text-gray-400 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
                  <span className="text-sm">Loading updates...</span>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col justify-center items-center p-12 text-center text-gray-500 gap-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <Bell className="w-8 h-8 text-gray-300" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">No notifications</p>
                    <p className="text-sm mt-1">You're all caught up!</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-4 hover:bg-white transition-colors cursor-pointer group relative ${
                        !notif.read ? 'bg-blue-50/30' : ''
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
                          {formatDateFriendly(notif.sentAt, 'human', userPreferences?.language || 'en')}
                        </span>
                      </div>
                      <h4 className={`text-sm mb-1 ${!notif.read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                        {notif.title}
                      </h4>
                      <p className={`text-sm line-clamp-2 ${!notif.read ? 'text-gray-800' : 'text-gray-500'}`}>
                        {notif.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="p-3 border-t border-gray-100 bg-white flex justify-between items-center">
             <Link href="/account/notifications" className="text-xs font-medium text-ivy-primary hover:underline">
               View All History
             </Link>
             <button 
               onClick={toggleSettings}
               className={cn("text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100", showSettings && "text-ivy-primary bg-gray-50")}
               title="Settings"
             >
               <Settings className="w-4 h-4" />
             </button>
          </div>
        </div>
      )}
    </div>
  );
}
