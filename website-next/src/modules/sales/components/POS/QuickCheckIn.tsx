'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Phone, QrCode, Delete, ArrowRight, Search, UserCheck, Keyboard } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface QuickCheckInProps {
    onCheckIn: (identifier: string, type: 'phone' | 'qr') => void;
}

export default function QuickCheckIn({ onCheckIn }: QuickCheckInProps) {
    const [mode, setMode] = useState<'phone' | 'qr'>('phone');
    const [inputValue, setInputValue] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Auto-focus on desktop when switching to phone mode
    useEffect(() => {
        if (mode === 'phone' && window.matchMedia('(min-width: 1024px)').matches) {
            inputRef.current?.focus();
        }
    }, [mode]);

    const handleNumberClick = (num: string) => {
        setInputValue(prev => prev + num);
        inputRef.current?.focus();
    };

    const handleDelete = () => {
        setInputValue(prev => prev.slice(0, -1));
        inputRef.current?.focus();
    };

    const handleClear = () => {
        setInputValue('');
        inputRef.current?.focus();
    };

    const handleSubmit = () => {
        if (inputValue.length < 3) {
            toast.error('Please enter a valid phone number or booking code');
            return;
        }
        onCheckIn(inputValue, 'phone');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full w-full p-4 bg-slate-50/50">
            <Card className="w-full max-w-md shadow-lg border-slate-200">
                <CardHeader className="text-center pb-2">
                    <CardTitle className="text-2xl font-playfair text-ivy-primary">Quick Check-in</CardTitle>
                    <CardDescription>Enter phone number, booking code, or scan QR</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="phone" value={mode} onValueChange={(v) => setMode(v as 'phone' | 'qr')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-6">
                            <TabsTrigger value="phone" className="flex items-center gap-2">
                                <Keyboard className="w-4 h-4" /> Manual Entry
                            </TabsTrigger>
                            <TabsTrigger value="qr" className="flex items-center gap-2">
                                <QrCode className="w-4 h-4" /> Scan QR
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="phone" className="space-y-6">
                            {/* Display */}
                            <div className="relative">
                                <Input 
                                    ref={inputRef}
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    className="text-center text-2xl font-bold h-16 tracking-widest bg-white border-2 focus-visible:ring-ivy-primary"
                                    placeholder="Phone / Booking Code"
                                    autoComplete="off"
                                />
                                {inputValue && (
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                                        onClick={handleClear}
                                    >
                                        <Delete className="w-5 h-5" />
                                    </Button>
                                )}
                            </div>

                            {/* Keypad */}
                            <div className="grid grid-cols-3 gap-3">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                                    <Button
                                        key={num}
                                        variant="outline"
                                        className="h-16 text-2xl font-medium hover:bg-ivy-primary/10 hover:text-ivy-primary hover:border-ivy-primary transition-colors"
                                        onClick={() => handleNumberClick(num.toString())}
                                    >
                                        {num}
                                    </Button>
                                ))}
                                <Button
                                    variant="outline"
                                    className="h-16 text-xl font-medium text-slate-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200"
                                    onClick={handleDelete}
                                >
                                    ⌫
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 text-2xl font-medium hover:bg-ivy-primary/10 hover:text-ivy-primary hover:border-ivy-primary"
                                    onClick={() => handleNumberClick('0')}
                                >
                                    0
                                </Button>
                                <Button
                                    className="h-16 text-xl font-bold bg-ivy-primary hover:bg-ivy-primary/90 text-white shadow-md shadow-ivy-primary/20"
                                    onClick={handleSubmit}
                                >
                                    <ArrowRight className="w-6 h-6" />
                                </Button>
                            </div>
                        </TabsContent>

                        <TabsContent value="qr" className="flex flex-col items-center justify-center py-8 space-y-6">
                            <div className="relative w-64 h-64 bg-black rounded-2xl overflow-hidden flex items-center justify-center shadow-inner border-4 border-slate-200">
                                {isScanning ? (
                                    <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center text-white/70">
                                        <div className="w-full h-1 bg-red-500/50 absolute top-1/2 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
                                        <p className="mt-32 text-sm">Camera Active</p>
                                    </div>
                                ) : (
                                    <QrCode className="w-24 h-24 text-slate-300" />
                                )}
                                
                                {/* Corner markers */}
                                <div className="absolute top-4 left-4 w-8 h-8 border-t-4 border-l-4 border-ivy-primary rounded-tl-lg"></div>
                                <div className="absolute top-4 right-4 w-8 h-8 border-t-4 border-r-4 border-ivy-primary rounded-tr-lg"></div>
                                <div className="absolute bottom-4 left-4 w-8 h-8 border-b-4 border-l-4 border-ivy-primary rounded-bl-lg"></div>
                                <div className="absolute bottom-4 right-4 w-8 h-8 border-b-4 border-r-4 border-ivy-primary rounded-br-lg"></div>
                            </div>

                            <div className="text-center space-y-2">
                                <h3 className="font-medium text-lg">Scan Customer QR Code</h3>
                                <p className="text-sm text-slate-500 max-w-[200px] mx-auto">
                                    Point the camera at the QR code on the customer's mobile device
                                </p>
                            </div>

                            <Button 
                                size="lg" 
                                className={cn(
                                    "w-full font-medium",
                                    isScanning ? "bg-red-500 hover:bg-red-600" : "bg-ivy-primary hover:bg-ivy-primary/90"
                                )}
                                onClick={() => setIsScanning(!isScanning)}
                            >
                                {isScanning ? 'Stop Scanning' : 'Start Camera'}
                            </Button>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
