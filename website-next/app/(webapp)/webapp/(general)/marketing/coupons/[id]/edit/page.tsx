import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import { auth } from "@/auth";
import CouponEditor from "../../../_components/CouponEditor";

export default async function EditCouponPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect('/login');

  const payload = await getPayloadClient();
  
  const coupon = await payload.findByID({
    collection: 'coupons',
    id,
  });

  const templates = await payload.find({
    collection: 'marketing-templates',
    limit: 100,
  });

  if (!coupon) {
    notFound();
  }

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Edit Coupon</h1>
        <p className="text-muted-foreground">
          Manage coupon details and discount rules.
        </p>
      </div>
      
      <CouponEditor coupon={coupon} templates={templates.docs} />
    </div>
  );
}
