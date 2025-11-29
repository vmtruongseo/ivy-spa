import React from 'react';
import { auth } from "@/auth";
import { getPayloadClient } from "@/lib/payload";
import { redirect } from "next/navigation";
import CommissionList from "@/modules/service-ops/components/CommissionList";
import TipPayoutManager from "@/modules/sales/components/Dashboard/TipPayoutManager";
import { Leaderboard } from "@/modules/service-ops/components/Leaderboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default async function MyEarningsPage() {
  const session = await auth();
  
  if (!session?.user?.email) {
    redirect('/login');
  }

  const payload = await getPayloadClient();
  
  // Find the staff record linked to this user's email
  const { docs: staffMembers } = await payload.find({
    collection: 'staff',
    where: {
      email: {
        equals: session.user.email,
      },
    },
    limit: 1,
  });

  const staffMember = staffMembers[0];

  if (!staffMember) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            Your user account is not linked to a staff profile. Please contact your manager.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Earnings</h1>
          <p className="text-muted-foreground">
            View your commissions and tips history
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Tabs defaultValue="commissions" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
              <TabsTrigger value="commissions">Commissions</TabsTrigger>
              <TabsTrigger value="tips">Tips</TabsTrigger>
            </TabsList>
            
            <TabsContent value="commissions" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Commissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <CommissionList staffId={staffMember.id} readOnly={true} />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="tips" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Tips</CardTitle>
                </CardHeader>
                <CardContent>
                  <TipPayoutManager staffId={staffMember.id} readOnly={true} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="lg:col-span-1">
            <Leaderboard />
        </div>
      </div>
    </div>
  );
}
