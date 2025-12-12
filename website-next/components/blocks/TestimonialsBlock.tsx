'use client';

import React from 'react';

export const TestimonialsBlock = ({ block }: { block: any }) => {
  return (
    <section className="py-20 bg-white text-center">
      <div className="container">
        <h2 className="text-3xl font-playfair font-bold mb-8">{block.title || 'Testimonials'}</h2>
        <div className="p-8 border-2 border-dashed border-gray-300 rounded-lg">
          Testimonials Slider Placeholder
        </div>
      </div>
    </section>
  );
};
