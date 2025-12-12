'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { 
    Bot, 
    Send, 
    User, 
    MessageCircle, 
    X, 
    Minimize2, 
    Brain,
    Mic,
    MicOff,
    Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAIVoice } from '@/hooks/use-ai-voice'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface Message {
    role: 'user' | 'assistant' | 'system'
    content: string
    timestamp: Date
    isThinking?: boolean
    steps?: string[]
}

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: 'Xin chào! Tôi là AI Assistant nội bộ. Tôi có thể giúp gì cho bạn?',
            timestamp: new Date(),
        },
    ])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Voice Hook
    const { 
        isListening, 
        handsFreeMode, 
        setHandsFreeMode, 
        transcript, 
        toggleListening, 
        speak
    } = useAIVoice((text) => {
        setInput(text);
        if (handsFreeMode) {
            setTimeout(() => handleSendWithText(text), 1000);
        }
    });

    // Sync transcript to input
    useEffect(() => {
        if (isListening) {
            setInput(transcript);
        }
    }, [transcript, isListening]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages, isOpen])

    const handleSendWithText = async (text: string) => {
        if (!text.trim() || isLoading) return

        const userMessage: Message = {
            role: 'user',
            content: text,
            timestamp: new Date(),
        }
        
        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        try {
            // Call Internal AI API
            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    history: messages.map(m => ({ role: m.role, content: m.content })),
                    enableThinking: true
                }),
            })

            if (!response.ok) throw new Error('Failed to send message')

            const data = await response.json()
            
            const assistantMessage: Message = {
                role: 'assistant',
                content: data.response,
                timestamp: new Date(),
                isThinking: data.isThinking,
                steps: data.steps || data.conversationSteps
            }

            setMessages(prev => [...prev, assistantMessage])

            // Auto-speak if hands-free
            if (handsFreeMode) {
                const cleanText = data.response.replace(/[*#]/g, '')
                speak(cleanText)
            }

        } catch (error) {
            console.error('Error sending message:', error)
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.',
                timestamp: new Date()
            }])
        } finally {
            setIsLoading(false)
        }
    }

    const handleSend = () => {
        handleSendWithText(input)
    }

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end space-y-4 print:hidden">
            {isOpen && (
                <Card className="w-[calc(100vw-2rem)] sm:w-[400px] h-[600px] max-h-[calc(100vh-8rem)] flex flex-col shadow-2xl border-ivy-primary/20 mb-2 animate-in slide-in-from-bottom-10 fade-in duration-300 bg-white/95 backdrop-blur-sm">
                    <CardHeader className="bg-ivy-primary text-white p-4 rounded-t-lg flex flex-row justify-between items-center shrink-0">
                        <div className="flex items-center gap-2">
                            <Sparkles size={20} className="text-yellow-300" />
                            <div className="flex flex-col">
                                <span className="font-bold text-sm">IVY Assistant</span>
                                <span className="text-[10px] opacity-80">Internal Operations AI</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            {/* Hands-free Toggle */}
                            <div className="flex items-center gap-1 mr-2 bg-white/10 px-2 py-1 rounded-full">
                                <Switch 
                                    id="widget-hands-free" 
                                    checked={handsFreeMode}
                                    onCheckedChange={setHandsFreeMode}
                                    className="scale-75 data-[state=checked]:bg-green-400"
                                />
                                <Label htmlFor="widget-hands-free" className="cursor-pointer">
                                    {handsFreeMode ? <Mic size={14} className="text-green-300" /> : <MicOff size={14} className="text-gray-300" />}
                                </Label>
                            </div>

                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-white hover:bg-white/20 h-8 w-8"
                                onClick={() => setIsOpen(false)}
                            >
                                <Minimize2 size={18} />
                            </Button>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="flex-1 p-4 overflow-y-auto bg-gray-50/50" ref={scrollRef}>
                        <div className="space-y-4">
                            {messages.map((msg, i) => (
                                <div key={i} className={cn(
                                    "flex gap-2 max-w-[90%]",
                                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                                )}>
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                                        msg.role === 'user' ? "bg-white border border-gray-200" : "bg-ivy-primary text-white"
                                    )}>
                                        {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                    </div>
                                    
                                    <div className="flex flex-col gap-1">
                                        {/* Thinking Process */}
                                        {msg.isThinking && msg.steps && (
                                            <div className="bg-blue-50 border border-blue-100 rounded-lg p-2 text-xs text-blue-800 mb-1">
                                                <div className="flex items-center gap-1 font-semibold mb-1">
                                                    <Brain size={12} />
                                                    Thinking Process
                                                </div>
                                                <ul className="list-disc list-inside space-y-0.5 pl-1">
                                                    {msg.steps.map((step, idx) => (
                                                        <li key={idx} className="opacity-80">{step}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        <div className={cn(
                                            "p-3 rounded-2xl text-sm shadow-sm overflow-hidden",
                                            msg.role === 'user' 
                                                ? "bg-ivy-primary text-white rounded-tr-none" 
                                                : "bg-white border border-gray-200 text-gray-800 rounded-tl-none"
                                        )}>
                                            {msg.role === 'user' ? (
                                                msg.content
                                            ) : (
                                                <div className="prose prose-sm max-w-none dark:prose-invert">
                                                    <ReactMarkdown 
                                                        remarkPlugins={[remarkGfm]}
                                                        components={{
                                                            table: ({node, ...props}) => (
                                                                <div className="overflow-x-auto my-2 rounded-md border border-gray-200">
                                                                    <table className="w-full text-sm border-collapse" {...props} />
                                                                </div>
                                                            ),
                                                            thead: ({node, ...props}) => <thead className="bg-gray-50 border-b border-gray-200" {...props} />,
                                                            th: ({node, ...props}) => <th className="px-3 py-2 text-left font-semibold text-gray-700 border-r border-gray-200 last:border-r-0" {...props} />,
                                                            td: ({node, ...props}) => <td className="px-3 py-2 border-r border-gray-200 last:border-r-0" {...props} />,
                                                            ul: ({node, ...props}) => <ul className="list-disc pl-4 my-2 space-y-1" {...props} />,
                                                            ol: ({node, ...props}) => <ol className="list-decimal pl-4 my-2 space-y-1" {...props} />,
                                                            li: ({node, ...props}) => <li className="pl-1" {...props} />,
                                                            strong: ({node, ...props}) => <strong className="font-semibold text-ivy-primary" {...props} />,
                                                            p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                                                        }}
                                                    >
                                                        {msg.content}
                                                    </ReactMarkdown>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            
                            {isLoading && (
                                <div className="flex gap-2">
                                    <div className="w-8 h-8 rounded-full bg-ivy-primary text-white flex items-center justify-center shadow-sm">
                                        <Bot size={14} />
                                    </div>
                                    <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm">
                                        <div className="flex gap-1">
                                            <span className="w-2 h-2 bg-ivy-primary/60 rounded-full animate-bounce" />
                                            <span className="w-2 h-2 bg-ivy-primary/60 rounded-full animate-bounce delay-75" />
                                            <span className="w-2 h-2 bg-ivy-primary/60 rounded-full animate-bounce delay-150" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>

                    <div className="p-3 border-t bg-white shrink-0">
                        <form 
                            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                            className="flex gap-2 items-center"
                        >
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className={cn(
                                    "shrink-0 transition-colors",
                                    isListening ? "text-red-500 bg-red-50 hover:bg-red-100" : "text-gray-500 hover:bg-gray-100"
                                )}
                                onClick={toggleListening}
                            >
                                {isListening ? <MicOff size={20} className="animate-pulse" /> : <Mic size={20} />}
                            </Button>

                            <Input 
                                value={input} 
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={isListening ? "Listening..." : "Ask AI Assistant..."}
                                className="flex-1"
                            />
                            
                            <Button 
                                type="submit" 
                                size="icon" 
                                disabled={isLoading || !input.trim()}
                                className="bg-ivy-primary hover:bg-ivy-primary/90 text-white shrink-0"
                            >
                                <Send size={18} />
                            </Button>
                        </form>
                    </div>
                </Card>
            )}

            <Button 
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "h-14 w-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95",
                    isOpen ? "bg-gray-500 hover:bg-gray-600" : "bg-ivy-primary hover:bg-ivy-primary/90 animate-bounce-subtle"
                )}
            >
                {isOpen ? (
                    <X className="h-7 w-7 text-white" strokeWidth={2.5} />
                ) : (
                    <div className="relative">
                        <Sparkles className="h-7 w-7 text-white" strokeWidth={2.5} />
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
                        </span>
                    </div>
                )}
            </Button>
        </div>
    )
}
