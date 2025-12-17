import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket, Gift, Megaphone, FileText, Calendar, MessageSquare, Globe, MapPin, Tag, MessageSquareMore, CreditCard } from "lucide-react";
import CouponsList from "@/modules/marketing/components/CouponsList";
import GiftVouchersList from "@/modules/marketing/components/GiftVouchersList";
import GiftCardsList from "@/modules/marketing/components/GiftCardsList";
import PromotionsList from "@/modules/marketing/components/PromotionsList";
import { CampaignList } from "@/modules/marketing/components/CampaignList";
import { UpcomingAnniversaries } from "@/modules/crm/components/UpcomingAnniversaries";
import { ReputationDashboard } from "@/modules/marketing/components/ReputationDashboard";
import { SocialFeedGallery } from "@/modules/marketing/components/SocialFeedGallery";
import { AdTechDashboard } from "@/modules/marketing/components/AdTechDashboard";
import { GmbSyncDashboard } from "@/modules/marketing/components/GmbSyncDashboard";
import PopupsList from "@/modules/marketing/components/PopupsList";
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

  // Fetch Gift Cards
  let giftCards: any[] = [];
  if (tab === 'gift-cards') {
    try {
        // Mock data for now as collection might not exist
        giftCards = [
            { id: '1', code: 'GC-2025-001', balance: 500000, customer: { name: 'Nguyen Van A' }, expiryDate: '2025-12-31' },
            { id: '2', code: 'GC-2025-002', balance: 1000000, customer: { name: 'Tran Thi B' }, expiryDate: '2025-12-31' },
        ];
    } catch (e) {
        console.log("Gift Cards collection not found or empty");
    }
  }

  // Fetch Promotions
  let promotions: any[] = [];
  if (tab === 'promotions') {
    try {
      const { docs } = await payload.find({
        collection: 'promotions',
        limit: 100,
        sort: '-createdAt',
      });
      promotions = docs;
    } catch (e) {
      console.log("Promotions collection not found or empty");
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

  // Fetch Segments
  let segments: any[] = [];
  if (tab === 'ad-tech') {
    try {
        const { docs } = await payload.find({
          collection: 'segments' as any,
          limit: 100,
        });
        segments = docs;
    } catch (e) {
        console.log("Segments collection not found or empty");
    }
  }

  // Fetch Reputation Logs
  let reputationLogs: any[] = [];
  if (tab === 'social') {
    try {
        const { docs } = await payload.find({
          collection: 'reputation-logs' as any,
          limit: 50,
          sort: '-createdAt',
        });
        reputationLogs = docs;
    } catch (e) {
        console.log("Reputation Logs collection not found or empty");
    }
  }

  // Fetch Social Feeds
  let socialFeeds: any[] = [];
  if (tab === 'social') {
    try {
        const { docs } = await payload.find({
          collection: 'social-feeds' as any,
          limit: 20,
          sort: '-postedAt',
        });
        socialFeeds = docs;
    } catch (e) {
        console.log("Social Feeds collection not found or empty");
    }
  }

  return (
    <div className="space-y-6 p-6 h-[calc(100vh-6rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-playfair font-bold text-gray-900">Marketing & Promotions</h1>
        <p className="text-gray-500">Manage blogs, coupons, gift vouchers, and campaigns.</p>
      </div>

      <Tabs defaultValue={tab} className="space-y-6 flex-1 flex flex-col">
        <TabsList className="flex-wrap h-auto">
          <Link href="?tab=blogs">
            <TabsTrigger value="blogs" className="gap-2"><FileText size={16} /> Blogs</TabsTrigger>
          </Link>
          <Link href="?tab=promotions">
            <TabsTrigger value="promotions" className="gap-2"><Tag size={16} /> Promotions</TabsTrigger>
          </Link>
          <Link href="?tab=coupons">
            <TabsTrigger value="coupons" className="gap-2"><Ticket size={16} /> Coupons</TabsTrigger>
          </Link>
          <Link href="?tab=vouchers">
            <TabsTrigger value="vouchers" className="gap-2"><Gift size={16} /> Gift Vouchers</TabsTrigger>
          </Link>
          <Link href="?tab=gift-cards">
            <TabsTrigger value="gift-cards" className="gap-2"><CreditCard size={16} /> Gift Cards</TabsTrigger>
          </Link>
          <Link href="?tab=campaigns">
            <TabsTrigger value="campaigns" className="gap-2"><Megaphone size={16} /> Campaigns</TabsTrigger>
          </Link>
          <Link href="?tab=popups">
            <TabsTrigger value="popups" className="gap-2"><MessageSquareMore size={16} /> Popups</TabsTrigger>
          </Link>
          <Link href="?tab=anniversaries">
            <TabsTrigger value="anniversaries" className="gap-2"><Calendar size={16} /> Anniversaries</TabsTrigger>
          </Link>
          <Link href="?tab=social">
            <TabsTrigger value="social" className="gap-2"><MessageSquare size={16} /> Social & Reputation</TabsTrigger>
          </Link>
          <Link href="?tab=ad-tech">
            <TabsTrigger value="ad-tech" className="gap-2"><Globe size={16} /> Ad Tech</TabsTrigger>
          </Link>
          <Link href="?tab=gmb-sync">
            <TabsTrigger value="gmb-sync" className="gap-2"><MapPin size={16} /> GMB Sync</TabsTrigger>
          </Link>
        </TabsList>

        <TabsContent value="blogs" className="flex-1">
          <BlogList 
            data={blogsData.docs} 
            totalPages={blogsData.totalPages} 
            currentPage={page} 
          />
        </TabsContent>

        <TabsContent value="promotions">
            <PromotionsList initialData={promotions} />
        </TabsContent>

        <TabsContent value="coupons">
            <CouponsList initialData={coupons} />
        </TabsContent>

        <TabsContent value="vouchers">
            <GiftVouchersList initialData={vouchers} />
        </TabsContent>

        <TabsContent value="gift-cards">
            <GiftCardsList initialData={giftCards} />
        </TabsContent>

        <TabsContent value="campaigns">
            <CampaignList campaigns={campaigns} />
        </TabsContent>

        <TabsContent value="popups">
            <PopupsList />
        </TabsContent>

        <TabsContent value="anniversaries">
            <UpcomingAnniversaries />
        </TabsContent>

        <TabsContent value="social" className="space-y-8 overflow-y-auto">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <Card>
                    <CardContent className="pt-6">
                        <h3 className="text-lg font-semibold mb-4">Reputation Management</h3>
                        <ReputationDashboard items={reputationLogs} />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <h3 className="text-lg font-semibold mb-4">Social Feed Preview</h3>
                        <SocialFeedGallery posts={socialFeeds} />
                    </CardContent>
                </Card>
                
                {/* New Social Channels */}
                <Card>
                    <CardContent className="pt-6">
                        <h3 className="text-lg font-semibold mb-4">TikTok Channel</h3>
                        <div className="flex items-center justify-center h-48 border border-dashed rounded-lg">
                            <div className="text-center">
                                <p className="text-muted-foreground">TikTok Integration Placeholder</p>
                                <Button variant="outline" className="mt-2">Connect Account</Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <h3 className="text-lg font-semibold mb-4">Instagram Feed</h3>
                        <div className="flex items-center justify-center h-48 border border-dashed rounded-lg">
                            <div className="text-center">
                                <p className="text-muted-foreground">Instagram Integration Placeholder</p>
                                <Button variant="outline" className="mt-2">Connect Account</Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <h3 className="text-lg font-semibold mb-4">Pinterest Boards</h3>
                        <div className="flex items-center justify-center h-48 border border-dashed rounded-lg">
                            <div className="text-center">
                                <p className="text-muted-foreground">Pinterest Integration Placeholder</p>
                                <Button variant="outline" className="mt-2">Connect Account</Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </TabsContent>

        <TabsContent value="ad-tech" className="space-y-8 overflow-y-auto">
            <AdTechDashboard segments={segments} />
        </TabsContent>

        <TabsContent value="gmb-sync" className="space-y-8 overflow-y-auto">
            <GmbSyncDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
