"use client";

import React from "react";

interface ContactMapProps {
  embedUrl?: string;
}

export default function ContactMap({ embedUrl }: ContactMapProps) {
  // Default to HCMC City Hall if no URL provided
  const mapUrl = embedUrl || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.424167419716!2d106.69841131533416!3d10.77878626209648!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f3a9d8d8b5f%3A0xf2a3a1b2b3b4b5b6!2sHo%20Chi%20Minh%20City%20Hall!5e0!3m2!1sen!2s!4v1625561234567!5m2!1sen!2s";

  return (
    <section className="h-[400px] w-full bg-gray-100 relative">
      <iframe 
        src={mapUrl}
        width="100%" 
        height="100%" 
        style={{ border: 0 }} 
        allowFullScreen 
        loading="lazy"
        className="absolute inset-0 grayscale hover:grayscale-0 transition-all duration-500"
      ></iframe>
    </section>
  );
}
