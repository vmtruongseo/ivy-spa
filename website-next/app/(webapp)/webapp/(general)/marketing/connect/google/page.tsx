/**
 * Google Social Connect Page
 *
 * Created: 2025-12-16
 * @module marketing/connect/google
 */

'use client'

import React from 'react';
import { useRouter } from 'next/navigation';
import { GoogleOAuthButton } from './GoogleOAuthButton';

export default function GoogleConnectPage() {
  const router = useRouter();

  const handleSuccess = async (credential: string) => {
    try {
      const res = await fetch('/webapp/marketing/connect/google/api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      });
      const data = await res.json();
      if (data.success) {
        router.push('/webapp/marketing/connect/google/success');
      } else {
        router.push('/webapp/marketing/connect/google/error');
      }
    } catch (e) {
      router.push('/webapp/marketing/connect/google/error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivy-bg p-8">
      <div className="bg-white rounded-xl shadow-lg p-10 max-w-md w-full text-center">
        <h1 className="text-2xl font-playfair text-ivy-primary mb-4">Connect with Google</h1>
        <p className="text-gray-600 mb-6">Link your IVY Spa account with Google for faster login and exclusive benefits.</p>
        <GoogleOAuthButton onSuccess={handleSuccess} onError={() => { router.push('/webapp/marketing/connect/google/error'); }} />
      </div>
    </div>
  );
}
