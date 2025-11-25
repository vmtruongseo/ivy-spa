import { useState, useCallback } from 'react';
import { toast } from 'sonner';

export function useConsentForms(bookingId?: string) {
    const [forms, setForms] = useState<any[]>([]);
    const [signedForms, setSignedForms] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchFormsForServices = useCallback(async (serviceIds: string[]) => {
        setIsLoading(true);
        try {
            const allForms: any[] = [];
            for (const serviceId of serviceIds) {
                const res = await fetch(`/api/consent-forms?serviceId=${serviceId}`);
                if (res.ok) {
                    const data = await res.json();
                    data.forEach((form: any) => {
                        if (!allForms.find(f => f.id === form.id)) {
                            allForms.push({
                                ...form,
                                title: typeof form.title === 'object' ? (form.title.vi || form.title.en) : form.title
                            });
                        }
                    });
                }
            }
            setForms(allForms);
        } catch (error) {
            console.error('Error fetching consent forms:', error);
            toast.error('Failed to load consent forms');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const submitSignature = useCallback(async (formId: string, signatureData: string, answers?: any, customerId?: string) => {
         try {
            const res = await fetch('/api/signed-consents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bookingId,
                    formId,
                    signatureData,
                    answers,
                    customerId,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to save signature');
            }

            toast.success('Form signed successfully');
            setSignedForms(prev => [...prev, formId]);
            return true;
        } catch (error: any) {
            console.error('Signature save error:', error);
            toast.error(error.message || 'Failed to save signature');
            return false;
        }
    }, [bookingId]);

    return {
        forms,
        signedForms,
        isLoading,
        fetchFormsForServices,
        submitSignature,
        isAllSigned: forms.length === 0 || (forms.length > 0 && forms.every(f => signedForms.includes(f.id)))
    };
}
