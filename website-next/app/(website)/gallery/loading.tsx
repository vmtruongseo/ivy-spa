import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/ui/container";

export default function GalleryLoading() {
  return (
    <section className="py-20 bg-white dark:bg-ivy-surface">
      <div className="container mx-auto px-6 max-w-[1200px]">
        {/* Header Skeleton */}
        <div className="text-center mb-12 flex flex-col items-center">
          <Skeleton className="h-8 w-48 rounded-full mb-4" />
          <Skeleton className="h-12 w-3/4 md:w-1/2 mb-4" />
          <Skeleton className="h-6 w-full md:w-2/3" />
        </div>

        {/* Tabs Skeleton */}
        <div className="flex justify-center gap-4 mb-12">
          <Skeleton className="h-12 w-40 rounded-full" />
          <Skeleton className="h-12 w-40 rounded-full" />
          <Skeleton className="h-12 w-40 rounded-full" />
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-gray-800">
              <Skeleton className="h-[250px] w-full" />
              <div className="p-6">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
