'use client';

import React, { useRef, useImperativeHandle, forwardRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from '@/components/ui/button';
import { Eraser } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SignaturePadRef {
  clear: () => void;
  isEmpty: () => boolean;
  getSignature: () => string | null; // Returns dataURL or null if empty
}

interface SignaturePadProps {
  className?: string;
  height?: number;
  onBegin?: () => void;
  onEnd?: () => void;
  showClearButton?: boolean; // If true, shows overlay clear button
}

export const SignaturePad = forwardRef<SignaturePadRef, SignaturePadProps>(({ 
  className, 
  height = 200,
  onBegin,
  onEnd,
  showClearButton = true
}, ref) => {
  const sigPad = useRef<SignatureCanvas>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  useImperativeHandle(ref, () => ({
    clear: () => {
      sigPad.current?.clear();
      setIsEmpty(true);
    },
    isEmpty: () => isEmpty,
    getSignature: () => {
      if (sigPad.current && !sigPad.current.isEmpty()) {
        return sigPad.current.getTrimmedCanvas().toDataURL('image/png');
      }
      return null;
    }
  }));

  const handleBegin = () => {
    setIsEmpty(false);
    onBegin?.();
  };

  const handleEnd = () => {
    if (sigPad.current) {
      const empty = sigPad.current.isEmpty();
      setIsEmpty(empty);
      onEnd?.();
    }
  };

  const handleClear = () => {
    sigPad.current?.clear();
    setIsEmpty(true);
    onEnd?.(); // Notify that it's empty now
  };

  return (
    <div className={cn(
      "relative border-2 rounded-xl overflow-hidden bg-gray-50 transition-colors",
      isEmpty ? "border-dashed border-gray-300" : "border-solid border-ivy-primary",
      className
    )}>
      <SignatureCanvas
        ref={sigPad}
        penColor="black"
        canvasProps={{
          className: 'signature-canvas w-full touch-none',
          style: { width: '100%', height: `${height}px` }
        }}
        onBegin={handleBegin}
        onEnd={handleEnd}
      />
      {showClearButton && !isEmpty && (
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-2 right-2 h-8 w-8 bg-white/80 hover:bg-white rounded-full shadow-sm"
          onClick={handleClear}
          type="button"
        >
          <Eraser className="w-4 h-4 text-gray-600" />
        </Button>
      )}
    </div>
  );
});

SignaturePad.displayName = "SignaturePad";
