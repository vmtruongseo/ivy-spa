'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PenSquare } from 'lucide-react';
import { ReviewSubmissionForm } from './ReviewSubmissionForm';

interface WriteReviewButtonProps {
    services: { id: string; name: string }[];
}

export function WriteReviewButton({ services }: WriteReviewButtonProps) {
    const [isFormOpen, setIsFormOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setIsFormOpen(true)}
                className="bg-ivy-primary text-white hover:bg-ivy-primary/90 gap-2 rounded-full"
            >
                <PenSquare className="w-4 h-4" />
                Viết đánh giá
            </Button>

            <ReviewSubmissionForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                services={services}
            />
        </>
    );
}
