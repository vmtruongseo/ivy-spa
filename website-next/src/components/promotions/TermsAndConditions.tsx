'use client';

import React from 'react';
import { Container } from '@/components/ui/container';

export const TermsAndConditions = () => {
    return (
        <div className="bg-gray-50 py-12 border-t border-gray-200">
            <Container>
                <div className="max-w-4xl mx-auto text-sm text-gray-500">
                    <h3 className="font-bold text-gray-900 mb-2 uppercase text-xs tracking-wider">Terms & Conditions</h3>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Promotions cannot be combined with other offers.</li>
                        <li>Vouchers are valid for one-time use only.</li>
                        <li>IVY Beauty & Spa reserves the right to change terms without prior notice.</li>
                    </ul>
                </div>
            </Container>
        </div>
    );
};
