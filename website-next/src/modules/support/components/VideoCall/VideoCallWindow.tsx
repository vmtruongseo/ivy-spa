'use client';

import React, { useEffect, useRef, useState } from 'react';
import { WebRTCService } from '@/src/modules/support/services/WebRTCService';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoCallWindowProps {
  targetUserId: string;
  isOpen: boolean;
  onClose: () => void;
  isIncoming?: boolean;
}

export function VideoCallWindow({ targetUserId, isOpen, onClose, isIncoming = false }: VideoCallWindowProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [service, setService] = useState<WebRTCService | null>(null);
  const [status, setStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const rtcService = new WebRTCService({
        signalingUrl: process.env.NEXT_PUBLIC_SIGNALING_URL || 'http://localhost:3001',
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' }
        ]
      });

      rtcService.onRemoteStream = (stream: MediaStream) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = stream;
        }
      };

      rtcService.onConnectionStateChange = (state: RTCPeerConnectionState) => {
        if (state === 'connected') setStatus('connected');
        if (state === 'disconnected' || state === 'failed') setStatus('ended');
      };

      rtcService.initialize(localVideoRef.current!).then(() => {
        setService(rtcService);
        if (!isIncoming) {
          setStatus('calling');
          rtcService.startCall(targetUserId);
        }
      });

      return () => {
        rtcService.endCall();
      };
    }
  }, [isOpen, targetUserId, isIncoming]);

  const handleEndCall = () => {
    service?.endCall();
    setStatus('ended');
    setTimeout(onClose, 1000);
  };

  const toggleMute = () => {
    // Implement mute logic via service (track.enabled = false)
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    // Implement video off logic
    setIsVideoOff(!isVideoOff);
  };

  const changeQuality = (quality: 'low' | 'medium' | 'high') => {
    service?.setVideoQuality(quality);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl bg-gray-900 rounded-2xl overflow-hidden shadow-2xl aspect-video">
        
        {/* Remote Video (Full Screen) */}
        <video 
          ref={remoteVideoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />

        {/* Local Video (PIP) */}
        <div className="absolute top-4 right-4 w-48 aspect-video bg-black rounded-lg overflow-hidden shadow-lg border border-gray-700">
          <video 
            ref={localVideoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover"
          />
        </div>

        {/* Status Overlay */}
        {status !== 'connected' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="text-center">
              <div className="w-20 h-20 bg-gray-700 rounded-full mx-auto mb-4 animate-pulse" />
              <h3 className="text-white text-xl font-semibold">
                {status === 'calling' ? 'Calling...' : 'Connecting...'}
              </h3>
            </div>
          </div>
        )}

        {/* Controls Bar */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex justify-center items-center gap-6">
          
          <button 
            onClick={toggleMute}
            className={cn(
              "p-4 rounded-full transition-colors",
              isMuted ? "bg-red-500 text-white" : "bg-gray-700 text-white hover:bg-gray-600"
            )}
          >
            {isMuted ? <MicOff /> : <Mic />}
          </button>

          <button 
            onClick={handleEndCall}
            className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors scale-110"
          >
            <PhoneOff />
          </button>

          <button 
            onClick={toggleVideo}
            className={cn(
              "p-4 rounded-full transition-colors",
              isVideoOff ? "bg-red-500 text-white" : "bg-gray-700 text-white hover:bg-gray-600"
            )}
          >
            {isVideoOff ? <VideoOff /> : <Video />}
          </button>

          {/* Quality Settings */}
          <div className="absolute right-6 bottom-6 flex gap-2">
             <select 
               onChange={(e) => changeQuality(e.target.value as any)}
               className="bg-gray-800 text-white text-xs p-2 rounded border border-gray-700"
             >
               <option value="high">HD (High)</option>
               <option value="medium">SD (Medium)</option>
               <option value="low">Low Data</option>
             </select>
          </div>

        </div>
      </div>
    </div>
  );
}
