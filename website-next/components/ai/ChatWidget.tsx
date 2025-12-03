"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MessageCircle, X, Send, Bot, User, Minimize2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
    role: 'user' | 'bot';
    content: string;
}

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: 'Hello! How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg })
            });
            const data = await res.json();
            setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I'm having trouble connecting right now." }]);
        }
        setLoading(false);
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-4">
            {isOpen && (
                <Card className="w-[calc(100vw-3rem)] sm:w-[350px] h-[500px] max-h-[calc(100vh-10rem)] flex flex-col shadow-xl border-ivy-primary/20 mb-2 animate-in slide-in-from-bottom-10 fade-in duration-300">
                    <CardHeader className="bg-ivy-primary text-white p-4 rounded-t-lg flex flex-row justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Bot size={20} color="white" />
                            <span className="font-bold">IVY Assistant</span>
                        </div>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-white hover:bg-white/20 h-8 w-8"
                            onClick={() => setIsOpen(false)}
                        >
                            <Minimize2 size={18} color="white" />
                        </Button>
                    </CardHeader>
                    <CardContent className="flex-1 p-4 overflow-y-auto bg-gray-50" ref={scrollRef}>
                        <div className="space-y-4">
                            {messages.map((msg, i) => (
                                <div key={i} className={cn(
                                    "flex gap-2 max-w-[80%]",
                                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                                )}>
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                        msg.role === 'user' ? "bg-gray-200" : "bg-ivy-primary/10 text-ivy-primary"
                                    )}>
                                        {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                    </div>
                                    <div className={cn(
                                        "p-3 rounded-lg text-sm",
                                        msg.role === 'user' 
                                            ? "bg-ivy-primary text-white rounded-tr-none" 
                                            : "bg-white border border-gray-200 text-gray-800 rounded-tl-none"
                                    )}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex gap-2">
                                    <div className="w-8 h-8 rounded-full bg-ivy-primary/10 flex items-center justify-center">
                                        <Bot size={14} />
                                    </div>
                                    <div className="bg-white border border-gray-200 p-3 rounded-lg rounded-tl-none">
                                        <div className="flex gap-1">
                                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                    <div className="p-3 border-t bg-white">
                        <form 
                            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                            className="flex gap-2"
                        >
                            <Input 
                                value={input} 
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1"
                            />
                            <Button type="submit" size="icon" disabled={loading || !input.trim()}>
                                <Send size={18} />
                            </Button>
                        </form>
                    </div>
                </Card>
            )}

            <Button 
                onClick={() => setIsOpen(!isOpen)}
                className="h-14 w-14 rounded-full bg-ivy-primary hover:bg-ivy-primary/90 shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95 text-white"
            >
                {isOpen ? (
                    <X className="h-7 w-7 text-white" color="white" strokeWidth={2.5} />
                ) : (
                    <MessageCircle className="h-7 w-7 text-white" color="white" strokeWidth={2.5} />
                )}
            </Button>
        </div>
    )
}
