'use client';

import React, { useEffect, useState, useRef } from 'react';
import { RichTextRenderer } from './RichTextRenderer';
import { SignaturePad, SignaturePadRef } from '@/components/ui/signature-pad';
import { IntakeFields } from './IntakeFields';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, CheckCircle, FileText, ChevronLeft, ChevronRight } from 'lucide-react';

interface ConsentForm {
  id: string;
  title: string;
  content: any;
  isSigned: boolean;
  signedDate: string | null;
  intakeFields?: any[];
}

interface ConsentFlowProps {
  bookingId: string;
  customer?: any;
}

export const ConsentFlow: React.FC<ConsentFlowProps> = ({ bookingId, customer }) => {
  const [loading, setLoading] = useState(true);
  const [consents, setConsents] = useState<ConsentForm[]>([]);
  const [selectedConsent, setSelectedConsent] = useState<ConsentForm | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [intakeValues, setIntakeValues] = useState<Record<string, any>>({});
  const [prefilledFields, setPrefilledFields] = useState<string[]>([]);
  const sigPadRef = useRef<SignaturePadRef>(null);

  const [customerId, setCustomerId] = useState<string | null>(null);

  useEffect(() => {
    if (customer && customer.id) {
        setCustomerId(customer.id);
    }
  }, [customer]);

  useEffect(() => {
    fetchConsents();
  }, [bookingId]);

  // Prefill logic when a consent is selected
  useEffect(() => {
    if (selectedConsent && selectedConsent.intakeFields && customer && !selectedConsent.isSigned) {
        const { values, prefilled } = prefillIntakeFields(selectedConsent.intakeFields, customer);
        setIntakeValues(prev => ({ ...prev, ...values }));
        setPrefilledFields(prefilled);
    } else {
        setPrefilledFields([]);
    }
  }, [selectedConsent, customer]);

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
          }

          if (value) {
              values[field.id] = value;
              prefilled.push(field.id);
          }
      });

      return { values, prefilled };
  };

  const fetchConsents = async () => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/required-consents`);
      if (!res.ok) throw new Error('Failed to fetch consents');
      const data = await res.json();
      setConsents(data.consents);
      setCustomerId(data.customerId);
      return data.consents;
    } catch (error) {
      console.error(error);
      toast.error('Failed to load consent forms');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const handleSign = async () => {
    if (!selectedConsent) {
      toast.error('Missing required information');
      return;
    }

    // Validate required intake fields
    if (selectedConsent.intakeFields) {
        const missingFields = selectedConsent.intakeFields.filter(field => {
            if (!field.required) return false;
            const val = intakeValues[field.id];
            // Check for empty string, null, undefined. 
            // For boolean, false is a valid value if it's a checkbox, but usually required means "must be checked" or "must be answered"?
            // Let's assume required text/select must be non-empty.
            if (field.type === 'boolean') {
                // If required boolean, maybe it means "must be true" (like "I agree")? 
                // Or just that it must be present? 
                // Usually for intake forms, required boolean means "must check this box".
                return val !== true;
            }
            return !val || (typeof val === 'string' && val.trim() === '');
        });

        if (missingFields.length > 0) {
            console.log('Missing fields:', missingFields);
            toast.error(`Please fill in all required fields: ${missingFields.map(f => f.label).join(', ')}`);
            return;
        }
    }

    const signatureDataUrl = sigPadRef.current?.getSignature();
    if (!signatureDataUrl) {
        toast.error('Please sign the form');
        return;
    }

    try {
      setIsSigning(true);

      const payload = {
        bookingId: bookingId,
        formId: selectedConsent.id,
        signatureData: signatureDataUrl,
        customerId: customerId,
        answers: intakeValues
      };

      const createRes = await fetch('/api/signed-consents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!createRes.ok) throw new Error('Failed to save consent');

      toast.success('Consent signed successfully');
      
      // Refresh list and auto-advance
      const updatedConsents = await fetchConsents();
      
      // Find current index in the updated list (by ID)
      const currentIdx = updatedConsents.findIndex((c: ConsentForm) => c.id === selectedConsent.id);
      
      // Try to find next unsigned form
      let nextForm = null;
      
      // 1. Look forward
      for (let i = currentIdx + 1; i < updatedConsents.length; i++) {
          if (!updatedConsents[i].isSigned) {
              nextForm = updatedConsents[i];
              break;
          }
      }
      
      // 2. If none forward, look backward (start from 0)
      if (!nextForm) {
          for (let i = 0; i < currentIdx; i++) {
              if (!updatedConsents[i].isSigned) {
                  nextForm = updatedConsents[i];
                  break;
              }
          }
      }

      if (nextForm) {
          setSelectedConsent(nextForm);
          toast.info(`Next form: ${nextForm.title}`);
      } else {
          setSelectedConsent(null);
          toast.success("All forms completed!");
      }

    } catch (error) {
      console.error(error);
      toast.error('Failed to save signature');
    } finally {
      setIsSigning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-ivy-primary" />
      </div>
    );
  }

  if (selectedConsent) {
    const currentIndex = consents.findIndex(c => c.id === selectedConsent.id);
    const hasPrev = currentIndex > 0;
    const hasNext = currentIndex < consents.length - 1;

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setSelectedConsent(null)} className="pl-0 hover:pl-2 transition-all">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to List
          </Button>

          <div className="flex gap-2">
             <Button 
                variant="outline" 
                size="sm"
                disabled={!hasPrev}
                onClick={() => setSelectedConsent(consents[currentIndex - 1])}
             >
                <ChevronLeft className="w-4 h-4 mr-1" /> Previous
             </Button>
             <Button 
                variant="outline" 
                size="sm"
                disabled={!hasNext}
                onClick={() => setSelectedConsent(consents[currentIndex + 1])}
             >
                Next <ChevronRight className="w-4 h-4 ml-1" />
             </Button>
          </div>
        </div>

        <Card className="border-none shadow-lg">
          <CardHeader className="bg-gray-50 border-b">
            <CardTitle className="font-playfair text-2xl text-ivy-text">
              {selectedConsent.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="prose max-w-none mb-8 font-futura">
              <RichTextRenderer content={selectedConsent.content} />
            </div>

            {/* Intake Fields */}
            {selectedConsent.intakeFields && selectedConsent.intakeFields.length > 0 && (
                <IntakeFields 
                    fields={selectedConsent.intakeFields} 
                    values={intakeValues}
                    onChange={(id, val) => setIntakeValues(prev => ({ ...prev, [id]: val }))}
                    readOnly={selectedConsent.isSigned}
                    prefilledFields={prefilledFields}
                />
            )}

            <div className="border-t pt-8">
              <h3 className="text-lg font-bold font-montserrat mb-4">Signature</h3>
              {selectedConsent.isSigned ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  This form was signed on {new Date(selectedConsent.signedDate!).toLocaleDateString()}
                </div>
              ) : (
                <div className="space-y-4">
                    <SignaturePad ref={sigPadRef} />
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setSelectedConsent(null)}>Cancel</Button>
                        <Button onClick={handleSign} disabled={isSigning}>
                            {isSigning ? 'Saving...' : 'Confirm & Sign'}
                        </Button>
                    </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h1 className="font-playfair text-3xl text-ivy-text mb-2">Required Consents</h1>
        <p className="text-gray-500">Please review and sign the following documents for your treatment.</p>
      </div>

      <div className="grid gap-4">
        {consents.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">All Set!</h3>
            <p className="text-gray-500">No consent forms required for this booking.</p>
          </div>
        ) : (
          consents.map((consent) => (
            <Card 
              key={consent.id} 
              className={`cursor-pointer transition-all hover:shadow-md border-l-4 ${
                consent.isSigned ? 'border-l-green-500 bg-green-50/30' : 'border-l-ivy-primary'
              }`}
              onClick={() => setSelectedConsent(consent)}
            >
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-full ${consent.isSigned ? 'bg-green-100' : 'bg-blue-50'}`}>
                    <FileText className={`h-6 w-6 ${consent.isSigned ? 'text-green-600' : 'text-ivy-primary'}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-ivy-text">{consent.title}</h3>
                    <p className="text-sm text-gray-500">
                      {consent.isSigned ? 'Signed' : 'Pending Signature'}
                    </p>
                  </div>
                </div>
                <div>
                  {consent.isSigned ? (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-none">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Completed
                    </Badge>
                  ) : (
                    <Button size="sm" className="bg-ivy-primary text-white hover:bg-ivy-primary/90">
                      Read & Sign
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
