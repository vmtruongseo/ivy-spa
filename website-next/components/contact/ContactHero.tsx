"use client";

import React from "react";

export default function ContactHero() {
  return (
    <section className="bg-ivy-bg py-16 md:py-24 text-center">
      <div className="container mx-auto px-6">
        <span className="inline-block px-4 py-1.5 bg-ivy-primary/10 text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest rounded-full mb-6">
          Liên Hệ Với Chúng Tôi
        </span>
        <h1 className="font-playfair text-4xl md:text-6xl font-bold text-ivy-ink mb-6">
          Chúng Tôi Luôn Sẵn Sàng<br />Lắng Nghe Bạn
        </h1>
        <p className="font-futura text-lg text-gray-600 max-w-2xl mx-auto">
          Hãy để lại tin nhắn hoặc ghé thăm trực tiếp các chi nhánh của IVY Beauty & Spa để được tư vấn và trải nghiệm dịch vụ tốt nhất.
        </p>
      </div>
    </section>
  );
}
