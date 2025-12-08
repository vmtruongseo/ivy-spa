import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Ticket, Gift, Megaphone, FileText } from "lucide-react";
import CouponsList from "@/modules/marketing/components/CouponsList";
import GiftVouchersList from "@/modules/marketing/components/GiftVouchersList";
import { CampaignList } from "@/modules/marketing/components/CampaignList";
import BlogList from './_components/BlogList';
import Link from 'next/link';
import { Post, Campaign } from '@/payload-types';

export const metadata = {
  title: 'Marketing | IVY Webapp',
};

export default async function MarketingPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    page?: string;
    query?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const tab = resolvedParams?.tab || 'blogs';
  const page = Number(resolvedParams?.page) || 1;
  const query = resolvedParams?.query || '';
  const limit = 12;

  const payload = await getPayloadClient();

  // Fetch Blogs (Only if tab is blogs or undefined)
  let blogsData: { docs: Post[], totalPages: number } = { docs: [], totalPages: 0 };
  if (tab === 'blogs') {
    const where: any = {};
    if (query) {
      where['or'] = [
        { 'title.vi': { like: query } },
        { 'title.en': { like: query } },
      ];
    }
    const result = await payload.find({
      collection: 'posts',
      where,
      page,
      limit,
      sort: '-publishedDate',
      depth: 1,
    });
    blogsData = { docs: result.docs, totalPages: result.totalPages };
  }

  // Fetch Coupons (Legacy fetch, optimize later)
  let coupons: any[] = [];
  if (tab === 'coupons') {
    try {
      const { docs } = await payload.find({
          collection: 'coupons',
          limit: 100,
      });
      coupons = docs;
    } catch (e) {
        console.log("Coupons collection not found or empty");
    }
  }

  // Fetch Vouchers (Legacy fetch, optimize later)
  let vouchers: any[] = [];
  if (tab === 'vouchers') {
    try {
        const { docs } = await payload.find({
          collection: 'vouchers',
          limit: 100,
        });
        vouchers = docs;
    } catch (e) {
        console.log("Vouchers collection not found or empty");
    }
  }

  // Fetch Campaigns
  let campaigns: Campaign[] = [];
  if (tab === 'campaigns') {
    try {
        const { docs } = await payload.find({
          collection: 'campaigns',
          limit: 100,
          sort: '-createdAt',
        });
        campaigns = docs;
    } catch (e) {
        console.log("Campaigns collection not found or empty");
    }
  }

  return (
    <div className="space-y-6 p-6 h-[calc(100vh-6rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Marketing & Promotions</h1>
        <p className="text-gray-500">Manage blogs, coupons, gift vouchers, and campaigns.</p>
      </div>

      <Tabs defaultValue={tab} className="space-y-6 flex-1 flex flex-col">
        <TabsList>
          <Link href="?tab=blogs">
            <TabsTrigger value="blogs" className="gap-2"><FileText size={16} /> Blogs</TabsTrigger>
          </Link>
          <Link href="?tab=coupons">
            <TabsTrigger value="coupons" className="gap-2"><Ticket size={16} /> Coupons</TabsTrigger>
          </Link>
          <Link href="?tab=vouchers">
            <TabsTrigger value="vouchers" className="gap-2"><Gift size={16} /> Gift Vouchers</TabsTrigger>
          </Link>
          <Link href="?tab=campaigns">
            <TabsTrigger value="campaigns" className="gap-2"><Megaphone size={16} /> Campaigns</TabsTrigger>
          </Link>
        </TabsList>

        <TabsContent value="blogs" className="flex-1">
          <BlogList 
            data={blogsData.docs} 
            totalPages={blogsData.totalPages} 
            currentPage={page} 
          />
        </TabsContent>

        <TabsContent value="coupons">
            <CouponsList initialData={coupons} />
        </TabsContent>

        <TabsContent value="vouchers">
            <GiftVouchersList initialData={vouchers} />
        </TabsContent>

        <TabsContent value="campaigns">
            <CampaignList campaigns={campaigns} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
