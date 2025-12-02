"use client";

import React, { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Button } from '@/components/ui/button';
import { Phone, PhoneOff, Mic, MicOff, Video as VideoIcon, VideoOff, ScreenShare, MessageSquare, Send, X, Smile, Circle, Square, Settings, User } from 'lucide-react';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';

interface VideoCallProps {
  bookingId: string;
  role: 'staff' | 'guest';
  userName: string;
}

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

export function VideoCall({ bookingId, role, userName }: VideoCallProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isCallAccepted, setIsCallAccepted] = useState(false);
  const [isCallEnded, setIsCallEnded] = useState(false);
  const [callStatus, setCallStatus] = useState<string>('Idle');
  const [incomingCall, setIncomingCall] = useState<{ from: string, signal: any } | null>(null);
  
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState<{sender: string, text: string}[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [floatingEmojis, setFloatingEmojis] = useState<{id: number, emoji: string, left: number}[]>([]);
  
  const [isRecording, setIsRecording] = useState(false);
  const [showRecordOptions, setShowRecordOptions] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const myVideo = useRef<HTMLVideoElement>(null);
  const userVideo = useRef<HTMLVideoElement>(null);
  const connectionRef = useRef<RTCPeerConnection | null>(null);
  const socket = useRef<Socket | null>(null);
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);

  const myId = `${role}_${bookingId}`;
  const targetId = role === 'staff' ? `guest_${bookingId}` : `staff_${bookingId}`;

  useEffect(() => {
    // Initialize Socket
    socket.current = io(SOCKET_URL);

    socket.current.on('connect', () => {
      console.log('Connected to signaling server');
      socket.current?.emit('register', myId);
      setCallStatus('Connected to server');
    });

    socket.current.on('incoming_call', ({ from, signal }) => {
      console.log('Incoming call from', from);
      setIncomingCall({ from, signal });
      setCallStatus(`Incoming call from ${from}`);
    });

    socket.current.on('call_accepted', async (signal) => {
      console.log('Call accepted');
      setIsCallAccepted(true);
      setCallStatus('Call Connected');
      if (connectionRef.current) {
          try {
            await connectionRef.current.setRemoteDescription(new RTCSessionDescription(signal));
          } catch (e) {
              console.error("Error setting remote description", e);
          }
      }
    });

    socket.current.on('ice-candidate', async (candidate) => {
        if (connectionRef.current) {
            try {
                await connectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
                console.error("Error adding ice candidate", e);
            }
        }
    });

    socket.current.on('call_ended', () => {
      setIsCallEnded(true);
      setCallStatus('Call Ended');
      leaveCall();
    });

    socket.current.on('chat_message', (msg: {sender: string, text: string}) => {
        setMessages(prev => [...prev, msg]);
        if (!showChat) toast.info(`New message from ${msg.sender}`);
    });

    socket.current.on('receive_emoji', (emoji: string) => {
        addFloatingEmoji(emoji);
    });

    // Get Media with fallback
    const getMedia = async () => {
        try {
            const currentStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setStream(currentStream);
            if (myVideo.current) myVideo.current.srcObject = currentStream;
        } catch (err) {
            console.error("Failed to get video/audio", err);
            toast.warning("Camera/Mic access failed. Trying audio only...");
            try {
                const audioStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
                setStream(audioStream);
                // No video to show for self
            } catch (audioErr) {
                console.error("Failed to get audio", audioErr);
                toast.error("No media devices found. You can still view the call.");
                setCallStatus("No Media Devices");
            }
        }
    };
    getMedia();

    return () => {
      socket.current?.disconnect();
      connectionRef.current?.close();
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [myId]);

  // Setup WebRTC Peer Connection
  const createPeer = () => {
      const peer = new RTCPeerConnection({
          iceServers: [
              { urls: 'stun:stun.l.google.com:19302' }
          ]
      });

      peer.onicecandidate = (event) => {
          if (event.candidate) {
              socket.current?.emit('ice-candidate', { target: targetId, candidate: event.candidate });
          }
      };

      peer.ontrack = (event) => {
          setRemoteStream(event.streams[0]);
          if (userVideo.current) {
              userVideo.current.srcObject = event.streams[0];
          }
      };

      if (stream) {
          stream.getTracks().forEach(track => peer.addTrack(track, stream));
      }

      connectionRef.current = peer;
      return peer;
  };

  const callUser = async () => {
    const peer = createPeer();
    
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);

    socket.current?.emit('call_user', {
        userToCall: targetId,
        signalData: offer,
        from: myId
    });
    
    setCallStatus('Calling...');
  };

  const answerCall = async (incomingSignal: any) => {
      const peer = createPeer();
      
      await peer.setRemoteDescription(new RTCSessionDescription(incomingSignal));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);

      setIsCallAccepted(true);
      
      const callerId = incomingCall?.from || targetId;

      socket.current?.emit('answer_call', {
          signal: answer,
          to: callerId
      });
  };

  const leaveCall = () => {
    setIsCallEnded(true);
    connectionRef.current?.close();
    socket.current?.emit('end_call', { to: targetId });
    window.location.reload(); 
  };

  const toggleMic = () => {
      if (stream) {
          const audioTrack = stream.getAudioTracks()[0];
          if (audioTrack) {
              audioTrack.enabled = !micOn;
              setMicOn(!micOn);
          }
      }
  };

  const toggleCamera = () => {
      if (stream) {
          const videoTrack = stream.getVideoTracks()[0];
          if (videoTrack) {
              videoTrack.enabled = !cameraOn;
              setCameraOn(!cameraOn);
          }
      }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { cursor: "always" } } as any);
            const screenTrack = screenStream.getVideoTracks()[0];
            screenTrackRef.current = screenTrack;
            
            if (connectionRef.current) {
                const sender = connectionRef.current.getSenders().find(s => s.track?.kind === 'video');
                if (sender) {
                    sender.replaceTrack(screenTrack);
                }
            }
            
            if (myVideo.current) {
                myVideo.current.srcObject = screenStream;
            }
            
            screenTrack.onended = () => {
                stopScreenSharing();
            };
            
            setIsScreenSharing(true);
        } catch (e) {
            console.error("Failed to share screen", e);
        }
    } else {
        stopScreenSharing();
    }
  };

  const stopScreenSharing = () => {
    if (screenTrackRef.current) {
        screenTrackRef.current.stop();
    }
    
    if (stream) {
        const videoTrack = stream.getVideoTracks()[0];
        if (connectionRef.current) {
             const sender = connectionRef.current.getSenders().find(s => s.track?.kind === 'video');
             if (sender && videoTrack) sender.replaceTrack(videoTrack);
        }
        if (myVideo.current) {
            myVideo.current.srcObject = stream;
        }
    }
    setIsScreenSharing(false);
  };

  const sendChatMessage = () => {
      if (!newMessage.trim()) return;
      const msg = { sender: userName, text: newMessage };
      socket.current?.emit('chat_message', { to: targetId, message: msg });
      setMessages(prev => [...prev, msg]);
      setNewMessage("");
  };

  const addFloatingEmoji = (emoji: string) => {
      const id = Date.now();
      const left = Math.random() * 80 + 10; // 10% to 90%
      setFloatingEmojis(prev => [...prev, { id, emoji, left }]);
      setTimeout(() => {
          setFloatingEmojis(prev => prev.filter(e => e.id !== id));
      }, 3000);
  };

  const sendEmoji = (emoji: string) => {
      socket.current?.emit('send_emoji', { to: targetId, emoji });
      addFloatingEmoji(emoji);
      setShowEmojiPicker(false);
  };

  const startRecording = (mode: 'video' | 'audio', quality: 'high' | 'standard' | 'low') => {
      // Check if we have any stream to record
      if (!remoteStream && !stream) {
          toast.error("No media stream available to record");
          return;
      }

      const combinedStream = new MediaStream();
      
      // Add remote tracks if available
      if (remoteStream) {
        remoteStream.getTracks().forEach(track => {
            if (mode === 'audio' && track.kind === 'video') return;
            combinedStream.addTrack(track);
        });
      }

      // Add local audio if available (to hear myself in the recording)
      if (stream) {
          stream.getAudioTracks().forEach(track => combinedStream.addTrack(track));
      }

      // Determine supported mime type
      let mimeType = 'video/webm';
      if (mode === 'audio') {
          mimeType = 'audio/webm';
      } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
          mimeType = 'video/webm;codecs=vp9';
      } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8')) {
          mimeType = 'video/webm;codecs=vp8';
      }

      let options: MediaRecorderOptions = {
          mimeType: mimeType
      };
      
      if (mode === 'video') {
           const bitrates = { high: 2500000, standard: 1000000, low: 500000 };
           options.videoBitsPerSecond = bitrates[quality];
      }

      try {
          const recorder = new MediaRecorder(combinedStream, options);
          
          recorder.ondataavailable = (e) => {
              if (e.data.size > 0) {
                  chunksRef.current.push(e.data);
              }
          };

          recorder.onstop = () => {
              const blob = new Blob(chunksRef.current, { type: mimeType });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `recording-${new Date().toISOString()}.webm`;
              a.click();
              chunksRef.current = [];
              toast.success("Recording saved");
          };

          recorder.start();
          mediaRecorderRef.current = recorder;
          setIsRecording(true);
          setShowRecordOptions(false);
          toast.success("Recording started");
      } catch (e) {
          console.error("Recording failed", e);
          toast.error(`Failed to start recording: ${(e as Error).message}`);
      }
  };

  const stopRecording = () => {
      if (mediaRecorderRef.current && isRecording) {
          mediaRecorderRef.current.stop();
          setIsRecording(false);
      }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#FFFAFB] text-[#2B2C28] p-4 relative font-sans">
      {/* Floating Emojis */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
          {floatingEmojis.map(e => (
              <div 
                  key={e.id} 
                  className="absolute text-4xl transition-all duration-1000 ease-out"
                  style={{ 
                      left: `${e.left}%`, 
                      bottom: '100px',
                      animation: 'floatUp 3s ease-out forwards'
                  }}
              >
                  {e.emoji}
              </div>
          ))}
          <style>{`
            @keyframes floatUp {
                0% { transform: translateY(0) scale(1); opacity: 1; }
                100% { transform: translateY(-400px) scale(1.5); opacity: 0; }
            }
          `}</style>
      </div>

      {/* Header / Branding */}
      <div className="absolute top-6 left-6 z-10">
          <h1 className="font-playfair text-2xl font-bold text-[#0ABAB5]">IVY Beauty & Spa</h1>
          <p className="text-xs font-montserrat text-gray-500 tracking-wider uppercase">Virtual Consultation</p>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-6 mb-24">
        {/* My Video */}
        <div className="relative bg-black rounded-2xl overflow-hidden aspect-video shadow-2xl ring-1 ring-gray-200 group">
            <video playsInline muted ref={myVideo} autoPlay className="w-full h-full object-cover" />
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-medium flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#0ABAB5] animate-pulse"></div>
                {userName} (You)
            </div>
            {!cameraOn && !isScreenSharing && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <VideoOff className="w-16 h-16 text-gray-600" />
                </div>
            )}
        </div>

        {/* Remote Video */}
        <div className="relative bg-black rounded-2xl overflow-hidden aspect-video shadow-2xl ring-1 ring-gray-200">
            {isCallAccepted && !isCallEnded ? (
                <video playsInline ref={userVideo} autoPlay className="w-full h-full object-cover" />
            ) : (
                <div className="flex flex-col items-center justify-center h-full bg-gray-50 text-gray-400 gap-4">
                    <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="w-10 h-10 text-gray-300" />
                    </div>
                    <div className="font-playfair text-xl text-gray-500 animate-pulse">{callStatus}</div>
                </div>
            )}
            {isCallAccepted && !isCallEnded && (
                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-medium">
                    {role === 'staff' ? 'Guest' : 'Agent'}
                </div>
            )}
        </div>
      </div>

      {/* Controls */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-3 items-center bg-white/90 backdrop-blur-md p-3 rounded-full shadow-2xl border border-gray-100 z-40 transition-all hover:scale-105">
        <Button 
            variant={micOn ? "secondary" : "destructive"} 
            size="icon" 
            onClick={toggleMic} 
            className={`rounded-full w-12 h-12 transition-colors ${micOn ? 'bg-gray-100 hover:bg-gray-200 text-gray-700' : 'bg-red-500 hover:bg-red-600 text-white'}`}
        >
            {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </Button>
        
        <Button 
            variant={cameraOn ? "secondary" : "destructive"} 
            size="icon" 
            onClick={toggleCamera} 
            className={`rounded-full w-12 h-12 transition-colors ${cameraOn ? 'bg-gray-100 hover:bg-gray-200 text-gray-700' : 'bg-red-500 hover:bg-red-600 text-white'}`}
        >
            {cameraOn ? <VideoIcon className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </Button>

        <div className="w-px h-8 bg-gray-200 mx-1"></div>

        <div className="relative">
            <Button variant="ghost" size="icon" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="rounded-full w-12 h-12 hover:bg-[#0ABAB5]/10 text-gray-600 hover:text-[#0ABAB5]">
                <Smile className="w-6 h-6" />
            </Button>
            {showEmojiPicker && (
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white p-3 rounded-2xl shadow-xl flex gap-2 border border-gray-100 min-w-max animate-in slide-in-from-bottom-2">
                    {['👍', '❤️', '😂', '😮', '😢', '👏'].map(emoji => (
                        <button 
                            key={emoji} 
                            onClick={() => sendEmoji(emoji)}
                            className="text-2xl hover:scale-125 transition-transform p-1.5 hover:bg-gray-50 rounded-lg"
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
            )}
        </div>

        <div className="relative">
            <Button 
                variant={isRecording ? "default" : "ghost"} 
                size="icon" 
                onClick={() => isRecording ? stopRecording() : setShowRecordOptions(!showRecordOptions)} 
                className={`rounded-full w-12 h-12 transition-all ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse shadow-lg shadow-red-500/30' : 'hover:bg-red-50 text-gray-600 hover:text-red-500'}`}
            >
                {isRecording ? <Square className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
            </Button>
            {showRecordOptions && !isRecording && (
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white p-4 rounded-2xl shadow-xl flex flex-col gap-4 border border-gray-100 min-w-[220px] animate-in slide-in-from-bottom-2">
                    <div className="flex flex-col gap-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Recording Mode</span>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => startRecording('video', 'standard')} className="flex-1 text-xs border-gray-200 hover:border-[#0ABAB5] hover:text-[#0ABAB5]">Video + Audio</Button>
                            <Button size="sm" variant="outline" onClick={() => startRecording('audio', 'standard')} className="flex-1 text-xs border-gray-200 hover:border-[#0ABAB5] hover:text-[#0ABAB5]">Audio Only</Button>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Quality</span>
                        <div className="flex gap-1 bg-gray-50 p-1 rounded-lg">
                            <Button size="sm" variant="ghost" onClick={() => startRecording('video', 'low')} className="flex-1 text-[10px] h-7 hover:bg-white hover:shadow-sm">Low</Button>
                            <Button size="sm" variant="ghost" onClick={() => startRecording('video', 'standard')} className="flex-1 text-[10px] h-7 hover:bg-white hover:shadow-sm text-[#0ABAB5] font-medium">Std</Button>
                            <Button size="sm" variant="ghost" onClick={() => startRecording('video', 'high')} className="flex-1 text-[10px] h-7 hover:bg-white hover:shadow-sm">High</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>

        <Button 
            variant={isScreenSharing ? "default" : "ghost"} 
            size="icon" 
            onClick={toggleScreenShare} 
            className={`rounded-full w-12 h-12 transition-colors ${isScreenSharing ? 'bg-[#0ABAB5] hover:bg-[#099f9a] text-white shadow-lg shadow-[#0ABAB5]/30' : 'hover:bg-[#0ABAB5]/10 text-gray-600 hover:text-[#0ABAB5]'}`}
        >
            <ScreenShare className="w-5 h-5" />
        </Button>

        <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setShowChat(!showChat)} 
            className={`rounded-full w-12 h-12 relative transition-colors ${showChat ? 'bg-[#0ABAB5]/10 text-[#0ABAB5]' : 'hover:bg-[#0ABAB5]/10 text-gray-600 hover:text-[#0ABAB5]'}`}
        >
            <MessageSquare className="w-5 h-5" />
            {messages.length > 0 && !showChat && (
                <span className="absolute top-2 right-2 bg-red-500 w-2.5 h-2.5 rounded-full ring-2 ring-white"></span>
            )}
        </Button>

        <div className="w-px h-8 bg-gray-200 mx-1"></div>

        {incomingCall && !isCallAccepted && (
            <Button className="bg-[#0ABAB5] hover:bg-[#099f9a] text-white rounded-full px-6 h-12 animate-bounce shadow-lg shadow-[#0ABAB5]/30 font-medium" onClick={() => answerCall(incomingCall.signal)}>
                <Phone className="mr-2 w-4 h-4" /> Answer
            </Button>
        )}

        {!isCallAccepted && !incomingCall && role === 'staff' && (
             <Button className="bg-[#0ABAB5] hover:bg-[#099f9a] text-white rounded-full px-6 h-12 shadow-lg shadow-[#0ABAB5]/30 font-medium" onClick={callUser}>
                <Phone className="mr-2 w-4 h-4" /> Call Guest
            </Button>
        )}

        {isCallAccepted && (
            <Button 
                variant="destructive" 
                size="icon" 
                onClick={leaveCall} 
                className="rounded-full w-12 h-12 bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30"
            >
                <PhoneOff className="w-5 h-5" />
            </Button>
        )}
      </div>
      
      {/* Chat Sidebar */}
      {showChat && (
          <div className="absolute right-6 top-24 bottom-24 w-80 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl flex flex-col border border-gray-100 z-30 animate-in slide-in-from-right-4">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white/50 rounded-t-2xl">
                  <h3 className="font-playfair font-bold text-[#2B2C28]">Chat</h3>
                  <Button variant="ghost" size="sm" onClick={() => setShowChat(false)} className="hover:bg-gray-100 rounded-full w-8 h-8 p-0"><X className="w-4 h-4" /></Button>
              </div>
              <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                      {messages.map((m, i) => (
                          <div key={i} className={`flex flex-col ${m.sender === userName ? 'items-end' : 'items-start'}`}>
                              <span className="text-[10px] text-gray-400 mb-1 ml-1">{m.sender}</span>
                              <div className={`px-4 py-2.5 rounded-2xl max-w-[85%] text-sm shadow-sm ${m.sender === userName ? 'bg-[#0ABAB5] text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                                  {m.text}
                              </div>
                          </div>
                      ))}
                  </div>
              </ScrollArea>
              <div className="p-3 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
                  <div className="flex gap-2">
                    <Input 
                        value={newMessage} 
                        onChange={(e) => setNewMessage(e.target.value)} 
                        onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                        placeholder="Type a message..." 
                        className="bg-white border-gray-200 focus-visible:ring-[#0ABAB5] rounded-full pl-4"
                    />
                    <Button size="icon" onClick={sendChatMessage} className="rounded-full bg-[#0ABAB5] hover:bg-[#099f9a] text-white shadow-md shrink-0">
                        <Send className="w-4 h-4" />
                    </Button>
                  </div>
              </div>
          </div>
      )}

      <div className="fixed bottom-4 right-6 text-gray-300 text-xs font-mono">
          ID: {myId}
      </div>
    </div>
  );
}
