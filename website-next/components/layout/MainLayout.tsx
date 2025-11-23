'use client';

import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '/home';

  return (
    <main 
      className={cn(
        "min-h-screen",
        isHome ? "pt-0" : "pt-[100px]"
      )}
    >
      {children}
    </main>
  );
}
