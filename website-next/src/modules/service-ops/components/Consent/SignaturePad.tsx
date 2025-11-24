'use client';

import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from '@/components/ui/button';

interface SignaturePadProps {
  onSave: (signatureDataUrl: string) => void;
  onCancel: () => void;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({ onSave, onCancel }) => {
  const sigPad = useRef<SignatureCanvas>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  const clear = () => {
    sigPad.current?.clear();
    setIsEmpty(true);
  };

  const save = () => {
    if (sigPad.current && !sigPad.current.isEmpty()) {
      // Get signature as PNG data URL
      const dataUrl = sigPad.current.getTrimmedCanvas().toDataURL('image/png');
      onSave(dataUrl);
    }
  };

  const handleEnd = () => {
    if (sigPad.current) {
      setIsEmpty(sigPad.current.isEmpty());
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="border-2 border-gray-300 rounded-lg overflow-hidden bg-white w-full max-w-2xl">
        <SignatureCanvas
          ref={sigPad}
          penColor="black"
          canvasProps={{
            className: 'signature-canvas w-full h-64',
            style: { width: '100%', height: '256px' }
          }}
          onEnd={handleEnd}
        />
      </div>
      <div className="flex justify-between w-full max-w-2xl mt-4">
        <Button variant="outline" onClick={clear} disabled={isEmpty}>
          Clear
        </Button>
        <div className="space-x-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={save} disabled={isEmpty} className="bg-ivy-primary text-white hover:bg-ivy-primary/90">
            Confirm Signature
          </Button>
        </div>
      </div>
      <p className="text-sm text-gray-500 mt-2">
        By signing above, you agree to the terms stated in the consent form.
      </p>
    </div>
  );
};
