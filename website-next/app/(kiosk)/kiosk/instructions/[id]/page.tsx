"use client"

import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { ChevronLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

// Same Mock Data (In real app, this would be fetched)
const MOCK_INSTRUCTIONS: Record<string, any> = {
    "laser-care": {
        id: "laser-care",
        title: "Post-Treatment Care: Laser Hair Removal",
        category: "Laser",
        date: "2024-12-19",
        content: `
            <h3>Essential Care Steps</h3>
            <p>For the next 48 hours, please follow these guidelines to ensure the best results and avoid irritation:</p>
            <ul>
                <li><strong>Avoid Sun Exposure:</strong> Keep the treated area covered and use SPF 50+ if exposed.</li>
                <li><strong>No Hot Showers:</strong> Use lukewarm water. Avoid saunas and steam rooms.</li>
                <li><strong>Loose Clothing:</strong> Wear loose, cotton clothing to avoid friction.</li>
                <li><strong>No Exfoliation:</strong> Do not scrub the area for at least 5 days.</li>
            </ul>
            <p>If you experience redness or swelling, apply aloe vera gel or a cold compress.</p>
        `
    },
    "facial-aftercare": {
        id: "facial-aftercare",
        title: "Aftercare: Facial Treatments",
        category: "Facial",
        date: "2024-12-19",
        content: `
            <h3>Maintain Your Glow</h3>
            <p>Your skin has just been deeply cleansed and treated. Here is how to protect it:</p>
            <ul>
                <li><strong>Hydrate:</strong> Drink plenty of water to flush out toxins.</li>
                <li><strong>No Makeup:</strong> Avoid wearing makeup for at least 6-12 hours to let your pores breathe.</li>
                <li><strong>Clean Pillowcase:</strong> Sleep on a fresh pillowcase tonight to prevent bacteria transfer.</li>
            </ul>
        `
    },
    "botox-fillers": {
        id: "botox-fillers",
        title: "Botox & Fillers Aftercare",
        category: "Injectables",
        date: "2024-12-19",
        content: `
            <h3>Safety Guidelines</h3>
            <p>To ensure the product settles correctly:</p>
            <ul>
                <li><strong>Do Not Lie Down:</strong> Stay upright for at least 4 hours post-treatment.</li>
                <li><strong>No Strenuous Exercise:</strong> Avoid the gym for 24 hours.</li>
                <li><strong>Avoid Alcohol:</strong> Do not consume alcohol for 24 hours to minimize bruising.</li>
                <li><strong>No Facial Massage:</strong> Do not rub or massage the treated area for 2 weeks.</li>
            </ul>
        `
    },
    "general-skincare": {
        id: "general-skincare",
        title: "General Skincare Guidelines",
        category: "General",
        date: "2024-12-19",
        content: `
            <h3>Daily Routine</h3>
            <p>Consistency is key for healthy skin:</p>
            <ol>
                <li><strong>Cleanse:</strong> Morning and night to remove impurities.</li>
                <li><strong>Tone:</strong> Balance your skin's pH.</li>
                <li><strong>Treat:</strong> Apply specialized serums (Vitamin C, Retinol).</li>
                <li><strong>Moisturize:</strong> Lock in hydration.</li>
                <li><strong>Protect:</strong> Always spot SPF 30+ during the day.</li>
            </ol>
        `
    }
}

import KioskHeader from '../../_components/KioskHeader'

export default function KioskInstructionDetailPage() {
    const params = useParams()
    const router = useRouter()
    const id = params?.id as string
    const data = MOCK_INSTRUCTIONS[id]

    if (!data) return <div className="p-8 text-center text-gray-500">Instruction guide not found.</div>

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <KioskHeader title="Guide Viewer" />

            <div className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-8">
                <div className="bg-white shadow-lg rounded-2xl overflow-hidden min-h-[60vh]">
                    <div className="bg-teal-50/50 p-8 border-b border-teal-100 text-center">
                        <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100 border-none mb-4">{data.category}</Badge>
                        <h1 className="text-3xl font-playfair font-bold text-gray-900 mb-2">{data.title}</h1>
                        <p className="text-gray-500 text-sm">Last Updated: {data.date}</p>
                    </div>

                    <div className="p-8 md:p-12 prose prose-teal max-w-none text-gray-700">
                        <div dangerouslySetInnerHTML={{ __html: data.content }} />
                    </div>
                </div>
            </div>
        </div>
    )
}
