import { ProductsListSkeleton } from "@/components/ecommerce/ProductsList";

export default function Loading() {
  return (
    <main className="min-h-screen bg-spa-body">
      {/* Hero Skeleton */}
      <div className="w-full h-[300px] bg-gray-100 animate-pulse" />
      
      <ProductsListSkeleton />
    </main>
  );
}
