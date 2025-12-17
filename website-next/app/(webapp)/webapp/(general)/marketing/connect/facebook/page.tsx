/**
 * Facebook Social Connect Page
 *
 * Created: 2025-12-16
 * @module marketing/connect/facebook
 */

'use client'

import React from 'react';
import { useRouter } from 'next/navigation';

export default function FacebookConnectPage() {
  const router = useRouter();

  const handleSuccess = async (accessToken: string) => {
    try {
      const res = await fetch('/webapp/marketing/connect/facebook/api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken }),
      });
      const data = await res.json();
      if (data.success) {
        router.push('/webapp/marketing/connect/facebook/success');
      } else {
        router.push('/webapp/marketing/connect/facebook/error');
      }
    } catch (e) {
      router.push('/webapp/marketing/connect/facebook/error');
    }
  };

  const handleConnect = () => {
    // Simulate OAuth flow
    const width = 600;
    const height = 600;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;

    const popup = window.open(
      `https://www.facebook.com/v18.0/dialog/oauth?client_id=YOUR_APP_ID&redirect_uri=${encodeURIComponent(window.location.origin + '/webapp/marketing/connect/facebook/callback')}&scope=email,public_profile,pages_manage_posts,pages_read_engagement&response_type=token`,
      'facebook-oauth',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    if (popup) {
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          // In a real implementation, you'd check for the token in localStorage or via message
          handleSuccess('mock_access_token');
        }
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivy-bg p-8">
      <div className="bg-white rounded-xl shadow-lg p-10 max-w-md w-full text-center">
        <h1 className="text-2xl font-playfair text-ivy-primary mb-4">Connect with Facebook</h1>
        <p className="text-gray-600 mb-6">Easily link your IVY Spa account with Facebook to enjoy personalized offers and a seamless experience.</p>
        <button
          onClick={handleConnect}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Connect Facebook Account
        </button>
      </div>
    </div>
  );
}
