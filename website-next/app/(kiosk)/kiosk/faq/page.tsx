"use client"

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ChevronLeft, HelpCircle } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'

const faqs = [
    {
        question: "How do I check in?",
        answer: "You can check in by scanning the QR code at the reception kiosk or by entering your phone number. If you have an appointment, our system will automatically find it."
    },
    {
        question: "Can I book an appointment here?",
        answer: "Yes! Use the 'New Booking' option on the home screen to schedule a service for today or a future date."
    },
    {
        question: "What if I'm late?",
        answer: "Please clearify with our reception staff if you expect to be late. We may need to shorten your service time or reschedule to accommodate other guests."
    },
    {
        question: "Do you accept credit cards?",
        answer: "Yes, we accept all major credit cards, debit cards, and cash. Payment is usually handled at the end of your service."
    },
    {
        question: "What products do you use?",
        answer: "We strictly use premium, dermatologically tested products. Ask your therapist for specific details about the products used in your treatment."
    },
    {
        question: "How do I earn Royal Points?",
        answer: "You earn Royal Points automatically with every service and product purchase. You can redeem them for discounts on future visits."
    }
]

import KioskHeader from '../_components/KioskHeader'

export default function KioskFAQPage() {
    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <KioskHeader title="Help Center" />

            <div className="flex-1 p-6 md:p-12 font-sans max-w-4xl mx-auto w-full">
                <div className="text-center mb-10 space-y-4">
                    <div className="w-20 h-20 bg-ivy-primary/10 rounded-full flex items-center justify-center mx-auto text-ivy-primary">
                        <HelpCircle size={40} />
                    </div>
                    <h1 className="text-4xl font-playfair font-bold text-gray-900">Frequently Asked Questions</h1>
                    <p className="text-xl text-gray-500">Find answers to common questions about your visit.</p>
                </div>

                <Card className="shadow-lg border-0">
                    <CardContent className="p-8">
                        <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem key={index} value={`item-${index}`} className="border-b-gray-100 last:border-0">
                                    <AccordionTrigger className="text-lg font-medium py-6 hover:text-ivy-primary transition-colors hover:no-underline text-left">
                                        {faq.question}
                                    </AccordionTrigger>
                                    <AccordionContent className="text-gray-600 text-lg leading-relaxed pb-6">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>

                <div className="mt-12 text-center text-gray-500">
                    <p>Still have questions? Please speak to our friendly reception staff.</p>
                </div>
            </div>
        </div>
    )
}
