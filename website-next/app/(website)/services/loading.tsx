import { Skeleton } from "@/components/ui/skeleton";
import { ServiceGridSkeleton } from "@/components/services/ServiceGrid";

export default function Loading() {
  return (
    <main className="min-h-screen bg-spa-body">
      {/* Hero Skeleton */}
      <div className="w-full h-[400px] bg-gray-100 animate-pulse" />
      
      <div className="container mx-auto px-4 py-12">
        {/* Tabs Skeleton */}
        <div className="flex justify-center gap-4 mb-12">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-32 rounded-full" />
          ))}
        </div>

        {/* Grid Skeleton */}
        <ServiceGridSkeleton />
      </div>
    </main>
  );
}
