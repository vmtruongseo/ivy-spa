import { Metadata } from "next"
import { TrackOrderForm } from "@/components/features/orders/TrackOrderForm"
import { getPayloadClient } from '@/lib/payload';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: "Track Order - IVY Beauty & Spa",
  description: "Track the status of your order or booking.",
}

export default async function TrackOrderPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Track Order Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'track-order',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching track-order page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-ivy-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-playfair font-bold text-gray-900">
            Tra Cứu Đơn Hàng
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Nhập mã đơn hàng để kiểm tra trạng thái
          </p>
        </div>
        <TrackOrderForm />
      </div>
    </div>
  )
}
