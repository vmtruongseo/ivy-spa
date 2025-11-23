"use client";

import { useState, useEffect } from "react";
import Image, { ImageProps } from "next/image";

interface ImageWithFallbackProps extends ImageProps {
  fallbackSrc: string;
}

export function ImageWithFallback({ src, fallbackSrc, alt, ...props }: ImageWithFallbackProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let validSrc = src;
    
    // Fix relative paths from DB that might be missing leading slash
    if (typeof validSrc === 'string' && validSrc && !validSrc.startsWith('http') && !validSrc.startsWith('/')) {
      validSrc = `/${validSrc}`;
    }
    
    // Fix incorrect path pointing to assets/images/mock for JPGs (which are in images/mock)
    if (typeof validSrc === 'string' && validSrc && validSrc.includes('/assets/images/mock/') && validSrc.endsWith('.jpg')) {
      validSrc = validSrc.replace('/assets/images/mock/', '/images/mock/');
    }

    setImgSrc(validSrc);
    setHasError(false);
  }, [src]);

  return (
    <Image
      {...props}
      src={hasError ? fallbackSrc : imgSrc}
      alt={alt}
      onError={() => {
        if (!hasError) {
          setImgSrc(fallbackSrc);
          setHasError(true);
        }
      }}
    />
  );
}
