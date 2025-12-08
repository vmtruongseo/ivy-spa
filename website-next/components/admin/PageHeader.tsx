import React from 'react';
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { Plus, ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  backHref?: string;
  action?: {
    label: string;
    href: string;
  };
}

export default function PageHeader({ title, description, backHref, action }: PageHeaderProps) {
  return (
    <div className="flex justify-between items-start">
      <div className="flex flex-col gap-1">
        {backHref && (
          <Link href={backHref} className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 mb-1">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
        {description && (
          <p className="text-sm text-gray-500">{description}</p>
        )}
      </div>
      {action && (
        <Button asChild>
          <Link href={action.href}>
            <Plus className="w-4 h-4 mr-2" />
            {action.label}
          </Link>
        </Button>
      )}
    </div>
  );
}
