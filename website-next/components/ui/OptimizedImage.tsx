'use client';

import Image, { ImageProps } from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface MediaSizes {
    thumbnail?: { url?: string; width?: number; height?: number; filename?: string };
    thumbnail_2x?: { url?: string; width?: number; height?: number; filename?: string };
    mobile?: { url?: string; width?: number; height?: number; filename?: string };
    mobile_2x?: { url?: string; width?: number; height?: number; filename?: string };
    mobile_3x?: { url?: string; width?: number; height?: number; filename?: string };
    tablet?: { url?: string; width?: number; height?: number; filename?: string };
    tablet_2x?: { url?: string; width?: number; height?: number; filename?: string };
    desktop?: { url?: string; width?: number; height?: number; filename?: string };
    desktop_2x?: { url?: string; width?: number; height?: number; filename?: string };
    mobile_avif?: { url?: string; width?: number; height?: number; filename?: string };
    desktop_avif?: { url?: string; width?: number; height?: number; filename?: string };
    card?: { url?: string; width?: number; height?: number; filename?: string };
    card_2x?: { url?: string; width?: number; height?: number; filename?: string };
    blur?: { url?: string; filename?: string };
}

interface OptimizedImageProps extends Omit<ImageProps, 'src' | 'placeholder' | 'blurDataURL'> {
    // Media object from Payload CMS
    media?: {
        url?: string;
        alt?: string;
        width?: number;
        height?: number;
        blurDataURL?: string;
        sizes?: MediaSizes;
    };
    // Or direct URL
    src?: string;
    // Preferred size variant
    size?: 'thumbnail' | 'mobile' | 'tablet' | 'desktop' | 'card' | 'original';
    // Enable AVIF if browser supports
    preferAvif?: boolean;
    // Fallback alt text
    fallbackAlt?: string;
    // Force specific pixel ratio (auto-detects if not set)
    pixelRatio?: 1 | 2 | 3;
}

/**
 * OptimizedImage Component
 * 
 * Features:
 * - Automatic WebP/AVIF format selection
 * - Retina display support (@2x, @3x for Apple devices)
 * - Blur placeholder for lazy loading (LQIP)
 * - Responsive srcSet with density descriptors
 * - Graceful fallback handling
 */
export function OptimizedImage({
    media,
    src,
    size = 'desktop',
    preferAvif = true,
    fallbackAlt = 'Image',
    pixelRatio,
    className,
    ...props
}: OptimizedImageProps) {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    // Get the best image URL based on size and pixel ratio
    const getImageUrl = () => {
        if (src) return src;
        if (!media?.sizes) return media?.url || '';

        const sizes = media.sizes;

        // Determine effective pixel ratio (use prop or default to 2 for Retina)
        const dpr = pixelRatio || 2;

        // Try AVIF first if preferred
        if (preferAvif) {
            if (size === 'mobile' && sizes.mobile_avif?.url) return sizes.mobile_avif.url;
            if (size === 'desktop' && sizes.desktop_avif?.url) return sizes.desktop_avif.url;
        }

        // Get the appropriate Retina variant
        switch (size) {
            case 'thumbnail':
                return dpr >= 2 ? sizes.thumbnail_2x?.url : sizes.thumbnail?.url;
            case 'mobile':
                if (dpr >= 3 && sizes.mobile_3x?.url) return sizes.mobile_3x.url;
                if (dpr >= 2 && sizes.mobile_2x?.url) return sizes.mobile_2x.url;
                return sizes.mobile?.url;
            case 'tablet':
                return dpr >= 2 ? sizes.tablet_2x?.url : sizes.tablet?.url;
            case 'desktop':
                return dpr >= 2 ? sizes.desktop_2x?.url : sizes.desktop?.url;
            case 'card':
                return dpr >= 2 ? sizes.card_2x?.url : sizes.card?.url;
            default:
                return media.url;
        }
    };

    // Generate srcSet for responsive images with Retina support
    const getSrcSet = () => {
        if (!media?.sizes) return undefined;
        const sizes = media.sizes;
        const sources: string[] = [];

        switch (size) {
            case 'mobile':
                if (sizes.mobile?.url) sources.push(`${sizes.mobile.url} 1x`);
                if (sizes.mobile_2x?.url) sources.push(`${sizes.mobile_2x.url} 2x`);
                if (sizes.mobile_3x?.url) sources.push(`${sizes.mobile_3x.url} 3x`);
                break;
            case 'tablet':
                if (sizes.tablet?.url) sources.push(`${sizes.tablet.url} 1x`);
                if (sizes.tablet_2x?.url) sources.push(`${sizes.tablet_2x.url} 2x`);
                break;
            case 'desktop':
                if (sizes.desktop?.url) sources.push(`${sizes.desktop.url} 1x`);
                if (sizes.desktop_2x?.url) sources.push(`${sizes.desktop_2x.url} 2x`);
                break;
            case 'card':
                if (sizes.card?.url) sources.push(`${sizes.card.url} 1x`);
                if (sizes.card_2x?.url) sources.push(`${sizes.card_2x.url} 2x`);
                break;
            case 'thumbnail':
                if (sizes.thumbnail?.url) sources.push(`${sizes.thumbnail.url} 1x`);
                if (sizes.thumbnail_2x?.url) sources.push(`${sizes.thumbnail_2x.url} 2x`);
                break;
        }

        return sources.length > 0 ? sources.join(', ') : undefined;
    };

    // Get dimensions based on size
    const getDimensions = () => {
        if (!media) return { width: props.width, height: props.height };

        if (media.sizes && size !== 'original') {
            const sizeData = media.sizes[size];
            if (sizeData) {
                return {
                    width: sizeData.width || props.width,
                    height: sizeData.height || props.height,
                };
            }
        }

        return {
            width: media.width || props.width,
            height: media.height || props.height,
        };
    };

    const imageUrl = getImageUrl() || media?.url || '';
    const srcSet = getSrcSet();
    const { width, height } = getDimensions();
    const altText = media?.alt || fallbackAlt;
    const blurDataURL = media?.blurDataURL;

    if (!imageUrl || hasError) {
        return (
            <div
                className={cn(
                    'bg-gray-200 flex items-center justify-center text-gray-400',
                    className
                )}
                style={{ width, height }}
            >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </div>
        );
    }

    return (
        <div className={cn('relative overflow-hidden', className)}>
            {/* Blur placeholder while loading */}
            {isLoading && blurDataURL && (
                <div
                    className="absolute inset-0 scale-110 blur-lg"
                    style={{
                        backgroundImage: `url(${blurDataURL})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />
            )}

            <Image
                src={imageUrl}
                width={width as number}
                height={height as number}
                placeholder={blurDataURL ? 'blur' : 'empty'}
                blurDataURL={blurDataURL}
                // @ts-ignore - srcSet is valid but not in types
                srcSet={srcSet}
                className={cn(
                    'transition-opacity duration-300',
                    isLoading ? 'opacity-0' : 'opacity-100'
                )}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                    setIsLoading(false);
                    setHasError(true);
                }}
                {...props}
                alt={altText}
            />
        </div>
    );
}

/**
 * Generate responsive srcSet for use with native <img> or <picture> elements
 * Includes Retina density descriptors
 */
export function getResponsiveSrcSet(media?: OptimizedImageProps['media'], forDevice?: 'mobile' | 'tablet' | 'desktop') {
    if (!media?.sizes) return { webp: '', avif: '' };

    const sizes = media.sizes;
    const webpSources: string[] = [];
    const avifSources: string[] = [];

    // Mobile srcSet
    if (!forDevice || forDevice === 'mobile') {
        if (sizes.mobile?.url) webpSources.push(`${sizes.mobile.url} 428w`);
        if (sizes.mobile_2x?.url) webpSources.push(`${sizes.mobile_2x.url} 856w`);
        if (sizes.mobile_3x?.url) webpSources.push(`${sizes.mobile_3x.url} 1284w`);
        if (sizes.mobile_avif?.url) avifSources.push(`${sizes.mobile_avif.url} 856w`);
    }

    // Tablet srcSet
    if (!forDevice || forDevice === 'tablet') {
        if (sizes.tablet?.url) webpSources.push(`${sizes.tablet.url} 834w`);
        if (sizes.tablet_2x?.url) webpSources.push(`${sizes.tablet_2x.url} 1668w`);
    }

    // Desktop srcSet
    if (!forDevice || forDevice === 'desktop') {
        if (sizes.desktop?.url) webpSources.push(`${sizes.desktop.url} 1440w`);
        if (sizes.desktop_2x?.url) webpSources.push(`${sizes.desktop_2x.url} 2880w`);
        if (sizes.desktop_avif?.url) avifSources.push(`${sizes.desktop_avif.url} 2880w`);
    }

    return {
        webp: webpSources.join(', '),
        avif: avifSources.join(', '),
    };
}

/**
 * Picture element with full Retina and format support
 */
export function OptimizedPicture({
    media,
    alt,
    className,
    imgClassName,
    sizes = '100vw',
}: {
    media?: OptimizedImageProps['media'];
    alt?: string;
    className?: string;
    imgClassName?: string;
    sizes?: string;
}) {
    const srcSets = getResponsiveSrcSet(media);
    const blurDataURL = media?.blurDataURL;
    const [isLoading, setIsLoading] = useState(true);

    if (!media?.url) return null;

    return (
        <div className={cn('relative overflow-hidden', className)}>
            {isLoading && blurDataURL && (
                <div
                    className="absolute inset-0 scale-110 blur-lg"
                    style={{
                        backgroundImage: `url(${blurDataURL})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />
            )}
            <picture>
                {/* AVIF sources for modern browsers */}
                {srcSets.avif && (
                    <source
                        type="image/avif"
                        srcSet={srcSets.avif}
                        sizes={sizes}
                    />
                )}
                {/* WebP sources */}
                {srcSets.webp && (
                    <source
                        type="image/webp"
                        srcSet={srcSets.webp}
                        sizes={sizes}
                    />
                )}
                {/* Fallback */}
                <img
                    src={media.url}
                    alt={alt || media.alt || ''}
                    className={cn(
                        'transition-opacity duration-300',
                        isLoading ? 'opacity-0' : 'opacity-100',
                        imgClassName
                    )}
                    onLoad={() => setIsLoading(false)}
                    loading="lazy"
                    decoding="async"
                />
            </picture>
        </div>
    );
}
