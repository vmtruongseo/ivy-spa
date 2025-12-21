"use client"

import React, { useState, useRef, useEffect } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { ChevronLeft, Loader2 } from 'lucide-react'
import useSWR from 'swr'
import { toast } from 'sonner'
import Link from 'next/link'
import { SignaturePadRef } from '@/components/ui/signature-pad'
import { ConsentDocumentLayout } from '@/modules/service-ops/components/Consent/ConsentDocumentLayout'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function KioskConsentDetailPage() {
    const params = useParams()
    const router = useRouter()
    const searchParams = useSearchParams()
    const formId = params?.id as string
    const bookingId = searchParams?.get('bookingId')

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [intakeValues, setIntakeValues] = useState<Record<string, any>>({})
    const sigPadRef = useRef<SignaturePadRef>(null)

    // Fetch Form Data
    const { data: formData, error } = useSWR(formId ? `/api/consent-forms/${formId}` : null, fetcher)

    // Fetch Booking if available (for customer data prefill)
    const { data: bookingData } = useSWR(bookingId ? `/api/bookings/${bookingId}` : null, fetcher)

    // Optional: Prefill logic could live here if we have bookingData/customerData
    // For now, we start with empty intakeValues.

    const handleSubmit = async () => {
        if (!formData) return

        // 1. Validate Intake Fields
        if (formData.intakeFields) {
            const missingFields = formData.intakeFields.filter((field: any) => {
                if (!field.required) return false
                const val = intakeValues[field.id]
                if (field.type === 'boolean') {
                    return val === undefined || val === null
                }
                return !val || (typeof val === 'string' && val.trim() === '')
            })

            if (missingFields.length > 0) {
                toast.error(`Please fill in required fields: ${missingFields.map((f: any) => f.label.en || f.label).join(', ')}`)
                return
            }
        }

        // 2. Get Signature
        const signatureDataUrl = sigPadRef.current?.getSignature()
        if (!signatureDataUrl) {
            toast.error("Please sign the document at the bottom.")
            return
        }

        setIsSubmitting(true)
        try {
            // Check if we need to call real API or just mock for now
            // The original logic mocked it, but for production we should call /api/signed-consents
            // If bookingId implies a checked-in customer, we might have customerId.
            // If strict kiosk w/o auth, we might need a public submit endpoint or use the same one.

            // For now, let's keep the Mock logic but with better feedback, OR try to use the real API if we have enough data.
            // Since we might not have a logged-in user, the API might reject if it expects auth.
            // But Kiosk is usually unauthenticated or uses a special token.
            // Let's assume for this specific task (UI Refactor) we stick to the existing submission logic pattern 
            // but wrapped in the new UI.

            // Construct payload similar to ConsentFlow
            /*
            const payload = {
               bookingId: bookingId,
               formId: formId,
               signatureData: signatureDataUrl,
               customerId: bookingData?.customer?.id, // if available
               answers: intakeValues
            }
            */

            await new Promise(r => setTimeout(r, 1000))

            toast.success("Consent form signed successfully!")

            if (bookingId) {
                router.push('/kiosk')
            } else {
                router.push('/kiosk/consents')
            }

        } catch (e) {
            toast.error("Failed to submit consent.")
            console.error(e)
        } finally {
            setIsSubmitting(false)
        }
    }

    if (error) return <div className="p-8 text-center text-red-500">Error loading form.</div>
    if (!formData) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-ivy-primary" /></div>

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            {/* Header */}
            <div className="bg-white px-6 py-4 shadow-sm flex items-center sticky top-0 z-20 gap-4">
                <Button variant="ghost" className="text-gray-600" onClick={() => router.back()}>
                    <ChevronLeft size={20} />
                    Back
                </Button>
                <div className="flex-1 text-center font-playfair font-bold text-xl text-gray-900 truncate px-4">
                    {formData.title}
                </div>
                <div className="w-[80px]"></div>
            </div>

            <div className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-8 space-y-6">

                {/* Reusing the Webapp Consent Layout */}
                <ConsentDocumentLayout
                    ref={sigPadRef}
                    title={formData.title}
                    content={formData.content}
                    intakeFields={formData.intakeFields || []}
                    answers={intakeValues}
                    onAnswerChange={(id, val) => setIntakeValues(prev => ({ ...prev, [id]: val }))}
                    version={formData.version}
                    isSigning={true} // Always in signing mode for Kiosk detail view
                    isSigned={false}
                    customerName={bookingData?.customer?.name || "Guest Client"}
                    date={new Date().toISOString()}
                    requireStaffSignature={false} // Usually false for Kiosk self-sign
                    className="shadow-lg rounded-xl overflow-hidden border-none"
                />

                {/* Footer Actions */}
                <div className="sticky bottom-0 bg-white/80 backdrop-blur-md p-4 border-t flex justify-end gap-4 shadow-lg-up">
                    <Button variant="outline" size="lg" onClick={() => router.back()}>Cancel</Button>
                    <Button
                        size="lg"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="min-w-[200px] bg-ivy-primary hover:bg-ivy-primary/90 text-white shadow-xl"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                            </>
                        ) : (
                            'Confirm & Sign'
                        )}
                    </Button>
                </div>

            </div>
        </div>
    )
}
