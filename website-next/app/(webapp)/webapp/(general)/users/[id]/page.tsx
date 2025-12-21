import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import UserProfileClient from './_components/UserProfileClient';
import { notFound } from 'next/navigation';

export const metadata: Metadata = {
    title: 'User Profile | IVY Webapp',
    description: 'View and manage user profile and permissions',
};

export default async function UserProfilePage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ tab?: string }>;
}) {
    const { id } = await params;
    const { tab = 'profile' } = await searchParams;

    const payload = await getPayloadClient();

    // Fetch user
    const user = await payload.findByID({
        collection: 'users',
        id,
        depth: 2,
    });

    if (!user) {
        notFound();
    }

    // Fetch all available roles for the role editor
    const { docs: availableRoles } = await payload.find({
        collection: 'roles',
        limit: 50,
        sort: 'name',
    });

    return (
        <div className="p-6 space-y-6">
            <UserProfileClient
                user={user}
                availableRoles={availableRoles as any}
                currentTab={tab}
            />
        </div>
    );
}
