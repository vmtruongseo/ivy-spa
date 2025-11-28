'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import useSWR, { mutate } from 'swr';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Save, Clock, User, AlertCircle, Camera, Plus, Trash2, CheckCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from 'sonner';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function TreatmentRecordPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const { data: booking, error: bookingError } = useSWR(bookingId ? `/api/bookings/${bookingId}?depth=1` : null, fetcher);
  const { data: consentData } = useSWR(bookingId ? `/api/bookings/${bookingId}/required-consents` : null, fetcher);
  
  const missingConsents = consentData?.consents?.filter((c: any) => !c.isSigned) || [];
  const hasMissingConsents = missingConsents.length > 0;
  
  // State for Treatment Record Form
  const [notes, setNotes] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [parameters, setParameters] = useState<{device: string, settings: string, area: string}[]>([]);
  const [consumables, setConsumables] = useState<{item: string, quantity: number}[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing record if any (mock logic for now, would fetch /api/treatment-records?where[booking][equals]=id)
  
  const handleStartService = async () => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'in-service', actualStartTime: new Date().toISOString() }),
      });
      if (res.ok) {
        toast.success('Service started');
        mutate(`/api/bookings/${bookingId}`);
      }
    } catch (error) {
      toast.error('Failed to start service');
    }
  };

  const handleCompleteService = async () => {
    try {
      // 1. Save Treatment Record
      await handleSaveRecord();

      // 2. Update Booking Status
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed', actualEndTime: new Date().toISOString() }),
      });
      
      if (res.ok) {
        toast.success('Service completed');
        router.push('/webapp/my-tasks');
      }
    } catch (error) {
      toast.error('Failed to complete service');
    }
  };

  const handleSaveRecord = async () => {
    setIsSubmitting(true);
    try {
      // Create or Update Treatment Record
      const res = await fetch('/api/treatment-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking: bookingId,
          customerName: booking.customer?.name || 'Guest',
          staff: typeof booking.staff === 'object' ? booking.staff?.id : booking.staff,
          treatmentNotes: notes,
          medicalHistorySnapshot: medicalHistory,
          parameters,
          consumablesUsed: consumables,
        }),
      });

      if (res.ok) {
        toast.success('Record saved successfully');
      } else {
        throw new Error('Failed to save');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to save record');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!booking) return <div className="p-6">Loading...</div>;

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 font-playfair">Treatment Record</h1>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>#{booking.id.slice(-6).toUpperCase()}</span>
              <span>•</span>
              <span>{booking.customer.name}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {booking.status === 'checked-in' && (
            <Button 
              onClick={() => {
                if (hasMissingConsents) {
                  toast.warning('Please ensure all consents are signed before starting.');
                }
                handleStartService();
              }} 
              className={`${hasMissingConsents ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
            >
              {hasMissingConsents ? <AlertCircle className="w-4 h-4 mr-2" /> : <Clock className="w-4 h-4 mr-2" />}
              {hasMissingConsents ? 'Start (Missing Consent)' : 'Start Timer'}
            </Button>
          )}
          {booking.status === 'in-service' && (
            <Button onClick={handleCompleteService} className="bg-green-600 hover:bg-green-700 text-white">
              <CheckCircle className="w-4 h-4 mr-2" /> Complete Service
            </Button>
          )}
          <Button variant="outline" onClick={handleSaveRecord} disabled={isSubmitting}>
            <Save className="w-4 h-4 mr-2" /> Save Draft
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-6">
          
          {/* Left Column: Customer & Service Info */}
          <div className="col-span-1 space-y-6">
            {/* Customer Card */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" /> Customer Profile
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Name</span>
                  <span className="font-medium">{booking.customer.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Phone</span>
                  <span className="font-medium">{booking.customer.phone}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-400 uppercase font-semibold">Medical Alerts</span>
                  <div className="mt-1 flex gap-1 flex-wrap">
                    <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">Allergy: Latex</Badge>
                    <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">Sensitive Skin</Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Service Card */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Service Details</h3>
              <div className="p-3 bg-ivy-primary/5 rounded-lg border border-ivy-primary/10 mb-3">
                <p className="font-bold text-ivy-primary text-lg">
                  {booking.service?.name?.vi || booking.service?.name}
                </p>
                <p className="text-sm text-gray-600 mt-1">{booking.service?.duration} minutes</p>
              </div>
              {booking.notes && (
                <div className="text-sm bg-yellow-50 p-3 rounded border border-yellow-100 text-yellow-800">
                  <span className="font-semibold block mb-1">Booking Notes:</span>
                  {booking.notes}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Treatment Form */}
          <div className="col-span-2 space-y-6">
            <Tabs defaultValue="notes" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="notes">Clinical Notes</TabsTrigger>
                <TabsTrigger value="params">Parameters</TabsTrigger>
                <TabsTrigger value="photos">Photos</TabsTrigger>
                <TabsTrigger value="consents" className="relative">
                  Consents
                  {hasMissingConsents && (
                    <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
                  )}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="notes" className="space-y-4 mt-4">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
                  <div>
                    <Label htmlFor="history">Medical History Update</Label>
                    <Textarea 
                      id="history" 
                      placeholder="Update any changes in medical history..." 
                      className="mt-1.5"
                      value={medicalHistory}
                      onChange={(e) => setMedicalHistory(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="notes">Treatment Notes <span className="text-red-500">*</span></Label>
                    <Textarea 
                      id="notes" 
                      placeholder="Describe the procedure, skin reaction, and outcome..." 
                      className="mt-1.5 min-h-[200px]"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="params" className="space-y-4 mt-4">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Device Parameters</h3>
                    <Button size="sm" variant="outline" onClick={() => setParameters([...parameters, { device: '', settings: '', area: '' }])}>
                      <Plus className="w-4 h-4 mr-2" /> Add Parameter
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {parameters.map((param, idx) => (
                      <div key={idx} className="grid grid-cols-7 gap-2 items-end bg-gray-50 p-3 rounded-lg">
                        <div className="col-span-2">
                          <Label className="text-xs">Device/Product</Label>
                          <Input 
                            value={param.device} 
                            onChange={(e) => {
                              const newParams = [...parameters];
                              newParams[idx].device = e.target.value;
                              setParameters(newParams);
                            }}
                            placeholder="e.g. Laser CO2" 
                            className="h-8 text-sm" 
                          />
                        </div>
                        <div className="col-span-2">
                          <Label className="text-xs">Settings/Dosage</Label>
                          <Input 
                            value={param.settings}
                            onChange={(e) => {
                              const newParams = [...parameters];
                              newParams[idx].settings = e.target.value;
                              setParameters(newParams);
                            }}
                            placeholder="e.g. 15J/cm2" 
                            className="h-8 text-sm" 
                          />
                        </div>
                        <div className="col-span-2">
                          <Label className="text-xs">Area</Label>
                          <Input 
                            value={param.area}
                            onChange={(e) => {
                              const newParams = [...parameters];
                              newParams[idx].area = e.target.value;
                              setParameters(newParams);
                            }}
                            placeholder="e.g. Cheeks" 
                            className="h-8 text-sm" 
                          />
                        </div>
                        <div className="col-span-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                            onClick={() => {
                              const newParams = parameters.filter((_, i) => i !== idx);
                              setParameters(newParams);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {parameters.length === 0 && (
                      <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                        No parameters recorded
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="photos" className="mt-4">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center py-12">
                  <Camera className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="font-medium text-gray-900">Clinical Photos</h3>
                  <p className="text-sm text-gray-500 mb-4">Upload Before/After photos securely</p>
                  <Button variant="outline">
                    <Plus className="w-4 h-4 mr-2" /> Upload Photos
                  </Button>
                  <p className="text-xs text-gray-400 mt-2">(Feature coming soon)</p>
                </div>
              </TabsContent>

              <TabsContent value="consents" className="space-y-4 mt-4">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5" /> Required Consents
                  </h3>
                  
                  <div className="space-y-3">
                    {consentData?.consents?.map((consent: any) => (
                      <div key={consent.id} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${consent.isSigned ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {consent.isSigned ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{consent.title}</p>
                            <p className="text-xs text-gray-500">
                              {consent.isSigned 
                                ? `Signed on ${new Date(consent.signedDate).toLocaleDateString()}` 
                                : 'Signature Required'}
                            </p>
                          </div>
                        </div>
                        {!consent.isSigned && (
                          <Button size="sm" variant="outline" onClick={() => router.push(`/checkin/consent/${bookingId}`)}>
                            Sign Now
                          </Button>
                        )}
                      </div>
                    ))}
                    
                    {consentData?.consents?.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        No consent forms required for this service.
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

        </div>
      </div>
    </div>
  );
}
