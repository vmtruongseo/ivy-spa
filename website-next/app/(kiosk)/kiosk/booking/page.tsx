"use client"

import React, { useState } from 'react'
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChevronLeft, ChevronRight, Check, Calendar as CalendarIcon, Clock, User, Phone, Sparkles } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { format, addDays } from 'date-fns'
import useSWR from 'swr'
import { toast } from 'sonner'
import { Calendar } from "@/components/ui/calendar"

import KioskHeader from '../_components/KioskHeader'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function KioskBookingPage() {
    const [step, setStep] = useState(1)
    const [phone, setPhone] = useState("")
    const [customer, setCustomer] = useState<any>(null)
    const [customerName, setCustomerName] = useState("") // If new customer
    const [selectedService, setSelectedService] = useState<any>(null)
    const [selectedCategory, setSelectedCategory] = useState<string>("all")
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
    const [selectedTime, setSelectedTime] = useState<string>("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Data Fetching
    const { data: servicesData } = useSWR('/api/pos/items', fetcher)
    const { data: categoriesData } = useSWR('/api/categories?limit=50', fetcher) // Fetch Categories

    // API returns an array, not a paginated response with docs
    // Filter client-side for services since the POS API aggregates everything
    const rawServices = Array.isArray(servicesData) ? servicesData : (servicesData?.docs || [])
    const allServices = rawServices.filter((s: any) => s.type === 'service')

    // Process Categories
    const categories = categoriesData?.docs || []

    // Filter Services based on Category
    const services = allServices.filter((s: any) => {
        if (selectedCategory === "all") return true
        // Check both direct category string or object
        // api/pos/items returns "category" as ID string mostly
        const itemCatId = typeof s.category === 'object' ? s.category?.id : s.category
        return itemCatId === selectedCategory
    })

    const handlePhoneSubmit = async () => {
        if (!phone || phone.length < 9) {
            toast.error("Please enter a valid phone number")
            return
        }
        try {
            const res = await fetch(`/api/globalsearch?q=${phone}&type=customers`)
            const data = await res.json()
            if (data.results && data.results.length > 0) {
                const found = data.results[0]
                setCustomer(found.metadata || found)
                toast.success(`Welcome back, ${found.title || found.name}!`)
                setStep(2)
            } else {
                // New Customer Flow
                setStep(1.5) // Intermediate step for Name
            }
        } catch (e) {
            toast.error("Error looking up customer")
        }
    }

    const handleNameSubmit = () => {
        if (!customerName) return
        setCustomer({ name: customerName, phone: phone, isNew: true })
        setStep(2)
    }

    const confirmBooking = async () => {
        if (!customer || !selectedService || !selectedDate || !selectedTime) return
        setIsSubmitting(true)

        try {
            let customerId = customer.id
            if (customer.isNew) {

                const payload = {
                    name: customer.name,
                    fullName: customer.name,
                    phone: customer.phone,
                    source: 'kiosk'
                }

                const cRes = await fetch('/api/customers', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                })

                if (!cRes.ok) {
                    const cErr = await cRes.json()
                    throw new Error(cErr.message || "Failed to create customer")
                }

                const cData = await cRes.json()
                customerId = cData.doc.id
            }

            const startTime = new Date(selectedDate)
            const [hours, minutes] = selectedTime.split(':').map(Number)
            startTime.setHours(hours, minutes, 0, 0)

            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customer: customerId,
                    service: [selectedService.id],
                    startTime: startTime.toISOString(),
                    status: 'pending',
                    source: 'kiosk'
                })
            })

            if (res.ok) {
                setStep(4) // Success Step
            } else {
                const err = await res.json()
                toast.error(err.message || "Failed to create booking.")
            }
        } catch (e: any) {
            toast.error(`Error: ${e.message || "An error occurred."}`)
        } finally {
            setIsSubmitting(false)
        }
    }

    // Time Slots Generator
    const timeSlots: string[] = []
    for (let i = 9; i < 20; i++) {
        timeSlots.push(`${i}:00`)
        timeSlots.push(`${i}:30`)
    }

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <KioskHeader title="New Booking" backUrl="/kiosk" />

            {/* Progress Bar */}
            <div className="max-w-md mx-auto w-full pt-6 px-6">
                <div className="relative flex items-center justify-between">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full -z-10"></div>
                    <div className={cn("absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-ivy-primary rounded-full -z-10 transition-all duration-300",
                        step >= 3 ? "w-full" : step >= 2 ? "w-1/2" : step > 1 ? "w-[10%]" : "w-0"
                    )}></div>

                    {/* Step 1: Contact */}
                    <div className={cn("flex flex-col items-center gap-2", step >= 1 ? "text-ivy-primary" : "text-gray-400")}>
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all bg-white",
                            step >= 1 ? "border-ivy-primary bg-ivy-primary text-white" : "border-gray-200"
                        )}>
                            1
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-wider">Contact</span>
                    </div>

                    {/* Step 2: Service */}
                    <div className={cn("flex flex-col items-center gap-2", step >= 2 ? "text-ivy-primary" : "text-gray-400")}>
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all bg-white",
                            step >= 2 ? "border-ivy-primary bg-ivy-primary text-white" : "border-gray-200"
                        )}>
                            2
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-wider">Service</span>
                    </div>

                    {/* Step 3: Time */}
                    <div className={cn("flex flex-col items-center gap-2", step >= 3 ? "text-ivy-primary" : "text-gray-400")}>
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all bg-white",
                            step >= 3 ? "border-ivy-primary bg-ivy-primary text-white" : "border-gray-200"
                        )}>
                            3
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-wider">Time</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 max-w-4xl mx-auto w-full p-6 flex flex-col justify-center">

                {/* Step 1: Phone */}
                {step === 1 && (
                    <div className="space-y-8 animate-in slide-in-from-right fade-in duration-300 max-w-md mx-auto w-full">
                        <div className="text-center space-y-2">
                            <h2 className="text-3xl font-playfair font-bold">Welcome!</h2>
                            <p className="text-gray-500">Please enter your phone number to begin.</p>
                        </div>
                        <Input
                            type="tel"
                            className="text-center text-3xl p-8 rounded-2xl tracking-widest bg-white border-2 border-gray-100 focus:border-ivy-primary shadow-sm"
                            placeholder="0912 345 678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handlePhoneSubmit()}
                            autoFocus
                        />
                        <Button onClick={handlePhoneSubmit} className="w-full h-16 text-xl rounded-2xl bg-ivy-primary text-white hover:bg-ivy-primary/90">
                            Continue
                        </Button>
                    </div>
                )}

                {/* Step 1.5: Name (New Customer) */}
                {step === 1.5 && (
                    <div className="space-y-8 animate-in slide-in-from-right fade-in duration-300 max-w-md mx-auto w-full">
                        <div className="text-center space-y-2">
                            <h2 className="text-3xl font-playfair font-bold">Nice to meet you!</h2>
                            <p className="text-gray-500">It looks like you're new here. What's your name?</p>
                        </div>
                        <Input
                            className="text-center text-3xl p-8 rounded-2xl bg-white border-2 border-gray-100 focus:border-ivy-primary shadow-sm"
                            placeholder="Your Full Name"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                            autoFocus
                        />
                        <Button onClick={handleNameSubmit} disabled={!customerName} className="w-full h-16 text-xl rounded-2xl bg-ivy-primary text-white hover:bg-ivy-primary/90">
                            Continue
                        </Button>
                    </div>
                )}

                {/* Step 2: Service Selection */}
                {step === 2 && (
                    <div className="space-y-6 animate-in slide-in-from-right fade-in duration-300 h-full flex flex-col">
                        <div className="text-center">
                            <h2 className="text-2xl font-playfair font-bold">Select a Service</h2>
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide justify-start md:justify-center">
                            <Button
                                variant={selectedCategory === "all" ? "default" : "outline"}
                                onClick={() => setSelectedCategory("all")}
                                className={cn("rounded-full whitespace-nowrap", selectedCategory === "all" && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                            >
                                All Services
                            </Button>
                            {categories.map((cat: any) => (
                                <Button
                                    key={cat.id}
                                    variant={selectedCategory === cat.id ? "default" : "outline"}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={cn("rounded-full whitespace-nowrap", selectedCategory === cat.id && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                                >
                                    {cat.name || cat.title || "Category"}
                                </Button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto max-h-[60vh] p-1">
                            {services.map((s: any) => (
                                <Card
                                    key={s.id}
                                    className={cn("cursor-pointer hover:border-ivy-primary transition-all rounded-2xl overflow-hidden active:scale-95", selectedService?.id === s.id ? "border-2 border-ivy-primary bg-ivy-primary/5" : "border border-gray-100")}
                                    onClick={() => setSelectedService(s)}
                                >
                                    <div className="relative h-32 w-full bg-gray-100">
                                        {s.image?.url ? (
                                            <Image src={s.image.url} alt={s.name} fill className="object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-300"><Sparkles /></div>
                                        )}
                                    </div>
                                    <CardContent className="p-4">
                                        <h3 className="font-bold text-gray-900 truncate">{s.name}</h3>
                                        <div className="flex justify-between mt-2 text-sm text-gray-500">
                                            <span>{s.duration} min</span>
                                            <span className="font-medium text-ivy-primary">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(s.price)}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            {services.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    <Sparkles size={48} className="mx-auto mb-4 opacity-20" />
                                    <p>No services found in this category</p>
                                </div>
                            )}
                        </div>
                        <Button
                            onClick={() => setStep(3)}
                            disabled={!selectedService}
                            className="w-full h-14 text-lg rounded-2xl bg-ivy-primary text-white hover:bg-ivy-primary/90 mt-auto"
                        >
                            Select Time
                        </Button>
                    </div>
                )}

                {/* Step 3: Date & Time */}
                {step === 3 && (
                    <div className="space-y-6 animate-in slide-in-from-right fade-in duration-300">
                        <div className="text-center">
                            <h2 className="text-2xl font-playfair font-bold">Choose a Time</h2>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 items-start justify-center">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                className="rounded-2xl border bg-white shadow-sm mx-auto p-4"
                                disabled={date => date < new Date() || date > addDays(new Date(), 30)}
                            />

                            <div className="grid grid-cols-3 gap-3 w-full max-w-xs mx-auto">
                                {timeSlots.map(t => (
                                    <Button
                                        key={t}
                                        variant={selectedTime === t ? "default" : "outline"}
                                        onClick={() => setSelectedTime(t)}
                                        className={cn("rounded-xl h-10", selectedTime === t && "bg-ivy-primary text-white")}
                                    >
                                        {t}
                                    </Button>
                                ))}
                            </div>
                            {timeSlots.length === 0 && <p className="text-gray-500">No available time slots.</p>}
                        </div>

                        <div className="flex gap-4 pt-8">
                            <Button variant="outline" onClick={() => setStep(2)} className="flex-1 h-14 rounded-2xl">Back</Button>
                            <Button
                                onClick={confirmBooking}
                                disabled={!selectedTime || !selectedDate || isSubmitting}
                                className="flex-1 h-14 rounded-2xl bg-ivy-primary text-white hover:bg-ivy-primary/90"
                            >
                                {isSubmitting ? "Booking..." : "Confirm Booking"}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 4: Success */}
                {step === 4 && (
                    <div className="text-center space-y-6 animate-in zoom-in fade-in duration-500 py-12">
                        <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 mb-6">
                            <Check size={64} strokeWidth={3} />
                        </div>
                        <h2 className="text-4xl font-playfair font-bold text-gray-900">Booking Confirmed!</h2>
                        <p className="text-xl text-gray-500 max-w-md mx-auto">
                            Thank you, {customer?.name}. We have scheduled your <strong>{selectedService?.name}</strong> for <strong>{selectedTime}</strong> on <strong>{selectedDate ? format(selectedDate, 'dd/MM/yyyy') : ''}</strong>.
                        </p>
                        <div className="pt-8">
                            <Link href="/kiosk">
                                <Button className="h-16 px-12 text-xl rounded-full bg-gray-900 text-white hover:bg-gray-800 shadow-xl">
                                    Return to Home
                                </Button>
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
