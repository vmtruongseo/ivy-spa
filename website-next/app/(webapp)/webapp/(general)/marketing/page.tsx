import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Ticket, Gift, Megaphone } from "lucide-react";
import CouponsList from "@/modules/marketing/components/CouponsList";
import GiftVouchersList from "@/modules/marketing/components/GiftVouchersList";

export const metadata = {
  title: 'Marketing | IVY Webapp',
};

export default async function MarketingPage() {
  const payload = await getPayloadClient();

  // Fetch Coupons
  let coupons: any[] = [];
  try {
    const { docs } = await payload.find({
        collection: 'coupons',
        limit: 100,
    });
    coupons = docs;
  } catch (e) {
      console.log("Coupons collection not found or empty");
  }

  // Fetch Vouchers
  let vouchers: any[] = [];
  try {
      const { docs } = await payload.find({
        collection: 'vouchers',
        limit: 100,
      });
      vouchers = docs;
  } catch (e) {
      console.log("Vouchers collection not found or empty");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Marketing & Promotions</h1>
        <p className="text-gray-500">Manage coupons, gift vouchers, and marketing campaigns.</p>
      </div>

      <Tabs defaultValue="coupons" className="space-y-6">
        <TabsList>
          <TabsTrigger value="coupons" className="gap-2"><Ticket size={16} /> Coupons</TabsTrigger>
          <TabsTrigger value="vouchers" className="gap-2"><Gift size={16} /> Gift Vouchers</TabsTrigger>
          <TabsTrigger value="campaigns" className="gap-2"><Megaphone size={16} /> Campaigns</TabsTrigger>
        </TabsList>

        <TabsContent value="coupons">
            <CouponsList initialData={coupons} />
        </TabsContent>

        <TabsContent value="vouchers">
            <GiftVouchersList initialData={vouchers} />
        </TabsContent>

        <TabsContent value="campaigns">
            <Card>
                <CardContent className="p-6 text-center text-gray-500">
                    Campaign management coming soon.
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
