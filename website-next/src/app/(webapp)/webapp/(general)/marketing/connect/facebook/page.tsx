'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function FacebookConnectPage() {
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
          provider: 'facebook',
          token: `mock_facebook_token_${Date.now()}`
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
            <h1 className="text-2xl font-bold">Connect Facebook</h1>
            <p className="text-gray-500">
              Authorize IVY Spa to access your Facebook account to sync posts and reviews.
            </p>
            <Button size="lg" className="w-full" onClick={handleLogin}>
              Login with Facebook
            </Button>
          </>
        )}

        {step === 'processing' && (
          <>
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto" />
            <h2 className="text-xl font-semibold">Connecting...</h2>
            <p className="text-gray-500">Please wait while we verify your credentials.</p>
          </>
        )}

        {step === 'success' && (
          <>
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
            <h2 className="text-xl font-semibold">Success!</h2>
            <p className="text-gray-500">Your Facebook account has been connected.</p>
            <p className="text-sm text-gray-400">This window will close automatically.</p>
          </>
        )}
      </div>
    </div>
  );
}