'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X } from 'lucide-react';

const BeforeDashboard = (props: any) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="before-dashboard" style={{ marginBottom: '2rem' }}>
      <div className="before-dashboard__card" style={{
        backgroundColor: '#FFFAFB',
        border: '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '2rem',
        textAlign: 'center',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      }}>
        <button 
          onClick={() => setIsVisible(false)}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#6B7280',
            padding: '0.5rem',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.2s'
          }}
          className="hover:bg-gray-100"
          aria-label="Close welcome message"
        >
          <X size={24} />
        </button>

        <div className="before-dashboard__logo" style={{ marginBottom: '1rem' }}>
          <Image 
            src="/assets/images/logo-ivy-beauty-spa-2025.svg" 
            alt="IVY Beauty & Spa" 
            width={120} 
            height={120}
            style={{ objectFit: 'contain' }}
          />
        </div>

        <h2 className="before-dashboard__title" style={{
          fontFamily: 'var(--font-playfair), serif',
          fontSize: '2rem',
          color: '#0ABAB5',
          marginBottom: '0.5rem'
        }}>
          Welcome to IVY Beauty & Spa Management
        </h2>
        <p className="before-dashboard__description" style={{
          fontFamily: 'var(--font-futura), sans-serif',
          color: '#4B5563',
          maxWidth: '600px',
          margin: '0 auto',
          lineHeight: '1.6'
        }}>
          Manage your services, bookings, and content with elegance. 
          Use the sidebar to navigate through the different sections of your application.
        </p>
        
        <div className="before-dashboard__actions" style={{
          display: 'flex',
          gap: '1rem',
          marginTop: '1rem'
        }}>
          <Link href="/admin/collections/services/create" className="btn" style={{
            backgroundColor: '#0ABAB5',
            color: 'white',
            padding: '0.75rem 1.5rem',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}>
            Add New Service
          </Link>
          <Link href="/admin/collections/blogs/create" className="btn" style={{
            backgroundColor: 'white',
            color: '#0ABAB5',
            border: '1px solid #0ABAB5',
            padding: '0.75rem 1.5rem',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: '500',
            transition: 'all 0.2s'
          }}>
            Write New Blog
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BeforeDashboard;
