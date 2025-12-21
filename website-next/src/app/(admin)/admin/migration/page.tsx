import React from 'react';
import MigrationDashboard from '@/modules/migration/components/MigrationDashboard';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Data Migration | Ivy Spa',
};

export default function MigrationPage() {
    return <MigrationDashboard />;
}
