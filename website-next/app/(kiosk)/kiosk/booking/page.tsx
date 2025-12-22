"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChevronLeft, ChevronRight, Check, Calendar as CalendarIcon, Clock, User, Phone, Sparkles, LayoutGrid, ChevronDown, ChevronUp } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { format, addDays, addMinutes } from 'date-fns'
import { vi, enUS } from 'date-fns/locale'
import useSWR from 'swr'
import { toast } from 'sonner'
import { Calendar } from "@/components/ui/calendar"
import { useLanguage } from "@/components/features/language/LanguageContext"

import KioskHeader from '../_components/KioskHeader'

import { ServiceCard } from '@/components/services/ServiceCard'
import { Badge } from '@/components/ui/badge'

const fetcher = (url: string) => fetch(url).then(r => r.json())

function CategoriesFilter({ categories, selectedCategory, onSelectCategory, lang = 'en' }: any) {
    const [expanded, setExpanded] = React.useState(false)
    const limit = 5
    const showAll = expanded || categories.length <= limit
    const visibleCategories = showAll ? categories : categories.slice(0, limit)

    return (
        <div className="flex flex-wrap gap-2 justify-center">
            <Badge
                variant={selectedCategory === "all" ? "default" : "outline"}
                onClick={() => onSelectCategory("all")}
                className={cn("cursor-pointer rounded-full px-4 py-2 text-sm hover:scale-105 transition-all flex items-center gap-2",
                    selectedCategory === "all" ? "bg-ivy-primary hover:bg-ivy-primary/90" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50")}
            >
                <LayoutGrid className="w-4 h-4" />
                All Services
            </Badge>
            {visibleCategories.map((cat: any) => {
                const iconUrl = typeof cat.image === 'object' ? cat.image?.url : typeof cat.image === 'string' ? cat.image : null;

                return (
                    <Badge
                        key={cat.id}
                        variant={selectedCategory === cat.id ? "default" : "outline"}
                        onClick={() => onSelectCategory(cat.id)}
                        className={cn("cursor-pointer rounded-full px-4 py-2 text-sm hover:scale-105 transition-all flex items-center gap-2",
                            selectedCategory === cat.id ? "bg-ivy-primary hover:bg-ivy-primary/90" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50")}
                    >
                        {iconUrl ? (
                            <Image src={iconUrl} alt="" width={16} height={16} className="w-4 h-4 object-contain" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                        {cat.name && typeof cat.name === 'object' ? cat.name[lang] : cat.name || cat.title || "Category"}
                    </Badge>
                )
            })}
            {!showAll && (
                <Badge
                    variant="outline"
                    onClick={() => setExpanded(true)}
                    className="cursor-pointer rounded-full px-3 py-2 text-sm bg-gray-50 text-gray-500 border-dashed border-gray-300 hover:bg-gray-100 flex items-center gap-1"
                >
                    +{categories.length - limit} more <ChevronDown className="w-4 h-4" />
                </Badge>
            )}
            {expanded && categories.length > limit && (
                <Badge
                    variant="outline"
                    onClick={() => setExpanded(false)}
                    className="cursor-pointer rounded-full pl-3 pr-2 py-2 text-sm bg-gray-50 text-gray-500 border-dashed border-gray-300 hover:bg-gray-100 flex items-center gap-1"
                >
                    Show Less <ChevronUp className="w-4 h-4" />
                </Badge>
            )}
        </div>
    )
}

export default function KioskBookingPage() {
    const [step, setStep] = useState(1)
    const [phone, setPhone] = useState("")
    const [customer, setCustomer] = useState<any>(null)
    const [customerName, setCustomerName] = useState("") // If new customer
    const [selectedServices, setSelectedServices] = useState<any[]>([])
    const [selectedCategory, setSelectedCategory] = useState<string>("all")
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
    const [selectedTime, setSelectedTime] = useState<string>("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { language, t } = useLanguage()

    // Persistence Logic
    useEffect(() => {
        const savedState = localStorage.getItem('kiosk_booking_state')
        if (savedState) {
            try {
                const parsed = JSON.parse(savedState)
                if (parsed.step) setStep(parsed.step)
                if (parsed.phone) setPhone(parsed.phone)
                if (parsed.customer) setCustomer(parsed.customer)
                if (parsed.customerName) setCustomerName(parsed.customerName)
                if (parsed.selectedServices) setSelectedServices(parsed.selectedServices)
                if (parsed.selectedCategory) setSelectedCategory(parsed.selectedCategory)
                if (parsed.selectedDate) setSelectedDate(new Date(parsed.selectedDate))
                if (parsed.selectedTime) setSelectedTime(parsed.selectedTime)
            } catch (e) {
                console.error("Failed to restore state", e)
            }
        }
    }, [])

    useEffect(() => {
        const state = {
            step,
            phone,
            customer,
            customerName,
            selectedServices,
            selectedCategory,
            selectedDate,
            selectedTime
        }
        localStorage.setItem('kiosk_booking_state', JSON.stringify(state))
    }, [step, phone, customer, customerName, selectedServices, selectedCategory, selectedDate, selectedTime])

    const resetBooking = () => {
        localStorage.removeItem('kiosk_booking_state')
        setStep(1)
        setPhone("")
        setCustomer(null)
        setCustomerName("")
        setSelectedServices([])
        setSelectedCategory("all")
        setSelectedDate(new Date())
        setSelectedTime("")
    }

    // Data Fetching
    const { data: servicesData } = useSWR(`/api/pos/items?locale=${language}`, fetcher)
    const { data: categoriesData } = useSWR(`/api/categories?limit=50&locale=${language}`, fetcher) // Fetch Categories
    const { data: locationsData } = useSWR(`/api/locations?limit=1&locale=${language}`, fetcher) // Fetch Locations for Booking

    // API returns an array, not a paginated response with docs
    // Filter client-side for services since the POS API aggregates everything
    const rawServices = Array.isArray(servicesData) ? servicesData : (servicesData?.docs || [])
    const allServices = rawServices.filter((s: any) => s.type === 'service')

    // Process Categories
    const categories = categoriesData?.docs || []

    // Filter categories to only those that have services
    const activeCategoryIds = new Set(allServices.map((s: any) => {
        return typeof s.category === 'object' ? s.category?.id : s.category
    }));

    const activeCategories = categories.filter((cat: any) => activeCategoryIds.has(cat.id));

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
            // First try to find exact match in customers collection
            // Payload CMS query syntax for exact match
            const res = await fetch(`/api/customers?where[phone][equals]=${phone}&limit=1`)
            const data = await res.json()

            if (data.docs && data.docs.length > 0) {
                const found = data.docs[0]
                setCustomer(found)
                toast.success(`Welcome back, ${found.fullName || found.name}!`)
                setStep(2)
            } else {
                // If not found in direct query, try global search as fallback (optional, but direct query is safer for Kiosk)
                // For Kiosk, exact phone match is usually preferred to avoid mix-ups
                // Proceed to New Customer Flow
                setStep(1.5)
            }
        } catch (e) {
            console.error(e)
            toast.error("Error looking up customer")
        }
    }

    const handleNameSubmit = () => {
        if (!customerName) return
        setCustomer({ name: customerName, phone: phone, isNew: true })
        setStep(2)
    }

    const confirmBooking = async () => {
        if (!customer || selectedServices.length === 0 || !selectedDate || !selectedTime) return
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

            // Calculate Duration and End Time
            const totalDuration = selectedServices.reduce((acc, curr) => acc + (curr.duration || 60), 0)
            const endTime = addMinutes(startTime, totalDuration)

            // Determine Location (Required)
            // Use location from first service or fallback to first available location in system
            const locationId = selectedServices[0]?.location || selectedServices[0]?.locationId || locationsData?.docs?.[0]?.id

            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customer: customerId,
                    service: selectedServices.map(s => s.id),
                    location: locationId, // Added Required Field
                    startTime: startTime.toISOString(),
                    endTime: endTime.toISOString(), // Added Required Field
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
        <div className="min-h-screen bg-neutral-50 flex flex-col relative">
            <div className="absolute top-4 right-20 z-50">
                {step > 1 && (
                    <Button variant="ghost" size="sm" onClick={resetBooking} className="text-gray-500 hover:text-red-500">
                        Reset
                    </Button>
                )}
            </div>
            <KioskHeader title={t('booking.title', 'New Booking')} backUrl="/kiosk" />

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
                        <span className="text-xs font-semibold uppercase tracking-wider">{t('booking.yourInfo', 'Your Info')}</span>
                    </div>

                    {/* Step 2: Service */}
                    <div className={cn("flex flex-col items-center gap-2", step >= 2 ? "text-ivy-primary" : "text-gray-400")}>
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all bg-white",
                            step >= 2 ? "border-ivy-primary bg-ivy-primary text-white" : "border-gray-200"
                        )}>
                            2
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-wider">{t('nav.services', 'Service')}</span>
                    </div>

                    {/* Step 3: Time */}
                    <div className={cn("flex flex-col items-center gap-2", step >= 3 ? "text-ivy-primary" : "text-gray-400")}>
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all bg-white",
                            step >= 3 ? "border-ivy-primary bg-ivy-primary text-white" : "border-gray-200"
                        )}>
                            3
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-wider">{t('common.time', 'Time')}</span>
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
                            <h2 className="text-2xl font-playfair font-bold">{t('booking.selectService', 'Select a Service')}</h2>
                        </div>

                        {/* Category Filter - Expandable Badges */}
                        <div className="w-full">
                            <CategoriesFilter
                                categories={activeCategories}
                                selectedCategory={selectedCategory}
                                onSelectCategory={setSelectedCategory}
                                lang={language}
                            />
                        </div>

                        {/* Services Grid with Shared Component */}
                        <div className="flex flex-col gap-3 overflow-y-auto max-h-[55vh] p-1 pr-2 custom-scrollbar">
                            {services.map((s: any) => {
                                const isSelected = selectedServices.some(item => item.id === s.id);
                                return (
                                    <div key={s.id} onClick={() => {
                                        if (isSelected) {
                                            setSelectedServices(prev => prev.filter(item => item.id !== s.id));
                                        } else {
                                            setSelectedServices(prev => [...prev, s]);
                                        }
                                    }}>
                                        <ServiceCard
                                            service={s}
                                            variant="list"
                                            selectable={true}
                                            selected={isSelected}
                                            onSelect={() => { }} // Handle click in parent div 
                                            lang={language}
                                            // Removing hardcoded currency to use global settings
                                            hideBookingButton={true}
                                        />
                                    </div>
                                )
                            })}
                            {services.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    <Sparkles size={48} className="mx-auto mb-4 opacity-20" />
                                    <p>No services found in this category</p>
                                </div>
                            )}
                        </div>

                        <Button
                            onClick={() => {
                                // Default to Today
                                const today = new Date();
                                setSelectedDate(today);

                                // Default to nearest slot
                                const now = new Date();
                                const currentHour = now.getHours();
                                const currentMinute = now.getMinutes();
                                let nextHour = currentHour;
                                let nextMinute = currentMinute < 30 ? 30 : 0;
                                if (currentMinute >= 30) nextHour += 1;

                                // If past working hours (e.g. 20:00), maybe select next day?
                                // For simplicity, clamp to working hours (9-20)
                                if (nextHour < 9) { nextHour = 9; nextMinute = 0; }
                                if (nextHour >= 20) { nextHour = 20; nextMinute = 0; } // Or handle next day

                                const timeString = `${nextHour}:${nextMinute === 0 ? '00' : '30'}`;
                                setSelectedTime(timeString);

                                setStep(3);
                            }}
                            disabled={selectedServices.length === 0}
                            className="w-full h-14 text-lg rounded-2xl bg-ivy-primary text-white hover:bg-ivy-primary/90 mt-auto shadow-lg shadow-ivy-primary/20"
                        >
                            {t('booking.next', 'Next')} <ChevronRight className="ml-2 w-5 h-5" /> {t('booking.selectDateTime', 'Select Time')}
                        </Button>
                    </div>
                )}

                {/* Step 3: Date & Time */}
                {step === 3 && (
                    <div className="space-y-6 animate-in slide-in-from-right fade-in duration-300">
                        <div className="text-center">
                            <h2 className="text-2xl font-playfair font-bold">{t('booking.selectDateTime', 'Choose a Time')}</h2>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 items-start justify-center">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                locale={language === 'vi' ? vi : enUS}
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
                            <Button variant="outline" onClick={() => setStep(2)} className="flex-1 h-14 rounded-2xl">{t('booking.previous', 'Back')}</Button>
                            <Button
                                onClick={confirmBooking}
                                disabled={!selectedTime || !selectedDate || isSubmitting}
                                className="flex-1 h-14 rounded-2xl bg-ivy-primary text-white hover:bg-ivy-primary/90"
                            >
                                {isSubmitting ? t('common.loading', "Booking...") : t('booking.confirm', "Confirm Booking")}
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
                            Thank you, {customer?.name}. We have scheduled <strong>{selectedServices.length} service(s)</strong> for <strong>{selectedTime}</strong> on <strong>{selectedDate ? format(selectedDate, 'dd/MM/yyyy') : ''}</strong>.
                        </p>
                        <div className="pt-8">
                            <Link href="/kiosk">
                                <Button className="h-16 px-12 text-xl rounded-full bg-gray-900 text-white hover:bg-gray-800 shadow-xl">
                                    Return to Home
                                </Button>
                            </Link>
                            {/* Clear state on exit */}
                            <Button variant="ghost" onClick={resetBooking} className="mt-4 text-gray-400">
                                Start New Booking
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
