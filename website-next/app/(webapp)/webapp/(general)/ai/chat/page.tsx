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
    <div className="container mx-auto p-6 max-w-5xl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Bot className="h-8 w-8 text-primary" />
              AI Assistant Chat
            </h1>
            <p className="text-muted-foreground mt-1">
              Trò chuyện với AI để tra cứu thông tin và soạn thảo phản hồi khách hàng
            </p>
          </div>
          <Button onClick={handleClearChat} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset Chat
          </Button>
        </div>
      </div>

      {/* Quick Actions / Suggested Questions */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Gợi ý câu hỏi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {SUGGESTED_QUESTIONS.map((group, idx) => (
              <div key={idx}>
                <h3 className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                  {group.icon} {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.questions.map((q, qIdx) => (
                    <Button
                      key={qIdx}
                      variant="outline"
                      size="sm"
                      className="text-xs h-8 bg-background hover:bg-accent hover:text-accent-foreground transition-colors"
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

      {/* Chat Messages */}
      <Card className="mb-6 border-none shadow-none bg-transparent">
        <CardContent className="p-0">
          <div className="h-[600px] overflow-y-auto pr-4 space-y-6 custom-scrollbar">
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
        <Alert variant="destructive" className="mb-6">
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

      {/* Info Section */}
      <Card className="mt-6 bg-muted/30">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Hướng Dẫn Sử Dụng (Cập nhật Phase 8)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted-foreground">
            <div>
              <p className="font-semibold text-foreground mb-2">🤖 Khả năng mới:</p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <BarChart3 className="h-4 w-4 mt-0.5 text-primary" />
                  <span><strong>Phân tích doanh thu:</strong> Hỏi về doanh thu hôm nay, chi tiết tiền mặt/thẻ, hoặc so sánh với hôm qua.</span>
                </li>
                <li className="flex items-start gap-2">
                  <History className="h-4 w-4 mt-0.5 text-primary" />
                  <span><strong>Lịch sử khách hàng 360:</strong> Xem toàn bộ lịch sử đặt hẹn, mua hàng và tổng chi tiêu (LTV) của khách.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Bell className="h-4 w-4 mt-0.5 text-primary" />
                  <span><strong>Cảnh báo thông minh:</strong> Phát hiện khách đến muộn, nhắc sinh nhật, và cảnh báo tồn kho thấp.</span>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-foreground mb-2">💡 Mẹo đặt câu hỏi:</p>
              <ul className="list-disc list-inside space-y-1 ml-1">
                <li>"Doanh thu hôm nay thế nào?"</li>
                <li>"Tìm khách hàng Nguyễn Văn A và xem lịch sử"</li>
                <li>"Kiểm tra xem có ai check-in muộn không"</li>
                <li>"Soạn tin nhắn chúc mừng sinh nhật cho khách hàng hôm nay"</li>
              </ul>
              <div className="mt-4 bg-background p-3 rounded-md border border-border/50">
                <Badge variant="secondary" className="mr-2 text-xs">
                  Lưu ý
                </Badge>
                <span className="text-xs">
                  AI có thể mất 3-5 giây để phân tích dữ liệu phức tạp. Vui lòng kiên nhẫn khi thấy biểu tượng "Thinking Process".
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
