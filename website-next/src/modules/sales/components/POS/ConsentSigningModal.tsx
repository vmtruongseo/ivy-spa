'use client';

import React, { useRef, useState, useEffect } from 'react';
import { SignaturePadRef } from '@/components/ui/signature-pad';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Eraser, Check } from 'lucide-react';
import { ConsentDocumentLayout } from '@/modules/service-ops/components/Consent/ConsentDocumentLayout';
import { toast } from 'sonner';

interface ConsentSigningModalProps {
    isOpen: boolean;
    onClose: () => void;
    form: {
        id: string;
        title: string;
        content?: any;
        intakeFields?: any[];
        version?: string;
    } | null;
    onSign: (formId: string, signatureData: string, answers?: any) => void;
    customer?: any;
}

export default function ConsentSigningModal({ isOpen, onClose, form, onSign, customer }: ConsentSigningModalProps) {
    const sigPad = useRef<SignaturePadRef>(null);
    const [answers, setAnswers] = useState<Record<string, any>>({});

    useEffect(() => {
        if (isOpen) {
            setAnswers({});
            sigPad.current?.clear();
            
            // Prefill logic
            if (form?.intakeFields && customer) {
                const { values } = prefillIntakeFields(form.intakeFields, customer);
                setAnswers(values);
            }
        }
    }, [isOpen, form, customer]);

    const prefillIntakeFields = (fields: any[], customerData: any) => {
        const values: Record<string, any> = {};
        const prefilled: string[] = [];

        fields.forEach(field => {
            let value = '';
            const label = field.label?.toLowerCase() || '';
            const mapTo = field.mapToProfile;

            if (mapTo === 'fullName' || label.includes('name') || label.includes('tên')) {
                value = customerData.name || customerData.fullName;
            } else if (mapTo === 'phone' || label.includes('phone') || label.includes('sđt')) {
                value = customerData.phone;
            } else if (mapTo === 'email' || label.includes('email')) {
                value = customerData.email;
            } else if (mapTo === 'dob' || label.includes('dob') || label.includes('birth') || label.includes('sinh')) {
                 if (customerData.dob) {
                    value = new Date(customerData.dob).toISOString().split('T')[0];
                }
            }

            if (value) {
                values[field.id] = value;
                prefilled.push(field.id);
            }
        });

        return { values, prefilled };
    };

    const clear = () => {
        sigPad.current?.clear();
    };

    const save = () => {
        // Validate required fields
        if (form?.intakeFields) {
            for (const field of form.intakeFields) {
                if (field.required && !answers[field.id]) {
                    toast.error(`Please fill out: ${field.label}`);
                    return;
                }
            }
        }

        if (sigPad.current?.isEmpty()) {
            toast.error('Please sign the form before confirming.');
            return;
        }

        const signature = sigPad.current?.getSignature();
        if (signature && form) {
            onSign(form.id, signature, answers);
            onClose();
        }
    };

    if (!form) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 gap-0">
                <DialogHeader className="p-6 pb-2 shrink-0">
                    <DialogTitle>Sign Consent Form</DialogTitle>
                </DialogHeader>
                
                <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
                    <ConsentDocumentLayout 
                        ref={sigPad}
                        title={form.title}
                        content={form.content}
                        intakeFields={form.intakeFields || []}
                        answers={answers}
                        onAnswerChange={(id, val) => setAnswers(prev => ({ ...prev, [id]: val }))}
                        version={form.version}
                        isSigning={true}
                        isSigned={false}
                        customerName={customer?.name || customer?.fullName}
                        date={new Date().toISOString()}
                        className="shadow-lg min-h-full bg-white"
                    />
                </div>

                <DialogFooter className="p-6 border-t bg-white shrink-0">
                    <Button variant="outline" onClick={clear} className="gap-2">
                        <Eraser className="w-4 h-4" />
                        Clear Signature
                    </Button>
                    <div className="flex-1" />
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button 
                        onClick={save} 
                        className="bg-ivy-primary hover:bg-ivy-primary-hover text-white gap-2"
                    >
                        <Check className="w-4 h-4" />
                        Confirm & Sign
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
