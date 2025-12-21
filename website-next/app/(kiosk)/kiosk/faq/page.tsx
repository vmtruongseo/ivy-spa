// This file will be replaced by the create_file or write_to_file tool for the new API route.
// For now, I will modify the page to fetch from the new API.

"use client"

import React from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { HelpCircle, Loader2 } from 'lucide-react'
import useSWR from 'swr'
import { LanguageProvider, useLanguage } from '@/components/features/language/LanguageContext'
import KioskHeader from '../_components/KioskHeader'
import { Button } from "@/components/ui/button"

const fetcher = (url: string) => fetch(url).then(r => r.json())

import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

const CATEGORIES = [
    { id: 'all', label: { en: 'All', vi: 'Tất cả' } },
    { id: 'general', label: { en: 'General', vi: 'Chung' } },
    { id: 'services', label: { en: 'Services', vi: 'Dịch vụ' } },
    { id: 'booking', label: { en: 'Booking', vi: 'Đặt lịch' } },
    { id: 'payment', label: { en: 'Payment', vi: 'Thanh toán' } },
    { id: 'aftercare', label: { en: 'Aftercare', vi: 'Chăm sóc sau' } },
]

function KioskFAQContent() {
    const { language, t } = useLanguage()
    const { data: faqs, isLoading } = useSWR(`/api/faqs?locale=${language}`, fetcher)

    const [searchQuery, setSearchQuery] = useState('')
    const [activeCategory, setActiveCategory] = useState('all')

    const filteredFaqs = useMemo(() => {
        if (!Array.isArray(faqs)) return []

        return faqs.filter((faq: any) => {
            const matchesSearch =
                faq.question?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (typeof faq.answer === 'string' && faq.answer.toLowerCase().includes(searchQuery.toLowerCase()))

            const matchesCategory = activeCategory === 'all' || faq.category === activeCategory

            return matchesSearch && matchesCategory
        })
    }, [faqs, searchQuery, activeCategory])

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <KioskHeader title={t('faq.title', 'Help Center')} backUrl="/kiosk" />

            <div className="flex-1 p-6 md:p-12 font-sans max-w-4xl mx-auto w-full">
                <div className="text-center mb-8 space-y-4">
                    <div className="w-16 h-16 bg-ivy-primary/10 rounded-full flex items-center justify-center mx-auto text-ivy-primary">
                        <HelpCircle size={32} />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-playfair font-bold text-gray-900">{t('faq.title', 'Frequently Asked Questions')}</h1>
                    <p className="text-lg text-gray-500">{t('faq.subtitle', 'Find answers to common questions about your visit.')}</p>
                </div>

                {/* Search & Filter */}
                <div className="space-y-6 mb-8">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <Input
                            placeholder={t('common.search', 'Search...')}
                            className="pl-10 h-12 text-lg bg-white shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {CATEGORIES.map(cat => (
                            <Badge
                                key={cat.id}
                                variant={activeCategory === cat.id ? "default" : "outline"}
                                className={`h-9 px-4 cursor-pointer text-sm whitespace-nowrap ${activeCategory === cat.id
                                    ? 'bg-ivy-primary text-white hover:bg-ivy-primary/90'
                                    : 'bg-white text-gray-600 hover:bg-gray-100 border-gray-200'
                                    }`}
                                onClick={() => setActiveCategory(cat.id)}
                            >
                                {language === 'vi' ? cat.label.vi : cat.label.en}
                            </Badge>
                        ))}
                    </div>
                </div>

                <div className="min-h-[400px]">
                    {isLoading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="animate-spin text-ivy-primary" size={48} />
                        </div>
                    ) : (
                        <Card className="shadow-lg border-0">
                            <CardContent className="p-8">
                                <Accordion type="single" collapsible className="w-full">
                                    {filteredFaqs.map((faq: any, index: number) => (
                                        <AccordionItem key={faq.id} value={`item-${index}`} className="border-b-gray-100 last:border-0">
                                            <AccordionTrigger className="text-lg font-medium py-6 hover:text-ivy-primary transition-colors hover:no-underline text-left">
                                                {faq.question}
                                            </AccordionTrigger>
                                            <AccordionContent className="text-gray-600 text-lg leading-relaxed pb-6">
                                                {/* If answer is rich text JSON, we might need a parser, but assuming string for now based on API simplification */}
                                                <div dangerouslySetInnerHTML={{ __html: typeof faq.answer === 'string' ? faq.answer : 'Content available in app' }} />
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                    {filteredFaqs.length === 0 && (
                                        <div className="text-center py-10">
                                            <p className="text-gray-400 text-lg">{t('faq.empty', 'No questions found.')}</p>
                                            <Button variant="link" onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}>
                                                {t('serviceFilter.resetFilters', 'Clear Filters')}
                                            </Button>
                                        </div>
                                    )}
                                </Accordion>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="mt-12 text-center text-gray-500">
                    <p>{t('faq.support', 'Still have questions? Please speak to our friendly reception staff.')}</p>
                </div>
            </div>
        </div>
    )
}

export default function KioskFAQPage() {
    return (
        <LanguageProvider>
            <KioskFAQContent />
        </LanguageProvider>
    )
}
