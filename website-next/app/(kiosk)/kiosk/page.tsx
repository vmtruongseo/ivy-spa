"use client";

import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from "@/components/ui/card";
import { QrCode, Monitor, Info, Calendar, Plus, HelpCircle, Smartphone, FileText, BookOpen } from "lucide-react";
import Image from 'next/image';
import { QRCodeSVG } from 'qrcode.react';

import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";

export default function KioskLandingPage() {
    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Ambient Background Elements */}
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-ivy-primary/10 to-transparent pointer-events-none" />
            <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-ivy-primary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-6xl w-full flex flex-col gap-10 relative z-10">
                {/* ... existing code ... */}
                {/* Header Section */}
                <div className="text-center space-y-4">
                    <div className="relative w-48 h-20 mx-auto">
                        <Image
                            src="/images/SVG/logo-ivy-beauty-spa-2025.svg"
                            alt="IVY Spa Logo"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                    <div>
                        <h1 className="text-3xl md:text-4xl font-playfair font-bold text-gray-900 leading-tight">
                            Welcome to <span className="text-ivy-primary">IVY Beauty & Spa</span>
                        </h1>
                        <p className="text-base md:text-lg text-gray-500 font-medium tracking-wide mt-1 uppercase">
                            Luxury Medical Aesthetics
                        </p>
                    </div>
                </div>

                {/* ... (keep existing grids) ... */}
                {/* Primary Actions (Row 1: Large Buttons) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">
                    {/* Check-in Option */}
                    <Link href="/kiosk/checkin" className="group">
                        <Card className="h-56 flex flex-col items-center justify-center text-center p-6 transition-all duration-300 border-2 border-transparent hover:border-ivy-primary/50 shadow-lg hover:shadow-2xl bg-white hover:-translate-y-1 rounded-3xl cursor-pointer">
                            <CardContent className="space-y-4 flex flex-col items-center p-0">
                                <div className="w-20 h-20 rounded-full bg-ivy-primary/10 flex items-center justify-center group-hover:bg-ivy-primary group-hover:text-white transition-colors duration-300 text-ivy-primary">
                                    <QrCode size={40} strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-playfair font-bold text-gray-900 group-hover:text-ivy-primary transition-colors">
                                        Self Check-in
                                    </h2>
                                    <p className="text-gray-500 text-sm mt-2">
                                        Already have an appointment?
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* New Booking Option */}
                    <Link href="/kiosk/booking" className="group">
                        <Card className="h-56 flex flex-col items-center justify-center text-center p-6 transition-all duration-300 border-2 border-transparent hover:border-purple-500/50 shadow-lg hover:shadow-2xl bg-white hover:-translate-y-1 rounded-3xl cursor-pointer">
                            <CardContent className="space-y-4 flex flex-col items-center p-0">
                                <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-colors duration-300 text-purple-500">
                                    <div className="relative">
                                        <Plus className="absolute -top-1 -right-1" size={16} />
                                        <Calendar size={40} strokeWidth={1.5} />
                                    </div>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-playfair font-bold text-gray-900 group-hover:text-purple-500 transition-colors">
                                        New Booking
                                    </h2>
                                    <p className="text-gray-500 text-sm mt-2">
                                        Schedule a new service now
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* Secondary Actions (Row 2: Smaller Buttons) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto w-full">


                    {/* Consent Forms Library Option */}
                    <Link href="/kiosk/consents" className="group">
                        <Card className="h-40 flex flex-col items-center justify-center text-center p-4 transition-all duration-300 border border-gray-100 hover:border-pink-500/50 shadow-md hover:shadow-xl bg-white hover:-translate-y-1 rounded-2xl cursor-pointer">
                            <CardContent className="space-y-2 flex flex-col items-center p-0">
                                <div className="w-12 h-12 rounded-full bg-pink-500/10 flex items-center justify-center group-hover:bg-pink-500 group-hover:text-white transition-colors duration-300 text-pink-500">
                                    <FileText size={24} strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-gray-900 group-hover:text-pink-500 transition-colors">
                                        Consent Forms
                                    </h2>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* Instructions Option */}
                    <Link href="/kiosk/instructions" className="group">
                        <Card className="h-40 flex flex-col items-center justify-center text-center p-4 transition-all duration-300 border border-gray-100 hover:border-teal-500/50 shadow-md hover:shadow-xl bg-white hover:-translate-y-1 rounded-2xl cursor-pointer">
                            <CardContent className="space-y-2 flex flex-col items-center p-0">
                                <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-colors duration-300 text-teal-500">
                                    <BookOpen size={24} strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-gray-900 group-hover:text-teal-500 transition-colors">
                                        Instructions
                                    </h2>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* FAQ Option */}
                    <Link href="/kiosk/faq" className="group">
                        <Card className="h-40 flex flex-col items-center justify-center text-center p-4 transition-all duration-300 border border-gray-100 hover:border-orange-500/50 shadow-md hover:shadow-xl bg-white hover:-translate-y-1 rounded-2xl cursor-pointer">
                            <CardContent className="space-y-2 flex flex-col items-center p-0">
                                <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300 text-orange-500">
                                    <HelpCircle size={24} strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-gray-900 group-hover:text-orange-500 transition-colors">
                                        Help & FAQ
                                    </h2>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* Queue Option */}

                    <Link href="/kiosk/queue" className="group">
                        <Card className="h-40 flex flex-col items-center justify-center text-center p-4 transition-all duration-300 border border-gray-100 hover:border-blue-500/50 shadow-md hover:shadow-xl bg-white hover:-translate-y-1 rounded-2xl cursor-pointer">
                            <CardContent className="space-y-2 flex flex-col items-center p-0">
                                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300 text-blue-500">
                                    <Monitor size={24} strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-gray-900 group-hover:text-blue-500 transition-colors">
                                        Waiting Queue
                                    </h2>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* Mobile Access Section - Touch Zoom */}
                <Dialog>
                    <DialogTrigger asChild>
                        <div className="mt-4 bg-white/50 backdrop-blur rounded-3xl p-4 border border-white/50 shadow-sm flex items-center justify-between max-w-sm mx-auto w-full cursor-pointer hover:bg-white/80 transition-all active:scale-95">
                            <div className="flex items-center gap-4">
                                <div className="bg-white p-2 rounded-xl shadow-sm">
                                    <ClientQRCode />
                                </div>
                                <div className="text-left">
                                    <h3 className="font-playfair font-bold text-gray-900 text-sm">Open on Mobile</h3>
                                    <p className="text-xs text-gray-500">Tap to enlarge QR Code</p>
                                </div>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                                <Smartphone size={16} />
                            </div>
                        </div>
                    </DialogTrigger>
                    <DialogContent className="max-w-sm rounded-3xl bg-white p-8">
                        <DialogTitle className="sr-only">Scan QR Code</DialogTitle>
                        <div className="flex flex-col items-center space-y-6">
                            <h3 className="text-xl font-playfair font-bold text-gray-900 text-center">Scan to Open</h3>
                            <div className="bg-white p-4 rounded-2xl shadow-inner border border-gray-100">
                                <ClientQRCode size={200} />
                            </div>
                            <p className="text-center text-gray-500 text-sm">
                                Open the camera on your phone and scan to access the Kiosk on your device.
                            </p>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Footer / Help */}
                <div className="flex justify-center mt-2">
                    <div className="flex items-center gap-2 text-gray-400 bg-white/50 backdrop-blur px-6 py-2 rounded-full border border-gray-100 shadow-sm">
                        <Info size={16} />
                        <span className="text-xs">Need help? Please ask our reception staff.</span>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-4 text-center text-gray-300 text-[10px] tracking-widest uppercase">
                IVY Spa &copy; {new Date().getFullYear()}
            </div>
        </div>
    );
}

function ClientQRCode({ size = 48 }: { size?: number }) {
    const [mounted, setMounted] = React.useState(false);
    const [origin, setOrigin] = React.useState('');

    React.useEffect(() => {
        setMounted(true);
        setOrigin(window.location.origin);
    }, []);

    if (!mounted) return <div style={{ width: size, height: size }} className="bg-gray-100 rounded animate-pulse" />;

    return (
        <QRCodeSVG
            value={`${origin}/kiosk`}
            size={size}
            level={"M"}
        />
    );
}
