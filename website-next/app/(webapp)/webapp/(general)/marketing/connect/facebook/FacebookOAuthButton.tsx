/**
 * Facebook OAuth Button Component
 * Uses Facebook SDK for JavaScript
 *
 * Created: 2025-12-16
 * @module marketing/connect/facebook
 */

'use client';
import React, { useEffect } from 'react';

interface FacebookOAuthButtonProps {
  onSuccess: (accessToken: string) => void;
  onError?: (error: any) => void;
}

export const FacebookOAuthButton: React.FC<FacebookOAuthButtonProps> = ({ onSuccess, onError }) => {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Load Facebook SDK
    if (!window.FB) {
      window.fbAsyncInit = function () {
        window.FB.init({
          appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || '',
          cookie: true,
          xfbml: true,
          version: 'v19.0',
        });
      };
      const script = document.createElement('script');
      script.src = 'https://connect.facebook.net/en_US/sdk.js';
      script.async = true;
      document.body.appendChild(script);
      return () => {
        document.body.removeChild(script);
      };
    }
  }, []);

  const handleLogin = () => {
    if (!window.FB) {
      if (onError) onError('Facebook SDK not loaded');
      return;
    }
    window.FB.login(
      (response: any) => {
        if (response.authResponse) {
          onSuccess(response.authResponse.accessToken);
        } else if (onError) {
          onError(response);
        }
      },
      { scope: 'public_profile,email' }
    );
  };

  return (
    <button
      className="bg-ivy-primary text-ivy-ink font-montserrat font-semibold px-6 py-3 rounded-lg shadow transition-all duration-300 hover:scale-105 focus:outline-none"
      onClick={handleLogin}
      type="button"
    >
      Connect Facebook
    </button>
  );
};
