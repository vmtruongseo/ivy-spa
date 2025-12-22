import MigrationDashboard from '@/src/modules/migration/components/MigrationDashboard';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Data Migration | IVY Spa',
    description: 'Import and export data from external systems',
};

export default function MigrationPage() {
    return (
        <div className="container py-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Data Migration</h1>
                <p className="text-muted-foreground">
                    Import customer and sales data from external systems like MangoMint
                </p>
            </div>
            <MigrationDashboard />
        </div>
    );
}
