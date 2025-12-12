import React from 'react';
import { RichText } from '@payloadcms/richtext-lexical/react';

type ContentBlockProps = {
  content: any;
};

export const ContentBlock: React.FC<ContentBlockProps> = ({ content }) => {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container max-w-4xl mx-auto prose prose-lg prose-ivy">
        {content && <RichText data={content} />}
      </div>
    </section>
  );
};
