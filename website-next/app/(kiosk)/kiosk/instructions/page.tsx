"use client"

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChevronLeft, BookOpen, Search, ChevronRight, FileText } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import KioskHeader from '../_components/KioskHeader'

// Mock Data for Instructions until API is ready
const MOCK_INSTRUCTIONS = [
    {
        id: "laser-care",
        title: "Post-Treatment Care: Laser Hair Removal",
        category: "Laser",
        description: "Essential care steps for 48 hours after your laser session.",
        content: "Avoid sun exposure, hot showers, and tight clothing..."
    },
    {
        id: "facial-aftercare",
        title: "Aftercare: Facial Treatments",
        category: "Facial",
        description: "How to maintain your glow after a facial treatment.",
        content: "Do not wear makeup for at least 6 hours..."
    },
    {
        id: "botox-fillers",
        title: "Botox & Fillers Aftercare",
        category: "Injectables",
        description: "Important safety guidelines for 24-48 hours post-injection.",
        content: "Do not lie down for 4 hours. Avoid strenuous exercise..."
    },
    {
        id: "general-skincare",
        title: "General Skincare Guidelines",
        category: "General",
        description: "Daily routine tips for healthy, radiant skin.",
        content: "Cleanse, Tone, Moisturize, and Protect..."
    }
]

export default function KioskInstructionsPage() {
    const [search, setSearch] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string>("all")

    const categories = Array.from(new Set(MOCK_INSTRUCTIONS.map(i => i.category)))

    const filteredInstructions = MOCK_INSTRUCTIONS.filter((item) => {
        const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase())
        const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
        return matchesSearch && matchesCategory
    })

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <KioskHeader title="Instructions & Guides" />

            <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
                {/* Search & Filter */}
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <Input
                            placeholder="Search guides..."
                            className="pl-10 h-12 rounded-xl bg-white border-gray-200"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                        <Button
                            variant={selectedCategory === "all" ? "default" : "outline"}
                            onClick={() => setSelectedCategory("all")}
                            className={cn("rounded-full whitespace-nowrap", selectedCategory === "all" && "bg-teal-500 text-white hover:bg-teal-600")}
                        >
                            All Categories
                        </Button>
                        {categories.map((cat) => (
                            <Button
                                key={cat}
                                variant={selectedCategory === cat ? "default" : "outline"}
                                onClick={() => setSelectedCategory(cat)}
                                className={cn("rounded-full whitespace-nowrap", selectedCategory === cat && "bg-teal-500 text-white hover:bg-teal-600")}
                            >
                                {cat}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredInstructions.map((item) => (
                        <Card key={item.id} className="hover:shadow-lg transition-all cursor-pointer group rounded-2xl overflow-hidden border-gray-100">
                            <Link href={`/kiosk/instructions/${item.id}`}>
                                <CardHeader className="bg-teal-50/50 pb-4">
                                    <div className="flex justify-between items-start">
                                        <div className="p-2 bg-white rounded-lg shadow-sm text-teal-600 group-hover:text-white group-hover:bg-teal-500 transition-colors">
                                            <BookOpen size={24} />
                                        </div>
                                        <Badge variant="secondary" className="bg-white/80">{item.category}</Badge>
                                    </div>
                                    <CardTitle className="mt-4 font-playfair text-xl line-clamp-2 min-h-[3.5rem]">{item.title}</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <p className="text-gray-500 text-sm line-clamp-2 mb-4 h-10">
                                        {item.description}
                                    </p>
                                    <div className="flex items-center text-teal-600 font-medium text-sm group-hover:underline">
                                        Read Guide <ChevronRight size={16} className="ml-1" />
                                    </div>
                                </CardContent>
                            </Link>
                        </Card>
                    ))}

                    {filteredInstructions.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-400">
                            <BookOpen size={48} className="mx-auto mb-4 opacity-20" />
                            <p>No instructions found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
