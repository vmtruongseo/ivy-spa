'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Image, { ImageProps } from 'next/image';
import { cn } from '@/lib/utils';

interface ParallaxImageProps extends Omit<ImageProps, 'style'> {
  containerClassName?: string;
  offset?: number;
}

export function ParallaxImage({ 
  containerClassName, 
  offset = 50,
  className,
  alt,
  ...props 
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div 
      ref={ref} 
      className={cn("relative overflow-hidden", containerClassName)}
    >
      <motion.div 
        style={{ y }}
        className="absolute inset-0 h-[120%] w-full -top-[10%]"
      >
        <Image
          {...props}
          alt={alt}
          className={cn("object-cover w-full h-full", className)}
        />
      </motion.div>
    </div>
  );
}
