import React, { forwardRef } from 'react';
import { RichTextRenderer } from './RichTextRenderer';
import { IntakeFields } from './IntakeFields';
import { SignaturePad, SignaturePadRef } from '@/components/ui/signature-pad';
import Image from 'next/image';
import { format } from 'date-fns';

interface ConsentDocumentLayoutProps {
  title: string;
  content: any; // Rich text content
  intakeFields: any[];
  answers: Record<string, any>;
  onAnswerChange?: (fieldId: string, value: any) => void;
  
  // Signature props
  signature?: string; // Base64 signature if already signed
  staffSignature?: string; // Base64 staff signature
  isSigning?: boolean; // True if in "signing" mode (show pad)
  isSigned?: boolean; // True if already signed (show date/status if signature missing)
  
  // Metadata
  id?: string;
  version?: string | number;
  customerName?: string;
  staffName?: string;
  date?: string;
  ipAddress?: string;
  signatureHash?: string;
  
  // Settings
  requireStaffSignature?: boolean;
  isStaffView?: boolean;

  // Styling
  className?: string;
}

export const ConsentDocumentLayout = forwardRef<SignaturePadRef, ConsentDocumentLayoutProps>(({
  title,
  content,
  intakeFields,
  answers,
  onAnswerChange,
  signature,
  staffSignature,
  isSigning = false,
  isSigned = false,
  id,
  version,
  customerName,
  staffName,
  date,
  ipAddress,
  signatureHash,
  requireStaffSignature = false,
  isStaffView = false,
  className = ''
}, ref) => {
  const readOnly = !isSigning;

  // Filter out redundant fields (Signature, Date) that are handled by the system
  const filteredIntakeFields = intakeFields?.filter(field => {
    const label = (typeof field.label === 'string' ? field.label : field.label?.en || '').toLowerCase();
    const labelVi = (typeof field.label === 'object' && field.label?.vi) ? field.label.vi.toLowerCase() : '';
    
    // Exact matches for "Signature" and "Date" fields to avoid removing "Date of Birth"
    const isSignature = label === 'signature' || labelVi === 'chữ ký';
    const isDate = label === 'date' || labelVi === 'ngày' || label === 'record date' || labelVi === 'ngày ghi nhận';
    
    return !isSignature && !isDate;
  }) || [];

  return (
    <div className={`bg-white p-3 md:p-8 max-w-4xl mx-auto shadow-sm border ${className}`} id="consent-document">
      {/* Header */}
      <div className="mb-4 md:mb-8 text-center border-b pb-4 md:pb-6">
        <h1 className="text-xl md:text-2xl font-bold font-playfair text-gray-900 mb-2">{title}</h1>
        <div className="text-xs md:text-sm text-gray-500 flex flex-col md:flex-row justify-center gap-2 md:gap-4 items-center">
          {version && <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">v{version}</span>}
          {date && <span>Date: {format(new Date(date), 'PPP')}</span>}
          {customerName && <span>Client: {customerName}</span>}
        </div>
      </div>

      {/* Intake Fields */}
      {filteredIntakeFields.length > 0 && (
        <div className="mb-6 md:mb-8 bg-gray-50 p-3 md:p-6 rounded-lg border border-gray-100">
          <IntakeFields 
            fields={filteredIntakeFields}
            values={answers}
            onChange={onAnswerChange || (() => {})}
            readOnly={readOnly}
            isStaffView={isStaffView}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="prose max-w-none mb-8">
        <RichTextRenderer content={content} />
      </div>

      {/* Signature Section */}
      <div className="mt-12 pt-8 border-t break-inside-avoid">
        <div className="flex justify-between items-end">
          <div className="w-1/2 pr-8">
            <p className="mb-4 font-bold text-sm uppercase tracking-wide text-gray-500">Client Signature</p>
            
            {isSigning ? (
              <div className="border rounded-md bg-white">
                <SignaturePad 
                  ref={ref}
                  height={150}
                  className="w-full"
                />
              </div>
            ) : (
              <div className="h-32 border-b border-gray-300 flex items-end pb-2">
                {signature ? (
                  <img src={signature} alt="Client Signature" className="max-h-28 max-w-full object-contain" />
                ) : isSigned ? (
                   <div className="w-full text-center pb-4">
                      <p className="text-green-600 font-playfair italic text-lg">Digitally Signed</p>
                      <p className="text-xs text-gray-400">Signature on file</p>
                   </div>
                ) : (
                  <span className="text-gray-400 italic">Not signed</span>
                )}
              </div>
            )}
            
            <div className="mt-2">
              <p className="font-medium">{customerName || 'Client'}</p>
              {date && <p className="text-xs text-gray-500">{format(new Date(date), 'PPP')}</p>}
            </div>
          </div>

          {(requireStaffSignature || staffSignature) && (
            <div className="w-1/3">
              <p className="mb-4 font-bold text-sm uppercase tracking-wide text-gray-500">Staff</p>
              <div className="h-32 border-b border-gray-300 flex items-end pb-2">
                {staffSignature ? (
                    <img src={staffSignature} alt="Staff Signature" className="max-h-28 max-w-full object-contain" />
                ) : (
                    <span className="text-gray-400 italic text-sm">Verified by</span>
                )}
              </div>
              <div className="mt-2">
                <p className="font-medium">{staffName || 'Staff Member'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Digital Certificate Footer (Visible in Print) */}
      <div className="mt-16 pt-4 border-t-2 border-gray-100 text-xs text-gray-400 hidden print:block break-inside-avoid">
        <div className="flex justify-between items-end">
            <div className="space-y-1">
                <p className="font-bold text-gray-500 uppercase tracking-wider">Digital Certificate</p>
                <p>Document ID: <span className="font-mono text-gray-600">{id || 'PENDING'}</span></p>
                <p>Timestamp: <span className="font-mono text-gray-600">{date ? format(new Date(date), 'yyyy-MM-dd HH:mm:ss XXX') : 'PENDING'}</span></p>
                {ipAddress && <p>IP Address: <span className="font-mono text-gray-600">{ipAddress}</span></p>}
                {signatureHash && <p>Signature Hash: <span className="font-mono text-gray-600">{signatureHash.substring(0, 20)}...</span></p>}
            </div>
            <div className="text-right">
                <p className="font-bold text-ivy-primary">IVY Beauty & Spa</p>
                <p>Medical Aesthetics Platform</p>
                <p>Generated: {format(new Date(), 'PPP p')}</p>
            </div>
        </div>
      </div>
    </div>
  );
});

ConsentDocumentLayout.displayName = 'ConsentDocumentLayout';
