'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SignedConsent, ConsentForm } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, FileText, User, Calendar, Download, ChevronLeft, ChevronRight, Shield, Globe, Monitor, Hash, Clock, Check } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';
import { RichTextRenderer } from '@/modules/service-ops/components/Consent/RichTextRenderer';
import { ConsentDocumentLayout } from '@/modules/service-ops/components/Consent/ConsentDocumentLayout';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { SignaturePad, SignaturePadRef } from '@/components/ui/signature-pad';
import { toast } from 'sonner';
import { PenTool } from 'lucide-react';

interface SignedConsentDetailViewProps {
  consent: SignedConsent;
  isModal?: boolean;
  onNext?: () => void;
  onPrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export default function SignedConsentDetailView({ 
  consent, 
  isModal = false,
  onNext,
  onPrev,
  hasNext = false,
  hasPrev = false
}: SignedConsentDetailViewProps) {
  const router = useRouter();
  const [isCountersigning, setIsCountersigning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const sigPadRef = React.useRef<SignaturePadRef>(null);
  
  // Prepare data for the layout
  const content = consent.contentSnapshot || (typeof consent.template === 'object' ? (consent.template as any).content : null);
  const intakeFields = (consent as any).intakeFieldsSnapshot || (typeof consent.template === 'object' ? (consent.template as any).intakeFields : []);
  const title = typeof consent.template === 'object' ? (consent.template as any).title : 'Consent Form';
  const version = (consent as any).templateVersion || (typeof consent.template === 'object' ? (consent.template as any).version : undefined);
  const signatureUrl = typeof consent.signature === 'object' ? (consent.signature as any).url : null;
  
  // Get customer and staff names safely
  const customerName = typeof consent.customer === 'object' ? (consent.customer as any).fullName : 'Unknown Client';
  // Staff might not be directly linked in SignedConsent yet, but we can try
  const staffName = 'Staff Member'; // Placeholder or fetch if available

  const handlePrint = () => {
    window.print();
  };

  const handleStaffSign = async () => {
    const signatureData = sigPadRef.current?.getSignature();
    if (!signatureData) {
        toast.error('Please sign before saving');
        return;
    }

    setIsSaving(true);
    try {
        // 1. Upload signature image
        const blob = await (await fetch(signatureData)).blob();
        const formData = new FormData();
        formData.append('file', blob, `staff-signature-${consent.id}.png`);
        formData.append('alt', `Staff Signature for Consent ${consent.id}`);

        const uploadRes = await fetch('/api/media', {
            method: 'POST',
            body: formData
        });

        if (!uploadRes.ok) throw new Error('Failed to upload signature');
        const mediaDoc = await uploadRes.json();

        // 2. Update SignedConsent
        const updateRes = await fetch(`/api/signed-consents/${consent.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                staffSignature: mediaDoc.doc.id,
                staffSignedAt: new Date().toISOString()
            })
        });

        if (!updateRes.ok) throw new Error('Failed to update consent');
        
        toast.success('Staff signature saved successfully');
        setIsCountersigning(false);
        router.refresh();
    } catch (error) {
        console.error(error);
        toast.error('Failed to save staff signature');
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <div className={`space-y-6 ${isModal ? '' : 'p-6'}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        {!isModal ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Signed Consent Form</h1>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Signed: {format(new Date(consent.signedAt), 'PPP p')}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
             {/* Navigation for Modal */}
             <div className="flex items-center border rounded-md bg-white shadow-sm">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={onPrev} 
                  disabled={!hasPrev}
                  title="Previous Consent in Booking"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="h-4 w-px bg-gray-200" />
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={onNext} 
                  disabled={!hasNext}
                  title="Next Consent in Booking"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
             </div>
             <Badge variant="outline" className="ml-2">
                {title}
             </Badge>
          </div>
        )}
        
        <div className="flex gap-2">
          {!(consent as any).staffSignature && (
             <Button variant="outline" onClick={() => setIsCountersigning(true)}>
                <PenTool className="h-4 w-4 mr-2" />
                Staff Countersign
             </Button>
          )}
          <Button variant="outline" onClick={handlePrint}>
            <Download className="h-4 w-4 mr-2" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content - The Document */}
        <div className="md:col-span-2">
          <ConsentDocumentLayout
            title={title}
            content={content}
            intakeFields={intakeFields}
            answers={consent.medicalHistoryAnswers as Record<string, any> || {}}
            version={version}
            signature={signatureUrl}
            staffSignature={(consent as any).staffSignature?.url || undefined}
            customerName={customerName}
            staffName={staffName}
            date={consent.signedAt}
            id={consent.id}
            ipAddress={consent.ipAddress || undefined}
            signatureHash={consent.signatureHash || undefined}
            isSigned={true} // Always true for SignedConsent view
            className="shadow-md print:shadow-none print:border-0"
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">
                    {typeof consent.customer === 'object' ? (consent.customer as any)?.fullName || (consent.customer as any)?.email : 'Unknown'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Template Info */}
          <Card>
            <CardHeader>
              <CardTitle>Template</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span>{typeof consent.template === 'object' ? (consent.template as any)?.title : 'Unknown Template'}</span>
               </div>
            </CardContent>
          </Card>

          {/* Digital Signature Metadata */}
          <Card className="bg-slate-50 border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2 text-slate-700">
                <Shield className="h-4 w-4" />
                Digital Signature Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600">
               <div className="flex items-start gap-2">
                  <Clock className="h-3.5 w-3.5 mt-0.5 text-slate-400" />
                  <div>
                    <span className="font-medium block text-slate-700">Signed At</span>
                    <span className="font-mono">{format(new Date(consent.signedAt), 'yyyy-MM-dd HH:mm:ss')}</span>
                  </div>
               </div>

               {/* Booking Staff (Agent) */}
               {consent.booking && typeof consent.booking === 'object' && (consent.booking as any).staff && (
                 <div className="flex items-start gap-2">
                    <User className="h-3.5 w-3.5 mt-0.5 text-slate-400" />
                    <div>
                      <span className="font-medium block text-slate-700">Staff / Agent</span>
                      <span className="font-mono">
                        {typeof (consent.booking as any).staff === 'object' 
                          ? ((consent.booking as any).staff.fullName || (consent.booking as any).staff.email) 
                          : 'Unknown'}
                      </span>
                    </div>
                 </div>
               )}
               
               {consent.ipAddress && (
                 <div className="flex items-start gap-2">
                    <Globe className="h-3.5 w-3.5 mt-0.5 text-slate-400" />
                    <div>
                      <span className="font-medium block text-slate-700">IP Address</span>
                      <span className="font-mono">{consent.ipAddress}</span>
                    </div>
                 </div>
               )}

               {consent.userAgent && (
                 <div className="flex items-start gap-2">
                    <Monitor className="h-3.5 w-3.5 mt-0.5 text-slate-400" />
                    <div>
                      <span className="font-medium block text-slate-700">Device Info</span>
                      <span className="break-all">{consent.userAgent}</span>
                    </div>
                 </div>
               )}

               {consent.signatureHash && (
                 <div className="flex items-start gap-2">
                    <Hash className="h-3.5 w-3.5 mt-0.5 text-slate-400" />
                    <div>
                      <span className="font-medium block text-slate-700">Signature Hash</span>
                      <span className="font-mono break-all text-[10px] leading-tight">{consent.signatureHash}</span>
                    </div>
                 </div>
               )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isCountersigning} onOpenChange={setIsCountersigning}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Staff Countersignature</DialogTitle>
            </DialogHeader>
            <div className="py-4">
                <p className="text-sm text-gray-500 mb-4">
                    As a staff member, please sign below to verify that you have witnessed the client's consent and explained the procedure risks.
                </p>
                <div className="border rounded-md">
                    <SignaturePad ref={sigPadRef} height={150} className="w-full" />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsCountersigning(false)}>Cancel</Button>
                <Button onClick={handleStaffSign} disabled={isSaving}>
                    {isSaving ? 'Saving...' : 'Confirm Signature'}
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
