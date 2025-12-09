'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, Filter, MoreVertical, Phone, Video, Star, Send, Paperclip, Smile, CheckCircle2, Clock, AlertCircle, MessageSquare, Ticket, Mail, Facebook, MessageCircle, Plus, Trash2, Mic, MicOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import qs from 'qs'
import { VideoCallWindow } from './VideoCall/VideoCallWindow'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

// Mock data types matching our Payload collections
interface ChatSession {
  id: string
  customer: {
    name: string
    avatar?: string
    status: 'online' | 'offline'
  }
  lastMessage: string
  timestamp: string
  unreadCount: number
  status: 'active' | 'waiting' | 'resolved'
  platform: 'web' | 'zalo' | 'facebook'
  tags: string[]
}

interface ChatMessage {
  id: string
  content: string
  sender: 'user' | 'agent' | 'system'
  timestamp: string
  status: 'sent' | 'delivered' | 'read'
}

export function AgentInbox() {
  const [sessions, setSessions] = useState<any[]>([])
  const [messages, setMessages] = useState<any[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [isInternalNote, setIsInternalNote] = useState(false) // Whisper Mode Toggle
  const [activeTab, setActiveTab] = useState<'customers' | 'staff'>('customers')
  const [staffList, setStaffList] = useState<any[]>([])
  const [internalChats, setInternalChats] = useState<any[]>([])
  
  // Group Chat State
  const [showGroupModal, setShowGroupModal] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([])
  const [groupType, setGroupType] = useState<'group' | 'department'>('group')
  const [selectedDepartment, setSelectedDepartment] = useState('general')
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [currentStaff, setCurrentStaff] = useState<any>(null)
  const [showVideoCall, setShowVideoCall] = useState(false)
  const [supportSettings, setSupportSettings] = useState<any>(null)

  // Canned Responses State
  const [showCannedModal, setShowCannedModal] = useState(false)
  const [cannedResponses, setCannedResponses] = useState<any[]>([])
  const [newCannedShortcut, setNewCannedShortcut] = useState('')
  const [newCannedContent, setNewCannedContent] = useState('')
  const [isCreatingCanned, setIsCreatingCanned] = useState(false)
  
  // Voice Input
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef<any>(null)

  const toggleVoiceInput = () => {
    if (typeof window !== 'undefined' && !('webkitSpeechRecognition' in window)) {
      toast.error("Trình duyệt không hỗ trợ voice input");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.lang = 'vi-VN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        toast.info("Đang nghe...");
      };
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setReplyText(prev => prev + (prev ? ' ' : '') + transcript);
      };

      recognition.onerror = (event: any) => {
        console.error(event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    }
  };

  const selectedSession = selectedSessionId 
    ? (sessions.find(s => s.id === selectedSessionId) || internalChats.find(s => s.id === selectedSessionId))
    : null

  useEffect(() => {
    fetch('/api/users/me').then(res => res.json()).then(data => {
      setCurrentUser(data.user)
      if (data.user?.email) {
        fetch(`/api/staff?where[email][equals]=${data.user.email}`).then(res => res.json()).then(staffData => {
          if (staffData.docs && staffData.docs.length > 0) {
            setCurrentStaff(staffData.docs[0])
          }
        })
      }
    })
    
    // Fetch Support Settings
    fetch('/api/globals/integration-settings?depth=1').then(res => res.json()).then(data => {
        setSupportSettings(data)
    }).catch(err => console.error("Failed to load support settings", err))
  }, [])

  // Fetch Sessions & Tickets
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionsRes, ticketsRes] = await Promise.all([
          fetch('/api/support/sessions'),
          fetch('/api/support/tickets')
        ])
        
        const sessionsData = await sessionsRes.json()
        const ticketsData = await ticketsRes.json()

        const normalizedSessions = (sessionsData.docs || []).map((s: any) => ({
          id: s.id,
          type: 'chat',
          customer: s.metadata?.senderName || s.externalId || 'Guest',
          lastMessage: 'Chat Session', // Ideally fetch last message content
          timestamp: s.updatedAt,
          status: s.status,
          source: s.source,
          avatar: (s.metadata?.senderName || s.externalId || 'G').charAt(0).toUpperCase()
        }))

        const normalizedTickets = (ticketsData.docs || []).map((t: any) => ({
          id: t.id,
          type: 'ticket',
          customer: t.name || t.email,
          lastMessage: t.message,
          timestamp: t.createdAt,
          status: t.status,
          source: 'form',
          avatar: (t.name || 'T').charAt(0)
        }))

        // Merge and sort by timestamp desc
        const allItems = [...normalizedSessions, ...normalizedTickets].sort((a, b) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )

        setSessions(allItems)
      } catch (e) {
        console.error(e)
      }
    }
    fetchData()
    const interval = setInterval(fetchData, 10000) // Poll every 10s
    return () => clearInterval(interval)
  }, [])

  // Fetch Staff List
  useEffect(() => {
    if (activeTab === 'staff') {
      const fetchStaff = async () => {
        try {
          const res = await fetch('/api/staff?limit=100')
          const data = await res.json()
          setStaffList(data.docs || [])
        } catch (e) {
          console.error("Failed to fetch staff", e)
        }
      }
      fetchStaff()
    }
  }, [activeTab])

  // Fetch Internal Chats
  useEffect(() => {
    if (activeTab === 'staff' && currentUser) {
      const fetchChats = async () => {
        try {
          let queryObj: any = {
             participants: {
               in: [currentUser.id]
             }
          }

          if (currentStaff) {
             queryObj = {
               or: [
                 {
                   participants: {
                     in: [currentStaff.id]
                   }
                 },
                 {
                   participants: {
                     in: [currentUser.id]
                   }
                 }
               ]
             }

             if (currentStaff.department) {
               queryObj.or.push({
                 and: [
                   {
                     type: {
                       equals: 'department'
                     }
                   },
                   {
                     department: {
                       equals: currentStaff.department
                     }
                   }
                 ]
               })
             }
          }

          const queryString = qs.stringify({
            where: queryObj,
            sort: '-lastMessageAt'
          }, { addQueryPrefix: false }) // fetch adds ? manually if we use template literal, but here we construct full query string part

          const res = await fetch(`/api/internal-chats?${queryString}`)
          const data = await res.json()
          
          const normalized = (data.docs || []).map((c: any) => {
             let name = 'Chat';
             let source = 'internal';
             
             if (c.type === 'direct') {
                 // Try to find other participant. 
                 // Participants can be User IDs or Staff IDs.
                 // We check against currentUser.id and currentStaff.id
                 const other = c.participants.find((p: any) => {
                    const pId = typeof p === 'string' ? p : p.id
                    return pId !== currentUser.id && (!currentStaff || pId !== currentStaff.id)
                 })
                 name = typeof other === 'object' ? other.name : 'Staff'
                 source = 'direct'
             } else {
                 name = c.name || (c.type === 'department' ? `${c.department} Team` : 'Group Chat')
                 source = c.type
             }
             
             return {
               id: c.id,
               type: 'internal',
               customer: name,
               lastMessage: c.lastMessage || 'Start chatting',
               timestamp: c.lastMessageAt || c.createdAt,
               status: 'active',
               source: source,
               avatar: name.charAt(0)
             }
          })
          setInternalChats(normalized)
        } catch (e) {
          console.error("Failed to fetch internal chats", e)
        }
      }
      fetchChats()
    }
  }, [activeTab, currentUser, currentStaff])

  // Fetch Messages or Ticket Details with Polling
  useEffect(() => {
    if (!selectedSessionId) return
    
    const selectedItem = sessions.find(s => s.id === selectedSessionId) || internalChats.find(s => s.id === selectedSessionId)
    if (!selectedItem) return

    const fetchDetails = async () => {
      try {
        if (selectedItem.type === 'chat') {
          const res = await fetch(`/api/support/messages?sessionId=${selectedSessionId}`)
          const data = await res.json()
          if (data.docs) setMessages(data.docs.map((m: any) => ({
            ...m,
            sender: m.senderType // Normalize sender field
          })))
        } else if (selectedItem.type === 'internal') {
           const res = await fetch(`/api/chat-messages?where[internalChat][equals]=${selectedSessionId}&sort=createdAt`)
           const data = await res.json()
           if (data.docs) setMessages(data.docs.map((m: any) => ({
             ...m,
             sender: m.senderType
           })))
        } else {
          // Fetch Ticket Details including replies
          const res = await fetch(`/api/contact-submissions/${selectedSessionId}`)
          const ticket = await res.json()
          
          const msgs = [
            {
              id: ticket.id,
              content: ticket.message,
              sender: 'user',
              timestamp: ticket.createdAt,
              status: 'read'
            }
          ]

          if (ticket.replies) {
            ticket.replies.forEach((r: any, idx: number) => {
              msgs.push({
                id: `${ticket.id}-reply-${idx}`,
                content: r.content,
                sender: 'agent',
                timestamp: r.sentAt,
                status: 'sent'
              })
            })
          }
          
          setMessages(msgs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()))
        }
      } catch (e) {
        console.error(e)
      }
    }

    fetchDetails() // Initial fetch

    // Poll for new messages every 3 seconds
    const intervalId = setInterval(fetchDetails, 3000)

    return () => clearInterval(intervalId)
  }, [selectedSessionId, sessions, internalChats])

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedSessionId) return
    
    const selectedItem = sessions.find(s => s.id === selectedSessionId) || internalChats.find(s => s.id === selectedSessionId)
    if (!selectedItem) return

    try {
      if (selectedItem.type === 'chat') {
        await fetch('/api/support/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            sessionId: selectedSessionId, 
            content: replyText,
            isInternal: isInternalNote 
          })
        })
        
        // Refresh messages immediately
        const res = await fetch(`/api/support/messages?sessionId=${selectedSessionId}`)
        const data = await res.json()
        if (data.docs) setMessages(data.docs.map((m: any) => ({
          ...m,
          sender: m.senderType
        })))
      } else if (selectedItem.type === 'internal') {
         await fetch('/api/chat-messages', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({
             internalChat: selectedSessionId,
             content: replyText,
             senderType: 'agent',
             senderName: currentUser?.name || 'Staff',
             isInternal: true // Mark as internal just in case
           })
         })
         
         const res = await fetch(`/api/chat-messages?where[internalChat][equals]=${selectedSessionId}&sort=createdAt`)
         const data = await res.json()
         if (data.docs) setMessages(data.docs.map((m: any) => ({
           ...m,
           sender: m.senderType
         })))
      } else if (selectedItem.type === 'ticket') {
        await fetch('/api/support/tickets/reply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticketId: selectedSessionId,
            content: replyText,
            staffId: currentStaff?.id
          })
        })
        
        // Refresh ticket details
        const res = await fetch(`/api/contact-submissions/${selectedSessionId}`)
        const ticket = await res.json()
        
        const msgs = [
          {
            id: ticket.id,
            content: ticket.message,
            sender: 'user',
            timestamp: ticket.createdAt,
            status: 'read'
          }
        ]

        if (ticket.replies) {
          ticket.replies.forEach((r: any, idx: number) => {
            msgs.push({
              id: `${ticket.id}-reply-${idx}`,
              content: r.content,
              sender: 'agent',
              timestamp: r.sentAt,
              status: 'sent'
            })
          })
        }
        
        setMessages(msgs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()))
      }
      setReplyText('')
      setIsInternalNote(false) // Reset mode
    } catch (e) {
      console.error(e)
    }
  }

  const handleAISuggest = async () => {
    if (!selectedSessionId) return;
    
    // Construct history for AI
    // Take last 10 messages
    const history = messages.slice(-10).map(m => ({
        role: (m.sender === 'agent' || m.sender === 'bot') ? 'assistant' : 'user',
        content: m.content
    }));

    setReplyText("✨ AI đang viết...");
    
    try {
        const res = await fetch('/api/support/ai/suggest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ history })
        });
        
        const data = await res.json();
        if (data.reply) {
            setReplyText(data.reply);
        } else {
            setReplyText("");
            alert("AI không thể tạo câu trả lời lúc này.");
        }
    } catch (e) {
        console.error(e);
        setReplyText("");
    }
  };

  const handleResolveTicket = async () => {
    if (!selectedSessionId) return
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedSessionId,
          status: 'resolved'
        })
      })

      if (res.ok) {
        // Update local state
        setSessions(prev => prev.map(s => 
          s.id === selectedSessionId ? { ...s, status: 'resolved' } : s
        ))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleAssignTicket = async () => {
    if (!selectedSessionId || !currentUser) return
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedSessionId,
          assignedAgent: currentUser.id,
          status: 'open'
        })
      })

      if (res.ok) {
         // Update local state
         setSessions(prev => prev.map(s => 
           s.id === selectedSessionId ? { ...s, status: 'open' } : s
         ))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleStaffClick = async (staffId: string, staffName: string) => {
    try {
       const res = await fetch('/api/support/internal/start', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ participantId: staffId })
       })
       const chat = await res.json()
       
       const normalizedChat = {
         id: chat.id,
         type: 'internal',
         customer: staffName, 
         lastMessage: chat.lastMessage || 'Start chatting',
         timestamp: chat.lastMessageAt || new Date().toISOString(),
         status: 'active',
         source: 'internal',
         avatar: staffName.charAt(0)
       }
       
       setInternalChats(prev => {
          const exists = prev.find(c => c.id === chat.id)
          if (exists) return prev
          return [normalizedChat, ...prev]
       })
       setSelectedSessionId(chat.id)
    } catch (e) {
       console.error(e)
    }
  }

  const fetchCannedResponses = async () => {
    try {
      const res = await fetch('/api/canned-responses?limit=100')
      const data = await res.json()
      setCannedResponses(data.docs || [])
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    if (showCannedModal) {
      fetchCannedResponses()
    }
  }, [showCannedModal])

  const handleCreateCanned = async () => {
    if (!newCannedContent) return
    try {
      const res = await fetch('/api/canned-responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shortcut: newCannedShortcut || `quick-${Date.now()}`,
          content: newCannedContent,
          category: 'general'
        })
      })
      if (res.ok) {
        setNewCannedShortcut('')
        setNewCannedContent('')
        setIsCreatingCanned(false)
        fetchCannedResponses()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleDeleteCanned = async (id: string) => {
    if(!confirm("Delete this response?")) return;
    try {
        await fetch(`/api/canned-responses/${id}`, { method: 'DELETE' })
        fetchCannedResponses()
    } catch(e) { console.error(e) }
  }

  const handleCreateGroup = async () => {
    try {
      const res = await fetch('/api/support/internal-chat/group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: groupName,
          participantIds: selectedStaffIds,
          type: groupType,
          department: groupType === 'department' ? selectedDepartment : undefined
        })
      })
      const chat = await res.json()
      
      const normalizedChat = {
         id: chat.id,
         type: 'internal',
         customer: chat.name, 
         lastMessage: chat.lastMessage || 'Group created',
         timestamp: chat.lastMessageAt || new Date().toISOString(),
         status: 'active',
         source: chat.type === 'department' ? 'department' : 'group',
         avatar: chat.name.charAt(0)
       }

       setInternalChats(prev => [normalizedChat, ...prev])
       setShowGroupModal(false)
       setGroupName('')
       setSelectedStaffIds([])
       setSelectedSessionId(chat.id)
    } catch (e) {
      console.error(e)
    }
  }

  const handleVideoCall = (platform: string = 'internal') => {
    if (!selectedSessionId) return;

    let url = '';
    
    if (platform === 'internal') {
        // Open Internal Video Call Window
        setShowVideoCall(true);
        
        // Send link to guest automatically
        const callLink = `${window.location.origin}/webapp/call/${selectedSessionId}`;
        const message = `📞 Mời bạn tham gia cuộc gọi video hỗ trợ: ${callLink}`;
        
        // Set reply text just in case
        setReplyText(message);
        
        // Auto-send the message
        const sendInvite = async () => {
            try {
                toast.info("Đang gửi lời mời video call...");
                if (selectedSession?.type === 'chat') {
                    const res = await fetch('/api/support/messages', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            sessionId: selectedSessionId, 
                            content: message,
                            isInternal: false 
                        })
                    });

                    if (!res.ok) {
                        throw new Error(`Server error: ${res.status}`);
                    }

                    // Refresh messages
                    const refreshRes = await fetch(`/api/support/messages?sessionId=${selectedSessionId}`);
                    const data = await refreshRes.json();
                    if (data.docs) setMessages(data.docs.map((m: any) => ({ ...m, sender: m.senderType })));
                    
                    toast.success("Đã gửi lời mời!");
                    setReplyText(""); // Clear input on success
                }
            } catch (e) {
                console.error("Failed to auto-send video invite", e);
                toast.error("Gửi lời mời thất bại. Vui lòng bấm Gửi thủ công.");
            }
        };
        sendInvite();
        
        return;
    }

    // External Platforms
    if (platform === 'google-meet') {
        url = 'https://meet.google.com/';
    } else if (platform === 'zoom') {
        url = 'https://zoom.us/join';
    } else if (platform === 'zalo') {
        url = 'https://zalo.me/';
    } else if (platform === 'whatsapp') {
        url = 'https://wa.me/';
    } else {
        // Jitsi Fallback
        const roomName = `IVY-Support-${selectedSessionId}`;
        url = `https://meet.jit.si/${roomName}`;
    }

    if (url) {
       window.open(url, '_blank');
       setReplyText(`📞 Mời bạn tham gia cuộc gọi video hỗ trợ: ${url}`);
    }
  }

  return (
    <div className="flex h-[calc(100vh-100px)] bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      {/* Sidebar - Session List */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50/50">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex justify-between items-center mb-4">
             <h2 className="font-bold text-lg text-gray-800">Tin nhắn</h2>
             {activeTab === 'staff' && (
               <button 
                 onClick={() => setShowGroupModal(true)}
                 className="p-1.5 bg-[#0ABAB5]/10 text-[#0ABAB5] rounded-full hover:bg-[#0ABAB5]/20"
                 title="Create Group Chat"
               >
                 <MoreVertical size={16} />
               </button>
             )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Tìm kiếm..." 
              className="w-full pl-9 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:border-[#0ABAB5] focus:ring-0 rounded-lg text-sm transition-all"
            />
          </div>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            <button 
              onClick={() => setActiveTab('customers')}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition-colors",
                activeTab === 'customers' ? "bg-[#0ABAB5]/10 text-[#0ABAB5]" : "hover:bg-gray-100 text-gray-600"
              )}
            >
              Khách hàng
            </button>
            <button 
              onClick={() => setActiveTab('staff')}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition-colors",
                activeTab === 'staff' ? "bg-[#0ABAB5]/10 text-[#0ABAB5]" : "hover:bg-gray-100 text-gray-600"
              )}
            >
              Nội bộ
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'customers' ? (
            sessions.map((session, idx) => (
            <div 
              key={`session-${session.id || idx}`}
              onClick={() => setSelectedSessionId(session.id)}
              className={cn(
                "p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors relative",
                selectedSessionId === session.id ? "bg-blue-50/50 hover:bg-blue-50/50" : ""
              )}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
                      {session.avatar}
                    </div>
                    {session.status === 'active_agent' && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <h3 className={cn("text-sm font-semibold text-gray-900")}>
                      {session.customer}
                    </h3>
                    <div className="flex items-center gap-1">
                      <span className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1",
                        session.type === 'ticket' ? "bg-purple-100 text-purple-600" : 
                        session.source === 'facebook' ? "bg-blue-100 text-blue-600" :
                        session.source === 'zalo' ? "bg-blue-50 text-blue-500" :
                        "bg-emerald-100 text-emerald-600"
                      )}>
                        {session.type === 'ticket' ? <Ticket size={10} /> : 
                         session.source === 'facebook' ? <Facebook size={10} /> :
                         session.source === 'zalo' ? <MessageCircle size={10} /> :
                         <MessageSquare size={10} />}
                        {session.type === 'ticket' ? 'Ticket' : 
                         session.source === 'facebook' ? 'Facebook' :
                         session.source === 'zalo' ? 'Zalo' :
                         session.source}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{new Date(session.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </div>
              <p className={cn("text-sm text-gray-500 line-clamp-1 mt-1")}>
                {session.lastMessage}
              </p>
            </div>
          ))
          ) : (
            <>
              {internalChats.map((chat, idx) => (
                <div 
                  key={`internal-${chat.id || idx}`}
                  onClick={() => setSelectedSessionId(chat.id)}
                  className={cn(
                    "p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors relative",
                    selectedSessionId === chat.id ? "bg-blue-50/50 hover:bg-blue-50/50" : ""
                  )}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center text-purple-700 font-bold">
                          {chat.avatar}
                        </div>
                      </div>
                      <div>
                        <h3 className={cn("text-sm font-semibold text-gray-900")}>
                          {chat.customer}
                        </h3>
                        <span className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded",
                          chat.source === 'department' ? "bg-purple-100 text-purple-600" : 
                          chat.source === 'group' ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"
                        )}>
                          {chat.source === 'department' ? 'Department' : chat.source === 'group' ? 'Group' : 'Direct'}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(chat.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <p className={cn("text-sm text-gray-500 line-clamp-1 mt-1")}>
                    {chat.lastMessage}
                  </p>
                </div>
              ))}

              <div className="p-2 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                All Staff
              </div>
              {staffList.filter(s => s.id !== currentUser?.id).map((staff, idx) => (
                <div 
                  key={`staff-${staff.id || idx}`}
                  onClick={() => handleStaffClick(staff.id, staff.name)}
                  className="p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors flex items-center gap-3"
                >
                   <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-xs">
                      {staff.name?.charAt(0) || 'S'}
                   </div>
                   <div>
                      <div className="text-sm font-medium text-gray-900">{staff.name}</div>
                      <div className="text-xs text-gray-500">{staff.role || 'Staff'}</div>
                   </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedSession ? (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                  {selectedSession.avatar}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{selectedSession.customer}</h3>
                  <span className="text-xs text-green-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    {selectedSession.status}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-gray-400">
                {/* Action Buttons */}
                {selectedSession.type === 'ticket' && (
                   <div className="flex gap-2">
                      <button onClick={handleAssignTicket} className="px-3 py-1 bg-blue-50 text-blue-600 text-xs rounded hover:bg-blue-100">Assign</button>
                      <button onClick={handleResolveTicket} className="px-3 py-1 bg-green-50 text-green-600 text-xs rounded hover:bg-green-100">Resolve</button>
                   </div>
                )}
                <div className="w-px h-6 bg-gray-200"></div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100 outline-none">
                      <MoreVertical size={20} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Ticket className="mr-2 h-4 w-4" />
                      <span>Create Ticket</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Mail className="mr-2 h-4 w-4" />
                      <span>Email Transcript</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShowCannedModal(true)}>
                      <MessageSquare className="mr-2 h-4 w-4" />
                      <span>Manage Canned Responses</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600">
                      <AlertCircle className="mr-2 h-4 w-4" />
                      <span>Block User</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30">
              {messages.map((msg, idx) => (
                <div key={msg.id || `msg-${idx}`} className={cn("flex gap-3", (msg.sender === 'agent' || msg.sender === 'bot') ? "flex-row-reverse" : "")}>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                    (msg.sender === 'agent' || msg.sender === 'bot') ? "bg-[#0ABAB5] text-white" : "bg-gray-200 text-gray-600",
                    msg.isInternal ? "bg-yellow-500 text-white" : ""
                  )}>
                    {(msg.sender === 'agent' || msg.sender === 'bot') ? 'IVY' : 'U'}
                  </div>
                  <div className={cn(
                    "max-w-[60%] p-4 rounded-2xl text-sm shadow-sm",
                    (msg.sender === 'agent' || msg.sender === 'bot')
                      ? "bg-[#0ABAB5] text-white rounded-tr-none" 
                      : "bg-white text-gray-800 border border-gray-100 rounded-tl-none",
                    msg.isInternal ? "bg-yellow-50 border-yellow-200 text-yellow-900" : ""
                  )}>
                    {msg.isInternal && <div className="text-[10px] font-bold uppercase tracking-wider mb-1 opacity-70 flex items-center gap-1"><AlertCircle size={10} /> Internal Note</div>}
                    <p>{msg.content}</p>
                    <div className={cn(
                      "text-[10px] mt-1 flex items-center gap-1",
                      (msg.sender === 'agent' || msg.sender === 'bot') ? "text-white/80 justify-end" : "text-gray-400",
                      msg.isInternal ? "text-yellow-700" : ""
                    )}>
                      {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                      {(msg.senderType === 'agent' || msg.senderType === 'bot') && <CheckCircle2 size={10} />}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Area */}
            <div className={cn("p-4 border-t border-gray-200 transition-colors", isInternalNote ? "bg-yellow-50" : "bg-white")}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setShowCannedModal(true)}
                    className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors"
                  >
                    /canned-response
                  </button>
                  <button 
                    onClick={() => {
                      setReplyText(prev => prev + " Vui lòng đặt lịch tại đây: [Đặt lịch ngay](/booking) ")
                    }}
                    className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors"
                  >
                    /booking-form
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Mode:</span>
                  <button 
                    onClick={() => setIsInternalNote(!isInternalNote)}
                    className={cn(
                      "text-xs px-3 py-1.5 rounded-full transition-colors flex items-center gap-1",
                      isInternalNote ? "bg-yellow-100 text-yellow-700 font-bold" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    )}
                  >
                    {isInternalNote ? <><AlertCircle size={12} /> Internal Note</> : "Public Reply"}
                  </button>
                </div>
              </div>
              <div className={cn(
                "flex items-end gap-3 p-3 rounded-xl border transition-all",
                isInternalNote ? "bg-white border-yellow-300 focus-within:border-yellow-500 focus-within:ring-1 focus-within:ring-yellow-500" : "bg-gray-50 border-gray-200 focus-within:border-[#0ABAB5] focus-within:ring-1 focus-within:ring-[#0ABAB5]"
              )}>
                <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <Paperclip size={20} />
                </button>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={isInternalNote ? "Viết ghi chú nội bộ (chỉ nhân viên thấy)..." : "Nhập tin nhắn phản hồi..."}
                  className="flex-1 bg-transparent border-none focus:ring-0 p-2 text-sm text-gray-800 resize-none max-h-32"
                  rows={1}
                />
                <button 
                  onClick={toggleVoiceInput}
                  className={cn("p-2 transition-colors rounded-full", isListening ? "text-red-500 bg-red-50 animate-pulse" : "text-gray-400 hover:text-gray-600")}
                  title="Voice Input"
                >
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <Smile size={20} />
                </button>
                <button 
                  onClick={handleAISuggest}
                  className="p-2 text-purple-500 hover:bg-purple-50 rounded-lg transition-colors"
                  title="AI Suggest Reply"
                >
                  <span className="text-xs font-bold">✨ AI</span>
                </button>
                <button 
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                  className={cn(
                    "p-2 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors",
                    isInternalNote ? "bg-yellow-500 hover:bg-yellow-600" : "bg-[#0ABAB5] hover:bg-[#08908d]"
                  )}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <MessageSquare size={40} className="text-gray-300" />
            </div>
            <p>Chọn một hội thoại để bắt đầu</p>
          </div>
        )}
      </div>

      {/* Right Sidebar - Customer Info (Optional) */}
      {selectedSession && (
        <div className="w-72 border-l border-gray-200 bg-white p-6 hidden xl:block">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-gray-500">
              {selectedSession.avatar}
            </div>
            <h3 className="font-bold text-gray-900">{selectedSession.customer}</h3>
            <p className="text-sm text-gray-500">
              {selectedSession.source === 'department' ? 'Department' : 
               selectedSession.source === 'group' ? 'Group Chat' :
               selectedSession.source === 'direct' ? 'Staff' : 'Customer'}
            </p>
          </div>

          <div className="space-y-6">
            {/* Actions */}
            <div className="grid grid-cols-3 gap-2">
              <button className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-50 hover:bg-blue-50 hover:text-blue-600 transition-colors text-gray-600">
                <Phone size={20} className="mb-1" />
                <span className="text-[10px] font-medium">Call</span>
              </button>
              <div className="flex flex-col items-center justify-center p-0 rounded-xl bg-gray-50 hover:bg-[#0ABAB5]/10 transition-colors text-gray-600 group relative">
                <div className="flex w-full h-full">
                    <button 
                        onClick={() => handleVideoCall('internal')}
                        className="flex-1 flex flex-col items-center justify-center p-2 rounded-l-xl hover:text-[#0ABAB5]"
                    >
                        <Video size={20} className="mb-1" />
                        <span className="text-[10px] font-medium">Video</span>
                    </button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="px-1 hover:bg-[#0ABAB5]/20 rounded-r-xl text-gray-400 hover:text-[#0ABAB5] outline-none flex items-center justify-center border-l border-gray-200">
                                <MoreVertical size={14} />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Call Options</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleVideoCall('internal')}>
                                <span>Internal Call (Default)</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleVideoCall('google-meet')}>
                                <span>Google Meet</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleVideoCall('zoom')}>
                                <span>Zoom</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleVideoCall('zalo')}>
                                <span>Zalo Call</span>
                            </DropdownMenuItem>
                             <DropdownMenuItem onClick={() => handleVideoCall('whatsapp')}>
                                <span>WhatsApp Call</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
              </div>
              <button className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-50 hover:bg-purple-50 hover:text-purple-600 transition-colors text-gray-600">
                <Mail size={20} className="mb-1" />
                <span className="text-[10px] font-medium">Email</span>
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Thông tin</h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-gray-600">
                  <Phone size={16} />
                  <span>---</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <Clock size={16} />
                  <span>GMT+7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Create Group Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 shadow-xl">
            <h3 className="text-lg font-bold mb-4">Create New Chat</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setGroupType('group')}
                    className={cn("flex-1 py-2 text-sm rounded-lg border", groupType === 'group' ? "bg-blue-50 border-blue-200 text-blue-700" : "border-gray-200")}
                  >
                    Group
                  </button>
                  <button 
                    onClick={() => setGroupType('department')}
                    className={cn("flex-1 py-2 text-sm rounded-lg border", groupType === 'department' ? "bg-blue-50 border-blue-200 text-blue-700" : "border-gray-200")}
                  >
                    Department
                  </button>
                </div>
              </div>

              {groupType === 'group' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
                  <input 
                    type="text" 
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0ABAB5] focus:border-transparent"
                    placeholder="e.g. Project Alpha"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select 
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0ABAB5] focus:border-transparent"
                  >
                    <option value="general">General</option>
                    <option value="medical">Medical</option>
                    <option value="booking">Booking</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Participants</label>
                <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
                  {staffList.filter(s => s.id !== currentUser?.id).map((staff, idx) => (
                    <label key={staff.id || `modal-staff-${idx}`} className="flex items-center gap-3 p-2 hover:bg-gray-50 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={selectedStaffIds.includes(staff.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStaffIds([...selectedStaffIds, staff.id])
                          } else {
                            setSelectedStaffIds(selectedStaffIds.filter(id => id !== staff.id))
                          }
                        }}
                        className="rounded border-gray-300 text-[#0ABAB5] focus:ring-[#0ABAB5]"
                      />
                      <span className="text-sm text-gray-700">{staff.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => setShowGroupModal(false)}
                  className="flex-1 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCreateGroup}
                  disabled={groupType === 'group' && !groupName}
                  className="flex-1 py-2 text-sm font-medium text-white bg-[#0ABAB5] hover:bg-[#099f9a] rounded-lg disabled:opacity-50"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Canned Responses Modal */}
      <Dialog open={showCannedModal} onOpenChange={setShowCannedModal}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Manage Canned Responses</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="shortcut">Shortcut (e.g., /hello)</Label>
              <Input
                id="shortcut"
                value={newCannedShortcut}
                onChange={(e) => setNewCannedShortcut(e.target.value)}
                placeholder="/shortcut"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="content">Response Content</Label>
              <Textarea
                id="content"
                value={newCannedContent}
                onChange={(e) => setNewCannedContent(e.target.value)}
                placeholder="Enter the full response text..."
              />
            </div>
            <Button onClick={handleCreateCanned}>Add Response</Button>

            <div className="mt-4 border-t pt-4">
              <h4 className="text-sm font-medium mb-2">Existing Responses</h4>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {cannedResponses.map((response) => (
                  <div key={response.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                    <div>
                      <div className="font-medium text-sm">{response.shortcut}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[400px]">{response.content}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCanned(response.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
                {cannedResponses.length === 0 && (
                  <div className="text-center text-sm text-gray-500 py-4">
                    No canned responses yet. Add one above.
                  </div>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Video Call Window */}
      <VideoCallWindow 
        isOpen={showVideoCall}
        onClose={() => setShowVideoCall(false)}
        targetUserId={selectedSession?.id || ''}
      />
    </div>
  )
}
