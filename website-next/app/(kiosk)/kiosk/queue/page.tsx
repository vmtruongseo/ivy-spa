"use client"

import React, { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Clock, CheckCircle2, User, ChevronLeft, Home } from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'

interface QueueItem {
    id: string;
    customerName: string;
    serviceName: string;
    startTime: string;
    status: string;
    staffName?: string;
}

import KioskHeader from '../_components/KioskHeader'

export default function KioskQueuePage() {
    const [queue, setQueue] = useState<QueueItem[]>([])
    const [nowServing, setNowServing] = useState<QueueItem[]>([])
    const [, setLoading] = useState(true)

    const fetchQueue = async () => {
        // ... (fetch logic remains)
    }

    useEffect(() => {
        fetchQueue()
        // Poll every 30 seconds
        const interval = setInterval(fetchQueue, 30000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <KioskHeader title="Waiting Queue" />

            <div className="flex-1 p-6 md:p-12 font-sans overflow-hidden flex flex-col">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">

                    {/* Now Serving Column */}
                    <Card className="bg-white shadow-xl border-t-8 border-t-green-500 flex flex-col overflow-hidden h-[80vh]">
                        <CardHeader className="bg-green-50/50 pb-6 border-b">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-green-100 rounded-full text-green-600">
                                    <CheckCircle2 size={32} />
                                </div>
                                <div>
                                    <CardTitle className="text-3xl font-playfair font-bold text-gray-900">Now Serving</CardTitle>
                                    <p className="text-gray-500">Please proceed to your treatment room</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-y-auto p-0">
                            {nowServing.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                                    <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
                                        <User size={48} className="opacity-20" />
                                    </div>
                                    <p className="text-lg">No guests currently in service</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {nowServing.map((item) => (
                                        <div key={item.id} className="p-6 flex items-center justify-between animate-in slide-in-from-left-2 duration-500">
                                            <div className="flex items-center gap-4">
                                                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-2xl font-bold text-green-700 font-playfair">
                                                    {(item.customerName || "?").charAt(0)}
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-bold text-gray-900">{item.customerName || "Guest"}</h3>
                                                    <p className="text-green-600 font-medium">{item.serviceName}</p>
                                                    {item.staffName && <p className="text-sm text-gray-400">with {item.staffName}</p>}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full font-bold text-sm tracking-wide uppercase">
                                                    In Service
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Waiting Queue Column */}
                    <Card className="bg-white shadow-xl border-t-8 border-t-ivy-primary flex flex-col overflow-hidden h-[80vh]">
                        <CardHeader className="bg-orange-50/50 pb-6 border-b">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-orange-100 rounded-full text-ivy-primary">
                                    <Clock size={32} />
                                </div>
                                <div>
                                    <CardTitle className="text-3xl font-playfair font-bold text-gray-900">Waiting List</CardTitle>
                                    <p className="text-gray-500">Please wait for your name to be called</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-y-auto p-0">
                            {queue.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                                    <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
                                        <Clock size={48} className="opacity-20" />
                                    </div>
                                    <p className="text-lg">No guests currently waiting</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {queue.map((item, index) => (
                                        <div key={item.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-lg font-bold text-orange-700 font-playfair">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-900">{item.customerName || "Guest"}</h3>
                                                    <p className="text-gray-500">{item.serviceName}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-2 text-gray-500 bg-gray-100 px-3 py-1 rounded-full text-sm">
                                                    <Clock size={14} />
                                                    <span>{format(new Date(item.startTime), 'HH:mm')}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="text-center mt-6 text-gray-400">
                    <p>Status updates automatically every 30 seconds</p>
                </div>
            </div>
        </div>
    )
}
