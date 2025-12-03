'use client';

import React from 'react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import { FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConsentStatusButtonProps {
    bookingId: string;
    serviceId: string | string[];
    onClick: (e: React.MouseEvent) => void;
    className?: string;
    variant?: 'default' | 'outline' | 'ghost' | 'icon';
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function ConsentStatusButton({ 
    bookingId, 
    serviceId, 
    onClick, 
    className,
    variant = 'default' 
}: ConsentStatusButtonProps) {
    
    // 1. Fetch required forms for the service(s)
    // We need to handle array of services
    const serviceIds = Array.isArray(serviceId) ? serviceId.join(',') : serviceId;
    
    // We can't easily fetch forms for multiple services in one GET unless the API supports it.
    // The current API supports ?serviceId=X. 
    // Let's assume we fetch for the first service or we need a better API.
    // For now, let's try to fetch for all services.
    
    // Actually, let's just fetch all forms and filter client-side if the list is small, 
    // OR make multiple requests. 
    // Better: The CheckInModal logic fetches per service.
    // Let's use a key that depends on serviceIds.
    
    const { data: formsData, isLoading: isLoadingForms } = useSWR(
        serviceIds ? `/api/consent-forms?serviceId=${serviceIds}` : null,
        async (url) => {
            // Custom fetcher to handle multiple services if needed
            // If serviceIds contains comma, we might need to split and fetch.
            // But for now, let's assume the API can handle it or we just fetch for the primary service.
            // If the API only handles one, we might miss forms for secondary services.
            // Let's try to fetch for each.
            
            const ids = serviceIds.split(',').filter((id: string) => id && id.trim().length > 0);
            const allForms = [];
            for (const id of ids) {
                const res = await fetch(`/api/consent-forms?serviceId=${id}`);
                if (res.ok) {
                    const data = await res.json();
                    // API returns array directly
                    const formsArray = Array.isArray(data) ? data : (data.docs || []);
                    allForms.push(...formsArray);
                }
            }
            // Deduplicate by ID
            return Array.from(new Map(allForms.map(item => [item.id, item])).values());
        }
    );

    // 2. Fetch signed consents for this booking
    const { data: signedData, isLoading: isLoadingSigned } = useSWR(
        bookingId ? `/api/signed-consents?bookingId=${bookingId}` : null,
        fetcher
    );

    const isLoading = isLoadingForms || isLoadingSigned;
    const forms = formsData || [];
    const signedConsents = signedData?.docs || [];

    // Debug logs
    console.log('ConsentStatusButton Debug:', {
        bookingId,
        serviceIds,
        totalRequiredForms: forms.length,
        totalSignedConsents: signedConsents.length,
        forms: forms.map((f: any) => ({ id: f.id, title: f.title })),
        signedConsentsRaw: signedConsents, // Log raw data to see structure
        signedConsentsMapped: signedConsents.map((s: any) => ({ 
            id: s.id, 
            formRaw: s.template, // Changed from s.form to s.template
            formId: typeof s.template === 'string' ? s.template : s.template?.id 
        }))
    });

    // Calculate status
    const totalForms = forms.length;
    const signedCount = signedConsents.filter((signed: any) => {
        if (!signed) return false;
        
        // Handle case where form might be missing but we want to debug
        // The field in SignedConsents collection is 'template', not 'form'
        const template = signed.template || signed.form; // Fallback to form if template missing (legacy?)
        
        if (!template) {
             console.warn('Signed consent missing template property:', signed);
             return false;
        }
        
        // Normalize template to ID string
        const signedFormId = typeof template === 'string' ? template : template.id;
        
        const isMatch = forms.some((f: any) => {
            if (!f || !f.id) return false;
            return f.id === signedFormId;
        });
        
        if (!isMatch) {
            console.log('No match found for signed form:', signedFormId, 'Available forms:', forms.map((f:any) => f.id));
        }
        
        return isMatch;
    }).length;

    const isComplete = totalForms > 0 && signedCount >= totalForms;
    const isPartial = signedCount > 0 && signedCount < totalForms;
    const isMissing = totalForms > 0 && signedCount === 0;
    const hasNoForms = totalForms === 0;

    if (isLoading) {
        return (
            <Button 
                variant="ghost" 
                size="sm" 
                className={cn("text-gray-400", className)}
                disabled
            >
                <Loader2 className="w-4 h-4 animate-spin" />
            </Button>
        );
    }

    if (hasNoForms) {
        return null; // Don't show if no forms required
    }

    if (variant === 'icon') {
         return (
            <button
                className={cn(
                    "p-1.5 rounded-full transition-colors ml-1 relative group",
                    isComplete ? "text-green-600 hover:bg-green-50" : 
                    isPartial ? "text-orange-500 hover:bg-orange-50" : 
                    "text-red-500 hover:bg-red-50",
                    className
                )}
                title={`Consent Forms: ${signedCount}/${totalForms} Signed`}
                onClick={onClick}
            >
                <FileText className="w-4 h-4" />
                {!isComplete && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
            </button>
        );
    }

    return (
        <Button
            variant="outline"
            size="sm"
            onClick={onClick}
            className={cn(
                "gap-1.5 transition-all border",
                isComplete 
                    ? "border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800" 
                    : isPartial
                        ? "border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                        : "border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700",
                className
            )}
            title={`${signedCount}/${totalForms} forms signed`}
        >
            {isComplete ? (
                <CheckCircle className="w-3.5 h-3.5" />
            ) : (
                <FileText className="w-3.5 h-3.5" />
            )}
            <span className="text-xs font-medium">
                Sign Forms ({signedCount}/{totalForms})
            </span>
        </Button>
    );
}
