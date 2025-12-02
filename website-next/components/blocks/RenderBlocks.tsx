'use client';

import React from 'react';
import { HeroBlock } from './HeroBlock';
import { ContentBlock } from './ContentBlock';
import { GalleryBlock } from './GalleryBlock';
import { CTABlock } from './CTABlock';
import { ServiceGridBlock } from './ServiceGridBlock';

const blockComponents = {
  hero: HeroBlock,
  content: ContentBlock,
  gallery: GalleryBlock,
  cta: CTABlock,
  serviceGrid: ServiceGridBlock,
};

export const RenderBlocks = ({ blocks }: { blocks: any[] }) => {
  if (!blocks || !Array.isArray(blocks)) return null;

  return (
    <>
      {blocks.map((block, index) => {
        const BlockComponent = blockComponents[block.blockType as keyof typeof blockComponents];
        if (BlockComponent) {
          return <BlockComponent key={index} block={block} />;
        }
        return null;
      })}
    </>
  );
};
