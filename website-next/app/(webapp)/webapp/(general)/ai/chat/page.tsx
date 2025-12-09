'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Bot, 
  Send, 
  Loader2, 
  User, 
  Sparkles, 
  RefreshCw, 
  MessageSquare, 
  Brain, 
  ChevronDown, 
  ChevronUp,
  BarChart3,
  History,
  Bell
} from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../../../../../components/ui/collapsible'

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  isThinking?: boolean
  steps?: string[] // For grouping thinking steps
}

const SUGGESTED_QUESTIONS = [
  {
    category: 'Analytics',
    icon: <BarChart3 className="h-3 w-3" />,
    questions: [
      "Doanh thu hôm nay là bao nhiêu?",
      "Báo cáo doanh thu theo phương thức thanh toán",
      "Tỷ lệ doanh thu dịch vụ vs sản phẩm"
    ]
  },
  {
    category: 'CRM',
    icon: <History className="h-3 w-3" />,
    questions: [
      "Tìm thông tin khách hàng Sarah",
      "Lịch sử mua hàng của khách hàng [Tên]",
      "Tổng chi tiêu (LTV) của khách hàng [Tên]"
    ]
  },
  {
    category: 'Alerts',
    icon: <Bell className="h-3 w-3" />,
    questions: [
      "Tôi có thông báo gì mới không?",
      "Kiểm tra khách check-in muộn",
      "Hôm nay có khách nào sinh nhật không?"
    ]
  },
  {
    category: 'General',
    icon: <Sparkles className="h-3 w-3" />,
    questions: [
      "Giá dịch vụ trị mụn là bao nhiêu?",
      "Soạn tin nhắn nhắc lịch hẹn cho khách",
      "Chính sách bảo hành sản phẩm"
    ]
  }
]

export default function AIChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Xin chào! Tôi là AI Assistant của IVY Beauty & Spa. Tôi đã được nâng cấp với khả năng phân tích doanh thu, tra cứu lịch sử khách hàng và cảnh báo thông minh. Bạn cần giúp gì?',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          conversationHistory: messages.slice(-10), // Last 10 messages for context
          enableThinking: true, // Always enable thinking for better transparency
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      const newMessages: Message[] = []

      // Group intermediate steps into a single "Thinking" block
      if (data.conversationSteps && Array.isArray(data.conversationSteps) && data.conversationSteps.length > 0) {
        newMessages.push({
          role: 'system',
          content: 'Thinking Process',
          timestamp: new Date(),
          isThinking: true,
          steps: data.conversationSteps.map((step: any) => step.content)
        })
      }

      // Add final AI response
      newMessages.push({
        role: 'assistant',
        content: data.response || 'Xin lỗi, tôi không thể trả lời lúc này.',
        timestamp: new Date(),
      })

      setMessages((prev) => [...prev, ...newMessages])
    } catch (err: any) {
      console.error('AI Chat error:', err)
      setError('Không thể kết nối với AI. Vui lòng thử lại.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: 'Chat đã được reset. Tôi sẵn sàng giúp bạn!',
        timestamp: new Date(),
      },
    ])
    setError(null)
  }

  return (
    <div className="h-[calc(100vh-4rem)] p-4 max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Left Column: Chat Interface (3/4) */}
      <div className="lg:col-span-3 flex flex-col gap-4 h-full">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              AI Assistant
            </h1>
            <p className="text-muted-foreground">Trợ lý ảo thông minh hỗ trợ quản lý vận hành</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setMessages([])}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Làm mới
          </Button>
        </div>

        {/* Chat Messages */}
        <Card className="flex-1 overflow-hidden flex flex-col shadow-sm border-muted">
          <CardContent className="p-0 flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
              {messages.map((message, index) => {
                // Render Thinking Process
                if (message.isThinking && message.steps) {
                  return (
                    <div key={index} className="flex gap-3 justify-start w-full">
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <Brain className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="max-w-[85%] w-full">
                        <Collapsible defaultOpen={true}>
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="p-0 h-auto hover:bg-transparent text-muted-foreground flex items-center gap-1 mb-2">
                              <span className="text-xs font-medium">Thinking Process ({message.steps.length} steps)</span>
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="bg-muted/50 rounded-md p-3 space-y-2 text-xs font-mono text-muted-foreground border border-border/50">
                              {message.steps.map((step, sIdx) => (
                                <div key={sIdx} className="flex gap-2 items-start">
                                  <span className="opacity-50">{sIdx + 1}.</span>
                                  <span className="whitespace-pre-wrap">{step}</span>
                                </div>
                              ))}
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      </div>
                    </div>
                  )
                }

                // Render Normal Messages
                return (
                  <div
                    key={index}
                    className={`flex gap-3 ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shadow-sm">
                          <Bot className="h-5 w-5 text-primary" />
                        </div>
                      </div>
                    )}

                    <div
                      className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-none'
                          : 'bg-card border border-border/50 rounded-tl-none'
                      }`}
                    >
                      <div className="text-sm leading-relaxed whitespace-pre-wrap markdown-content">
                        {message.content}
                      </div>
                      <span className={`text-[10px] mt-1 block ${
                        message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                      }`}>
                        {message.timestamp.toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {message.role === 'user' && (
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-sm">
                          <User className="h-5 w-5 text-primary-foreground" />
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              {isLoading && (
                <div className="flex gap-3 justify-start animate-pulse">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-2xl rounded-tl-none px-5 py-3 flex items-center gap-3">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">AI đang phân tích dữ liệu...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Input Area */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập câu hỏi của bạn... (Enter để gửi, Shift+Enter để xuống dòng)"
                className="min-h-[80px] resize-none"
                disabled={isLoading}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                size="lg"
                className="self-end"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Sidebar (1/4) */}
      <div className="hidden lg:flex flex-col gap-4 h-full overflow-y-auto">
        {/* Suggested Questions */}
        <Card className="flex-1 flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Gợi ý câu hỏi
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            <div className="space-y-6">
              {SUGGESTED_QUESTIONS.map((group, idx) => (
                <div key={idx}>
                  <h3 className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                    {group.icon} {group.category}
                  </h3>
                  <div className="flex flex-col gap-2">
                    {group.questions.map((q, qIdx) => (
                      <Button
                        key={qIdx}
                        variant="outline"
                        size="sm"
                        className="text-xs h-auto py-2 justify-start text-left whitespace-normal bg-background hover:bg-accent hover:text-accent-foreground transition-colors"
                        onClick={() => setInput(q)}
                      >
                        {q}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Bot className="h-4 w-4" />
              Hướng Dẫn
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground space-y-2">
              <p><strong>Phân tích:</strong> Hỏi về doanh thu, khách hàng, tồn kho.</p>
              <p><strong>Cảnh báo:</strong> Kiểm tra khách muộn, sinh nhật.</p>
              <div className="mt-2 bg-background p-2 rounded border border-border/50">
                <span className="block text-[10px] italic">
                  AI có thể mất 3-5s để suy nghĩ.
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
