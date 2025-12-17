'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { useParams } from 'next/navigation';

export default function ConnectPage() {
  const params = useParams();
  const provider = params?.provider as string;
  const [step, setStep] = useState<'login' | 'processing' | 'success'>('login');

  const handleLogin = () => {
    setStep('processing');
    // Simulate API call / OAuth redirect
    setTimeout(() => {
      setStep('success');
      // Send message back to parent
      if (window.opener) {
        window.opener.postMessage({
          type: 'OAUTH_SUCCESS',
          provider: provider,
          token: `mock_${provider}_token_${Date.now()}`
        }, window.location.origin);
        
        // Close after a delay
        setTimeout(() => {
          window.close();
        }, 1500);
      }
    }, 2000);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 text-center space-y-6">
        {step === 'login' && (
          <>
            <h1 className="text-2xl font-bold capitalize">Connect {provider}</h1>
            <p className="text-gray-500">
              Authorize IVY Spa to access your {provider} account to sync posts and reviews.
            </p>
            <Button size="lg" className="w-full capitalize" onClick={handleLogin}>
              Login with {provider}
            </Button>
          </>
        )}

        {step === 'processing' && (
          <>
            <Loader2 className="w-12 h-12 text-ivy-primary animate-spin mx-auto" />
            <h2 className="text-xl font-semibold">Connecting...</h2>
            <p className="text-gray-500">Please wait while we verify your credentials.</p>
          </>
        )}

        {step === 'success' && (
          <>
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
            <h2 className="text-xl font-semibold">Success!</h2>
            <p className="text-gray-500">Your account has been connected.</p>
            <p className="text-sm text-gray-400">This window will close automatically.</p>
          </>
        )}
      </div>
    </div>
  );
}
