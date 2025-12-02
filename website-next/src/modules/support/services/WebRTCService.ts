import { io, Socket } from 'socket.io-client';

interface WebRTCConfig {
  signalingUrl: string;
  iceServers: RTCIceServer[];
}

export class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private socket: Socket | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private config: WebRTCConfig;
  private statsInterval: NodeJS.Timeout | null = null;

  // Stats tracking
  private lastPacketsLost = 0;
  private lastPacketsSent = 0;
  private currentQuality: 'low' | 'medium' | 'high' = 'high';

  public onRemoteStream: ((stream: MediaStream) => void) | null = null;
  public onConnectionStateChange: ((state: RTCPeerConnectionState) => void) | null = null;

  constructor(config: WebRTCConfig) {
    this.config = config;
  }

  async initialize(localVideoElement: HTMLVideoElement) {
    // 1. Get User Media
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: true
      });

      if (localVideoElement) {
        localVideoElement.srcObject = this.localStream;
      }

      // 2. Connect Socket
      this.socket = io(this.config.signalingUrl, {
        transports: ['websocket'],
        autoConnect: true
      });

      this.setupSocketListeners();

    } catch (error) {
      console.error('Failed to initialize WebRTC:', error);
      throw error;
    }
  }

  private createPeerConnection() {
    if (this.peerConnection) return;

    this.peerConnection = new RTCPeerConnection({
      iceServers: this.config.iceServers
    });

    // Add Tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        this.peerConnection?.addTrack(track, this.localStream!);
      });
    }

    // Handle Remote Stream
    this.peerConnection.ontrack = (event) => {
      this.remoteStream = event.streams[0];
      if (this.onRemoteStream) {
        this.onRemoteStream(this.remoteStream);
      }
    };

    // Handle ICE Candidates
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket?.emit('ice-candidate', event.candidate);
      }
    };

    this.peerConnection.onconnectionstatechange = () => {
      if (this.onConnectionStateChange && this.peerConnection) {
        this.onConnectionStateChange(this.peerConnection.connectionState);
      }
    };

    // Start Monitoring Stats for Adaptive Bitrate
    this.startStatsMonitoring();
  }

  private setupSocketListeners() {
    if (!this.socket) return;

    this.socket.on('offer', async (offer: RTCSessionDescriptionInit) => {
      this.createPeerConnection();
      await this.peerConnection?.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await this.peerConnection?.createAnswer();
      await this.peerConnection?.setLocalDescription(answer);
      this.socket?.emit('answer', answer);
    });

    this.socket.on('answer', async (answer: RTCSessionDescriptionInit) => {
      await this.peerConnection?.setRemoteDescription(new RTCSessionDescription(answer));
    });

    this.socket.on('ice-candidate', async (candidate: RTCIceCandidateInit) => {
      if (this.peerConnection) {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
      }
    });
  }

  public async startCall(targetUserId: string) {
    this.createPeerConnection();
    const offer = await this.peerConnection?.createOffer();
    await this.peerConnection?.setLocalDescription(offer);
    this.socket?.emit('offer', { target: targetUserId, sdp: offer });
  }

  public endCall() {
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
      this.statsInterval = null;
    }
  }

  // --- PERFORMANCE OPTIMIZATION (Adaptive Bitrate) ---

  private startStatsMonitoring() {
    if (this.statsInterval) clearInterval(this.statsInterval);

    this.statsInterval = setInterval(async () => {
      if (!this.peerConnection) return;

      try {
        const stats = await this.peerConnection.getStats();
        let currentPacketsLost = 0;
        let currentPacketsSent = 0;

        stats.forEach(report => {
          // Check remote-inbound-rtp for packet loss reported by the receiver
          if (report.type === 'remote-inbound-rtp' && report.kind === 'video') {
            currentPacketsLost = report.packetsLost;
          }
          // Check outbound-rtp for packets sent by us
          if (report.type === 'outbound-rtp' && report.kind === 'video') {
            currentPacketsSent = report.packetsSent;
          }
        });

        const deltaLost = currentPacketsLost - this.lastPacketsLost;
        const deltaSent = currentPacketsSent - this.lastPacketsSent;

        this.lastPacketsLost = currentPacketsLost;
        this.lastPacketsSent = currentPacketsSent;

        if (deltaSent > 0) {
          const lossRate = deltaLost / deltaSent;
          
          // Adaptive Logic
          if (lossRate > 0.05) { // > 5% packet loss
             if (this.currentQuality === 'high') {
               console.warn(`High packet loss (${(lossRate * 100).toFixed(1)}%). Downgrading to Medium.`);
               this.setVideoQuality('medium');
             } else if (this.currentQuality === 'medium') {
               console.warn(`High packet loss (${(lossRate * 100).toFixed(1)}%). Downgrading to Low.`);
               this.setVideoQuality('low');
             }
          } else if (lossRate < 0.01) { // < 1% packet loss
             // Optional: Upgrade quality if stable for a while (omitted for stability)
          }
        }
      } catch (e) {
        console.error('Error reading stats:', e);
      }
    }, 2000);
  }

  public async setVideoQuality(quality: 'low' | 'medium' | 'high') {
    if (!this.peerConnection) return;
    
    const senders = this.peerConnection.getSenders();
    const videoSender = senders.find(s => s.track?.kind === 'video');

    if (videoSender) {
      const params = videoSender.getParameters();
      if (!params.encodings) params.encodings = [{}];

      switch (quality) {
        case 'low':
          params.encodings[0].maxBitrate = 200000; // 200 kbps
          params.encodings[0].scaleResolutionDownBy = 2; // Half resolution
          break;
        case 'medium':
          params.encodings[0].maxBitrate = 500000; // 500 kbps
          params.encodings[0].scaleResolutionDownBy = 1.5;
          break;
        case 'high':
          params.encodings[0].maxBitrate = 1500000; // 1.5 Mbps
          params.encodings[0].scaleResolutionDownBy = 1;
          break;
      }

      try {
        await videoSender.setParameters(params);
        this.currentQuality = quality;
        console.log(`Video quality set to ${quality}`);
      } catch (err) {
        console.error('Failed to set video quality', err);
      }
    }
  }
}
