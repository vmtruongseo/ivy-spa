'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface RoleGuardProps {
    children: React.ReactNode;
    allowedRoles: string[];
}

export default function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'loading') return;

        if (!session) {
            router.push('/auth/login');
            return;
        }

        const userRoles = (session.user as any).roles || [];
        // Admin always has access
        if (userRoles.includes('admin')) return;

        const hasPermission = allowedRoles.some(role => userRoles.includes(role));

        if (!hasPermission) {
            router.push('/'); // Redirect to home or unauthorized page
        }
    }, [session, status, router, allowedRoles]);

    if (status === 'loading') {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-[#0ABAB5]" />
            </div>
        );
    }

    if (!session) return null;

    const userRoles = (session.user as any).roles || [];
    if (userRoles.includes('admin')) return <>{children}</>;

    const hasPermission = allowedRoles.some(role => userRoles.includes(role));

    if (!hasPermission) return null;

    return <>{children}</>;
}
