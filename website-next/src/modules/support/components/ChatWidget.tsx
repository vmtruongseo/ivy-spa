'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Send, Loader2, Minimize2, Maximize2, Phone, Video, Users, Download, Mic, MicOff } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAIVoice } from '@/hooks/use-ai-voice'

interface Message {
  id: string
  content: string
  sender: 'user' | 'bot'
  timestamp: Date
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      content: 'Xin chào! Tôi là trợ lý ảo IVY. Tôi có thể giúp gì cho bạn?',
      sender: 'bot',
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [visitorId, setVisitorId] = useState<string | null>(null)
  
  // Queue & Availability State
  const [queuePosition, setQueuePosition] = useState<number>(0)
  const [isAgentAvailable, setIsAgentAvailable] = useState<boolean>(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  // Voice Integration
  const { 
    isListening, 
    isSpeaking, 
    handsFreeMode, 
    setHandsFreeMode, 
    transcript, 
    toggleListening, 
    speak, 
    stopSpeaking 
  } = useAIVoice((text) => {
      setInputValue(text);
      if (handsFreeMode) {
          // Auto-send in hands-free mode
          setTimeout(() => handleSendMessage(text), 1000);
      }
  });

  // Sync transcript to input while listening
  useEffect(() => {
    if (isListening) {
        setInputValue(transcript);
    }
  }, [transcript, isListening]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Load session and history on mount
  useEffect(() => {
    const storedSessionId = localStorage.getItem('ivy_chat_session_id')
    let storedVisitorId = localStorage.getItem('ivy_chat_visitor_id')

    if (!storedVisitorId) {
      storedVisitorId = 'v_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
      localStorage.setItem('ivy_chat_visitor_id', storedVisitorId)
    }
    setVisitorId(storedVisitorId)

    if (storedSessionId) {
      setSessionId(storedSessionId)
      fetchHistory(storedSessionId)
    }
    
    // Mock Queue/Availability Check
    const checkStatus = () => {
      // Randomly simulate queue or availability
      const randomQueue = Math.floor(Math.random() * 3) // 0, 1, 2
      setQueuePosition(randomQueue)
      setIsAgentAvailable(randomQueue === 0)
    }
    
    checkStatus()
    const statusInterval = setInterval(checkStatus, 30000) // Check every 30s
    return () => clearInterval(statusInterval)
  }, [])

  // Poll for new messages
  useEffect(() => {
    if (!isOpen || !sessionId) return

    const interval = setInterval(() => {
      fetchHistory(sessionId)
    }, 5000)

    return () => clearInterval(interval)
  }, [isOpen, sessionId])

  useEffect(() => {
    scrollToBottom()
  }, [messages, isOpen])

  const fetchHistory = async (sid: string) => {
    try {
      const res = await fetch(`/api/chat?sessionId=${sid}`)
      const data = await res.json()
      if (data.docs) {
        const formattedMessages = data.docs.map((msg: any) => ({
          id: msg.id,
          content: msg.content,
          sender: msg.senderType === 'user' ? 'user' : 'bot',
          timestamp: new Date(msg.createdAt)
        }))
        // Merge with welcome message if needed, or just replace
        // For now, we keep the welcome message if history is empty, else replace
        if (formattedMessages.length > 0) {
          setMessages(formattedMessages)
        }
      }
    } catch (e) {
      console.error('Failed to fetch history', e)
    }
  }

  const handleSendMessage = async (customMessage?: string) => {
    const content = customMessage || inputValue;
    if (!content.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: content,
      sender: 'user',
      timestamp: new Date()
    }

    // Optimistic update
    setMessages(prev => [...prev, userMessage])
    if (!customMessage) setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage.content,
          sessionId: sessionId, // Send current session ID
          visitorId: visitorId // Send persistent visitor ID
        })
      })

      const data = await response.json()

      // Save session ID if new
      if (data.sessionId && data.sessionId !== sessionId) {
        setSessionId(data.sessionId)
        localStorage.setItem('ivy_chat_session_id', data.sessionId)
      }

      if (data.status === 'sent' && !data.reply) {
        // Message sent to agent, no immediate reply
        return
      }

      if (data.reply) {
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: data.reply,
          sender: 'bot',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, botMessage])
        
        if (handsFreeMode) {
            speak(data.reply.replace(/[*#]/g, ''))
        }
      }
    } catch (error) {
      console.error('Chat Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.',
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const requestCall = (type: 'voice' | 'video') => {
      const msg = type === 'voice' 
          ? "📞 Tôi muốn yêu cầu cuộc gọi thoại với nhân viên tư vấn." 
          : "📹 Tôi muốn yêu cầu cuộc gọi video với nhân viên tư vấn.";
      handleSendMessage(msg);
  }

  const handleExportTranscript = () => {
    const transcript = messages.map(m => `[${m.timestamp.toLocaleString()}] ${m.sender === 'user' ? 'You' : 'IVY'}: ${m.content}`).join('\n\n')
    const blob = new Blob([transcript], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ivy-chat-transcript-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "fixed z-[10000] bg-white shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ease-in-out",
              // Mobile: Always Full Screen
              isMobile ? "inset-0 w-full h-full rounded-none" : (
                // Desktop: Toggle between Sidebar and Popup
                isExpanded 
                  ? "top-0 right-0 bottom-0 w-[400px] h-full rounded-l-2xl border-l border-gray-200" // Sidebar
                  : "bottom-24 right-28 w-[380px] h-[600px] rounded-2xl border border-gray-200" // Popup (Larger & Moved up)
              )
            )}
          >
            {/* Header */}
            <div className="bg-[#0ABAB5] p-4 flex items-center justify-between text-white shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm">IVY Support</h3>
                  <p className="text-xs text-white/80">Luôn sẵn sàng hỗ trợ</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setHandsFreeMode(!handsFreeMode)}
                  className={cn("p-1.5 hover:bg-white/20 rounded-full transition-colors", handsFreeMode && "bg-white/20")}
                  title={handsFreeMode ? "Disable Hands-free" : "Enable Hands-free"}
                >
                  {handsFreeMode ? <Mic size={16} /> : <MicOff size={16} />}
                </button>
                {isAgentAvailable && (
                  <div className="flex gap-1 mr-2">
                      <button onClick={() => requestCall('voice')} className="p-1.5 hover:bg-white/20 rounded-full transition-colors" title="Call Support">
                          <Phone size={16} />
                      </button>
                      <button onClick={() => requestCall('video')} className="p-1.5 hover:bg-white/20 rounded-full transition-colors" title="Video Call">
                          <Video size={16} />
                      </button>
                  </div>
                )}
                <button 
                  onClick={handleExportTranscript}
                  className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                  title="Export Transcript"
                >
                  <Download size={16} />
                </button>
                
                {/* Expand/Collapse Button (Desktop Only) */}
                {!isMobile && (
                  <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                    title={isExpanded ? "Collapse" : "Expand"}
                  >
                    {isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                  </button>
                )}

                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-white/20 rounded-full transition-colors"
                  title="Close"
                >
                  <X size={18} />
                </button>
              </div>
            </div>


            {/* Queue Notification */}
            {queuePosition > 0 && (
              <div className="bg-yellow-50 p-2 text-xs text-yellow-700 flex items-center justify-center gap-2 border-b border-yellow-100 shrink-0">
                <Users size={12} />
                <span>Bạn đang ở vị trí <b>#{queuePosition}</b> trong hàng đợi.</span>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[80%] p-3 rounded-2xl text-sm",
                    msg.sender === 'user'
                      ? "bg-[#0ABAB5] text-white ml-auto rounded-tr-none"
                      : "bg-white text-gray-800 border border-gray-200 mr-auto rounded-tl-none shadow-sm"
                  )}
                >
                  {/* Render content with Markdown */}
                  {msg.sender === 'user' ? (
                    <div className="whitespace-pre-wrap">
                      {(() => {
                        const urlRegex = /(https?:\/\/[^\s]+)/g;
                        const parts = msg.content.split(urlRegex);
                        return parts.map((part, i) => {
                          if (part.match(urlRegex)) {
                            return (
                              <a 
                                key={i} 
                                href={part} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="underline break-all text-white"
                              >
                                {part}
                              </a>
                            );
                          }
                          return part;
                        });
                      })()}
                    </div>
                  ) : (
                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 prose-headings:my-2 prose-headings:text-sm prose-headings:font-bold text-gray-800">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          a: ({node, ...props}) => (
                            <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all" />
                          ),
                          ul: ({node, ...props}) => (
                            <ul {...props} className="list-disc pl-4 space-y-1" />
                          ),
                          ol: ({node, ...props}) => (
                            <ol {...props} className="list-decimal pl-4 space-y-1" />
                          )
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="bg-white text-gray-800 border border-gray-200 mr-auto rounded-2xl rounded-tl-none shadow-sm p-3 w-16 flex items-center justify-center">
                  <Loader2 size={16} className="animate-spin text-[#0ABAB5]" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 bg-white border-t border-gray-100 shrink-0">
              <div className="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-2 border border-gray-200 focus-within:border-[#0ABAB5] focus-within:ring-1 focus-within:ring-[#0ABAB5] transition-all">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Nhập tin nhắn..."
                  className="flex-1 bg-transparent outline-none text-sm text-gray-700 placeholder:text-gray-400"
                  disabled={isLoading}
                />
                <button
                  onClick={toggleListening}
                  className={cn(
                    "p-1.5 rounded-full transition-colors",
                    isListening ? "bg-red-100 text-red-500" : "hover:bg-gray-200 text-gray-500"
                  )}
                  title={isListening ? "Stop Listening" : "Start Listening"}
                >
                  {isListening ? <Loader2 className="animate-spin" size={18} /> : <Mic size={18} />}
                </button>
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isLoading}
                  className="p-1.5 bg-[#0ABAB5] text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#08908d] transition-colors"
                >
                  <Send size={14} />
                </button>
              </div>
              <div className="text-center mt-2">
                <p className="text-[10px] text-gray-400">Powered by IVY AI</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className={cn(
              "fixed z-[10000] w-14 h-14 bg-[#0ABAB5] rounded-full shadow-lg flex items-center justify-center text-white hover:bg-[#08908d] transition-colors",
              "left-5 lg:left-auto lg:right-28", // Mobile: Left, Desktop: Right (near contact)
              "bottom-24 lg:bottom-6", // Responsive bottom (higher on mobile to clear nav)
              "pb-[env(safe-area-inset-bottom)]" // Safe area
            )}
          >
            <MessageSquare size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
