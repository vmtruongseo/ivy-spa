"use client"

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChevronLeft, FileText, Filter, Search, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import useSWR from 'swr'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import KioskHeader from '../_components/KioskHeader'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function KioskConsentsPage() {
    const [search, setSearch] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string>("all")

    // Fetch Consent Forms
    const { data: consentsData } = useSWR('/api/consent-forms?limit=100', fetcher)

    // Fetch Categories (for filter)
    const { data: categoriesData } = useSWR('/api/categories?limit=50', fetcher)

    const categories = categoriesData?.docs || []
    const consents = consentsData?.docs || []

    const filteredConsents = consents.filter((form: any) => {
        // Active check
        if (form.isActive === false) return false

        const matchesSearch = form.title.toLowerCase().includes(search.toLowerCase())
        const matchesCategory = selectedCategory === "all" ||
            (form.requiredCategories && form.requiredCategories.some((c: any) => typeof c === 'string' ? c === selectedCategory : c.id === selectedCategory)) ||
            (form.requiredServices && form.requiredServices.some((s: any) => (s.category?.id || s.category) === selectedCategory))

        return matchesSearch && matchesCategory
    })

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <KioskHeader title="Consent Forms Library" />

            <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
                {/* Search & Filter */}
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <Input
                            placeholder="Search forms..."
                            className="pl-10 h-12 rounded-xl bg-white border-gray-200"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                        <Button
                            variant={selectedCategory === "all" ? "default" : "outline"}
                            onClick={() => setSelectedCategory("all")}
                            className={cn("rounded-full whitespace-nowrap", selectedCategory === "all" && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                        >
                            All Categories
                        </Button>
                        {categories.map((cat: any) => (
                            <Button
                                key={cat.id}
                                variant={selectedCategory === cat.id ? "default" : "outline"}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={cn("rounded-full whitespace-nowrap", selectedCategory === cat.id && "bg-ivy-primary text-white hover:bg-ivy-primary/90")}
                            >
                                {cat.title}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredConsents.map((form: any) => (
                        <Card key={form.id} className="hover:shadow-lg transition-all cursor-pointer group rounded-2xl overflow-hidden border-gray-100">
                            <Link href={`/kiosk/consents/${form.id}`}>
                                <CardHeader className="bg-gray-50/50 pb-4">
                                    <div className="flex justify-between items-start">
                                        <div className="p-2 bg-white rounded-lg shadow-sm text-ivy-primary group-hover:text-white group-hover:bg-ivy-primary transition-colors">
                                            <FileText size={24} />
                                        </div>
                                        {form.isRequiredForAllServices && (
                                            <Badge variant="secondary" className="bg-amber-100 text-amber-700">Required</Badge>
                                        )}
                                    </div>
                                    <CardTitle className="mt-4 font-playfair text-xl line-clamp-2 min-h-[3.5rem]">{form.title}</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <p className="text-gray-500 text-sm line-clamp-2 mb-4 h-10">
                                        {/* Simple description if available, usually rich text so might need parsing or just fallback */}
                                        Read and sign this consent form before your treatment.
                                    </p>
                                    <div className="flex items-center text-ivy-primary font-medium text-sm group-hover:underline">
                                        Read & Sign <ChevronRight size={16} className="ml-1" />
                                    </div>
                                </CardContent>
                            </Link>
                        </Card>
                    ))}

                    {filteredConsents.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-400">
                            <FileText size={48} className="mx-auto mb-4 opacity-20" />
                            <p>No consent forms found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
