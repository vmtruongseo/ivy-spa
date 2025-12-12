"use client";

import React from "react";
import { MessageCircle, Facebook, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ContactAlternativeProps {
  title?: string;
}

export default function ContactAlternative({ 
  title = "Kênh Hỗ Trợ Khác" 
}: ContactAlternativeProps) {
  return (
    <section className="py-16 bg-ivy-primary/5">
      <div className="container mx-auto px-6 text-center">
        <h2 className="font-playfair text-3xl font-bold text-ivy-ink mb-8">{title}</h2>
        <div className="flex flex-wrap justify-center gap-6">
          <Button variant="outline" className="h-14 px-8 gap-3 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
            <Facebook className="w-6 h-6" />
            Facebook Messenger
          </Button>
          <Button variant="outline" className="h-14 px-8 gap-3 bg-white hover:bg-blue-50 hover:text-blue-500 hover:border-blue-200">
            <MessageCircle className="w-6 h-6" />
            Zalo Chat
          </Button>
          <Button variant="outline" className="h-14 px-8 gap-3 bg-white hover:bg-pink-50 hover:text-pink-600 hover:border-pink-200">
            <Instagram className="w-6 h-6" />
            Instagram Direct
          </Button>
        </div>
      </div>
    </section>
  );
}
