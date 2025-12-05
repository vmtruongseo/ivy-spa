'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Bot, Send, Loader2, User, Sparkles, RefreshCw, MessageSquare } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function AIChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Xin chào! Tôi là AI Assistant của IVY Beauty & Spa. Tôi có thể giúp bạn tra cứu thông tin về dịch vụ, sản phẩm, chính sách, và hỗ trợ soạn thảo câu trả lời cho khách hàng. Bạn cần giúp gì?',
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
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Add intermediate conversation steps (function calls) if present
      const intermediateMessages: Message[] = []
      if (data.conversationSteps && Array.isArray(data.conversationSteps)) {
        for (const step of data.conversationSteps) {
          intermediateMessages.push({
            role: 'assistant',
            content: step.content,
            timestamp: new Date(),
          })
        }
      }

      // Add final AI response
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response || 'Xin lỗi, tôi không thể trả lời lúc này.',
        timestamp: new Date(),
      }

      // Add all messages (intermediate steps + final response) to UI
      setMessages((prev) => [...prev, ...intermediateMessages, assistantMessage])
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

      {/* Quick Actions */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Câu Hỏi Gợi Ý
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInput('Giá dịch vụ trị mụn là bao nhiêu?')}
            >
              Giá dịch vụ
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInput('Chính sách hoàn tiền như thế nào?')}
            >
              Chính sách
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInput('Sản phẩm nào phù hợp với da nhạy cảm?')}
            >
              Tư vấn sản phẩm
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setInput('Soạn câu trả lời cho khách hỏi về quy trình chăm sóc da')
              }
            >
              Soạn phản hồi
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Chat Messages */}
      <Card className="mb-6">
        <CardContent className="p-0">
          <div className="h-[500px] overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                )}

                <div
                  className={`max-w-[70%] rounded-lg p-4 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <span className="text-xs opacity-70 mt-2 block">
                    {message.timestamp.toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {message.role === 'user' && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-foreground" />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Đang suy nghĩ...</span>
                  </div>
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
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Hướng Dẫn Sử Dụng
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong>AI có thể giúp bạn:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Tra cứu thông tin dịch vụ, sản phẩm, giá cả</li>
              <li>Tìm kiếm chính sách (hoàn tiền, đổi trả, bảo hành)</li>
              <li>Soạn thảo câu trả lời chuyên nghiệp cho khách hàng</li>
              <li>Tư vấn lựa chọn sản phẩm/dịch vụ phù hợp</li>
              <li>Giải đáp thắc mắc về quy trình điều trị</li>
            </ul>
            <div className="mt-4">
              <Badge variant="outline" className="mr-2">
                Tips
              </Badge>
              <span className="text-sm text-muted-foreground">
                Hỏi cụ thể để nhận câu trả lời chính xác. Ví dụ: "Liệu trình trị mụn cho da
                dầu có giá bao nhiêu và kéo dài bao lâu?"
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
