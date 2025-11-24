'use client';

import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Eraser, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface ConsentSigningModalProps {
    isOpen: boolean;
    onClose: () => void;
    form: {
        id: string;
        title: string;
        content?: any;
    } | null;
    onSign: (formId: string, signatureData: string) => void;
}

export default function ConsentSigningModal({ isOpen, onClose, form, onSign }: ConsentSigningModalProps) {
    const sigPad = useRef<SignatureCanvas>(null);
    const [isEmpty, setIsEmpty] = useState(true);

    const clear = () => {
        sigPad.current?.clear();
        setIsEmpty(true);
    };

    const save = () => {
        if (sigPad.current?.isEmpty()) {
            toast.error('Please sign the form before confirming.');
            return;
        }
        
        const signatureData = sigPad.current?.getTrimmedCanvas().toDataURL('image/png');
        if (signatureData && form) {
            onSign(form.id, signatureData);
            onClose();
        }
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

                <div className="flex-1 overflow-y-auto border rounded-md p-4 bg-gray-50 my-4">
                    <div className="prose max-w-none">
                        {/* TODO: Implement proper RichText rendering */}
                        {typeof form.content === 'string' ? (
                            <div dangerouslySetInnerHTML={{ __html: form.content }} />
                        ) : (
                            <pre className="whitespace-pre-wrap text-sm text-gray-700">
                                {JSON.stringify(form.content, null, 2)}
                            </pre>
                        )}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg bg-white p-2">
                        <p className="text-xs text-gray-400 mb-2 uppercase font-bold tracking-wider">Signature</p>
                        <div className="h-[200px] w-full bg-white cursor-crosshair">
                            <SignatureCanvas 
                                ref={sigPad}
                                canvasProps={{
                                    className: 'w-full h-full',
                                    style: { width: '100%', height: '100%' }
                                }}
                                onEnd={handleEnd}
                                backgroundColor="rgba(255, 255, 255, 1)"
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
