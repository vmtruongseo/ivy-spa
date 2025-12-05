'use client';

import React, { useRef, useState, useEffect } from 'react';
import { SignaturePad, SignaturePadRef } from '@/components/ui/signature-pad';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Eraser, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { RichTextRenderer } from '@/modules/service-ops/components/Consent/RichTextRenderer';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ConsentSigningModalProps {
    isOpen: boolean;
    onClose: () => void;
    form: {
        id: string;
        title: string;
        content?: any;
        intakeFields?: any[];
    } | null;
    onSign: (formId: string, signatureData: string, answers?: any) => void;
    customer?: any;
}

export default function ConsentSigningModal({ isOpen, onClose, form, onSign, customer }: ConsentSigningModalProps) {
    const sigPad = useRef<SignaturePadRef>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isEmpty, setIsEmpty] = useState(true);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [hasRead, setHasRead] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [prefilledFields, setPrefilledFields] = useState<string[]>([]);

    useEffect(() => {
        if (isOpen) {
            setHasRead(false);
            setAgreed(false);
            setAnswers({});
            setIsEmpty(true);
            setPrefilledFields([]);
            sigPad.current?.clear();
            
            // Prefill logic
            if (form?.intakeFields && customer) {
                const { values, prefilled } = prefillIntakeFields(form.intakeFields, customer);
                setAnswers(values);
                setPrefilledFields(prefilled);
            }

            // Check if content is short enough to not need scrolling
            setTimeout(() => {
                if (scrollRef.current) {
                    const { scrollHeight, clientHeight } = scrollRef.current;
                    if (scrollHeight <= clientHeight + 50) {
                        setHasRead(true);
                    }
                }
            }, 100);
        }
    }, [isOpen, form, customer]);

    const prefillIntakeFields = (fields: any[], customerData: any) => {
        const values: Record<string, any> = {};
        const prefilled: string[] = [];

        fields.forEach(field => {
            let value = '';
            const label = field.label.toLowerCase();
            const mapTo = field.mapToProfile;

            if (mapTo === 'fullName' || label.includes('name') || label.includes('tên')) {
                value = customerData.name;
            } else if (mapTo === 'phone' || label.includes('phone') || label.includes('sđt') || label.includes('số điện thoại')) {
                value = customerData.phone;
            } else if (mapTo === 'email' || label.includes('email')) {
                value = customerData.email;
            } else if (mapTo === 'dob' || label.includes('dob') || label.includes('birth') || label.includes('sinh')) {
                // Ensure date format YYYY-MM-DD for input type="date"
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

    useEffect(() => {
        if (hasRead) {
            // Clear signature when expanding to prevent stretching/distortion
            sigPad.current?.clear();
            setIsEmpty(true);
        }
    }, [hasRead]);

    const handleScroll = () => {
        if (scrollRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
            // Allow 20px buffer
            if (scrollTop + clientHeight >= scrollHeight - 20) {
                setHasRead(true);
            }
        }
    };

    const clear = () => {
        sigPad.current?.clear();
        setIsEmpty(true);
    };

    const save = () => {
        if (!hasRead) {
            toast.error('Please scroll to the bottom to read the full agreement.');
            return;
        }

        // Validate required fields
        if (form?.intakeFields) {
            for (const field of form.intakeFields) {
                if (field.required && !answers[field.mapToProfile || field.label]) {
                    toast.error(`Please fill out: ${field.label}`);
                    return;
                }
            }
        }

        if (!agreed) {
            toast.error('Please agree to the terms and conditions.');
            return;
        }

        if (sigPad.current?.isEmpty()) {
            toast.error('Please sign the form before confirming.');
            return;
        }
        
        const signatureData = sigPad.current?.getSignature();
        if (signatureData && form) {
            onSign(form.id, signatureData, answers);
            onClose();
        }
    };

    const handleAnswerChange = (key: string, value: any) => {
        setAnswers(prev => ({ ...prev, [key]: value }));
    };

    const handleEnd = () => {
        setIsEmpty(sigPad.current?.isEmpty() ?? true);
    };

    if (!form) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[800px] bg-white h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="font-playfair text-2xl">{form.title}</DialogTitle>
                    <DialogDescription>
                        Please read the terms below and sign to consent.
                    </DialogDescription>
                </DialogHeader>

                <div 
                    ref={scrollRef}
                    onScroll={handleScroll}
                    className="flex-1 overflow-y-auto border rounded-md p-4 bg-gray-50 my-4"
                >
                    <div className="prose max-w-none font-futura mb-8">
                        {typeof form.content === 'string' ? (
                            <div dangerouslySetInnerHTML={{ __html: form.content }} />
                        ) : (
                            <RichTextRenderer content={form.content} />
                        )}
                    </div>

                    {/* Intake Fields Section */}
                    {form.intakeFields && form.intakeFields.length > 0 && (
                        <div className="border-t pt-6 mt-6">
                            <h3 className="font-playfair text-lg font-bold mb-4">Client Information</h3>
                            <div className="space-y-6">
                                {form.intakeFields.map((field: any, index: number) => {
                                    const key = field.mapToProfile || field.label;
                                    const isPrefilled = prefilledFields.includes(field.id);
                                    return (
                                        <div key={index} className="space-y-4">
                                            <Label className="text-base font-montserrat font-medium text-gray-700 flex items-center gap-2">
                                                {field.label} {field.required && <span className="text-red-500">*</span>}
                                                {isPrefilled && (
                                                    <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100 font-normal">
                                                        Prefilled from booking
                                                    </span>
                                                )}
                                            </Label>
                                            
                                            {field.type === 'text' && (
                                                <Input 
                                                    type={field.label.toLowerCase().includes('date') || field.label.toLowerCase().includes('dob') ? 'date' : 'text'}
                                                    value={answers[key] || ''}
                                                    onChange={(e) => handleAnswerChange(key, e.target.value)}
                                                    placeholder={field.label.toLowerCase().includes('date') ? '' : "Enter your answer"}
                                                    className="border-0 border-b border-gray-300 rounded-none focus-visible:ring-0 focus-visible:border-ivy-primary px-0 bg-transparent shadow-none placeholder:text-gray-400 font-futura"
                                                />
                                            )}

                                            {field.type === 'date' && (
                                                <Input 
                                                    type="date"
                                                    value={answers[key] || ''}
                                                    onChange={(e) => handleAnswerChange(key, e.target.value)}
                                                    className="border-0 border-b border-gray-300 rounded-none focus-visible:ring-0 focus-visible:border-ivy-primary px-0 bg-transparent shadow-none font-futura"
                                                />
                                            )}

                                            {field.type === 'textarea' && (
                                                <Textarea 
                                                    value={answers[key] || ''}
                                                    onChange={(e) => handleAnswerChange(key, e.target.value)}
                                                    placeholder="Enter details..."
                                                    className="min-h-[80px] border-0 border-b border-gray-300 rounded-none focus-visible:ring-0 focus-visible:border-ivy-primary px-0 bg-transparent shadow-none resize-none placeholder:text-gray-400 font-futura"
                                                />
                                            )}

                                            {field.type === 'boolean' && (
                                                <div className="flex gap-4">
                                                    <Button 
                                                        type="button"
                                                        variant={answers[key] === 'Yes' ? 'default' : 'outline'}
                                                        onClick={() => handleAnswerChange(key, 'Yes')}
                                                        className={`w-24 font-montserrat ${answers[key] === 'Yes' ? 'bg-ivy-primary text-white hover:bg-ivy-primary-hover' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                                                    >
                                                        Yes
                                                    </Button>
                                                    <Button 
                                                        type="button"
                                                        variant={answers[key] === 'No' ? 'default' : 'outline'}
                                                        onClick={() => handleAnswerChange(key, 'No')}
                                                        className={`w-24 font-montserrat ${answers[key] === 'No' ? 'bg-ivy-primary text-white hover:bg-ivy-primary-hover' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                                                    >
                                                        No
                                                    </Button>
                                                </div>
                                            )}

                                            {field.type === 'select' && (
                                                <Select onValueChange={(val) => handleAnswerChange(key, val)} value={answers[key]}>
                                                    <SelectTrigger className="border-0 border-b border-gray-300 rounded-none focus:ring-0 focus:border-ivy-primary px-0 bg-transparent shadow-none font-futura">
                                                        <SelectValue placeholder="Select an option" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {field.options?.map((opt: any) => (
                                                            <SelectItem key={opt.value} value={opt.value}>
                                                                {opt.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    {/* Agreement Checkbox */}
                    <div className="flex flex-col gap-2 mb-4">
                        <div className="flex items-center space-x-3">
                            <input 
                                type="checkbox" 
                                id="agreement" 
                                checked={agreed}
                                onChange={(e) => setAgreed(e.target.checked)}
                                disabled={!hasRead}
                                className="h-5 w-5 rounded border-gray-300 text-ivy-primary focus:ring-ivy-primary disabled:opacity-50 cursor-pointer"
                            />
                            <label 
                                htmlFor="agreement" 
                                className={`text-sm font-montserrat font-medium cursor-pointer ${!hasRead ? 'text-gray-400' : 'text-gray-700'}`}
                            >
                                I have read and agree to the terms and conditions above.
                            </label>
                        </div>
                        {!hasRead && (
                            <p className="text-xs text-amber-600 font-futura italic pl-8">
                                * Please scroll to the bottom of the document to enable agreement.
                            </p>
                        )}
                    </div>

                    <div className={`border-2 border-dashed border-gray-300 rounded-lg bg-white p-2 transition-all duration-500 ease-in-out ${hasRead ? 'opacity-100' : 'opacity-70'}`}>
                        <div className="flex justify-between items-center mb-2">
                            <p className="text-xs text-gray-400 uppercase font-bold tracking-wider font-montserrat">Signature</p>
                            {!hasRead && <p className="text-xs text-amber-600 italic font-futura">Scroll to end to expand</p>}
                        </div>
                        <div 
                            className={`w-full bg-white cursor-crosshair ${hasRead ? 'h-[200px]' : 'h-[60px]'}`}
                        >
                            <SignaturePad 
                                key={hasRead ? 'expanded' : 'collapsed'}
                                ref={sigPad}
                                height={hasRead ? 200 : 60}
                                onEnd={handleEnd}
                                showClearButton={false}
                                className="border-none"
                            />
                        </div>
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="outline" onClick={clear} className="gap-2">
                        <Eraser className="w-4 h-4" />
                        Clear
                    </Button>
                    <div className="flex-1" />
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button 
                        onClick={save} 
                        className="bg-ivy-primary hover:bg-ivy-primary-hover text-white gap-2"
                        disabled={isEmpty}
                    >
                        <Check className="w-4 h-4" />
                        Confirm Signature
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
