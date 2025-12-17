'use client';

import React from 'react';
import { ConsentForm } from '@/payload-types';
import { ConsentDocumentLayout } from '@/modules/service-ops/components/Consent/ConsentDocumentLayout';
import { Button } from '@/components/ui/button';
import { Edit, ExternalLink } from 'lucide-react';
import Link from 'next/link';

import { useLanguage } from '@/components/features/language/LanguageContext';

interface ConsentFormPreviewProps {
  form: ConsentForm;
}

export default function ConsentFormPreview({ form }: ConsentFormPreviewProps) {
  const { language } = useLanguage();

  const getLocalizedContent = (content: any, locale: 'en' | 'vi') => {
    if (!content) return undefined;
    // If content has root, it's Lexical JSON
    if (content.root) return content;
    return content[locale] || content.en || content.vi;
  };

  const title = typeof form.title === 'string'
    ? form.title
    : (form.title as any)?.[language] || (form.title as any)?.en || (form.title as any)?.vi || 'Untitled';

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between border-b pb-4 shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-gray-900">Preview ({language.toUpperCase()})</h2>
          <div className="flex gap-2">
            <Link href={`/webapp/operations/consent-forms/${form.id}`}>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Quick Edit
              </Button>
            </Link>
            <Link href={`/admin/collections/consent-forms/${form.id}`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-2" />
                Full Edit (CMS)
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-gray-100 p-2 md:p-8 rounded-lg overflow-y-auto flex-1">
        <ConsentDocumentLayout
          title={title}
          content={getLocalizedContent(form.content, language)}
          intakeFields={form.intakeFields || []}
          answers={{}}
          version={form.version}
          isSigning={false}
          isSigned={false}
          className="shadow-lg min-h-full"
        />
      </div>
    </div>
  );
}
