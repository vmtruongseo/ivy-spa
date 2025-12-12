'use client';

import React from 'react';

export const CertificatesBlock = ({ block }: { block: any }) => {
  return (
    <section className="py-20 bg-gray-50 text-center">
      <div className="container">
        <h2 className="text-3xl font-playfair font-bold mb-8">{block.title || 'Certificates'}</h2>
        <div className="p-8 border-2 border-dashed border-gray-300 rounded-lg">
          Certificates Carousel Placeholder
        </div>
      </div>
    </section>
  );
};
