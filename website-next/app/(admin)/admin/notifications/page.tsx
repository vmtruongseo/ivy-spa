import { getPayloadClient } from "@/lib/payload";
import { CreateNotificationDialog } from "@/modules/core/components/CreateNotificationDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: 'Notification Center | IVY Spa',
};

export default async function NotificationsPage() {
  const payload = await getPayloadClient();

  // Fetch users for the selection list
  // Limit to 100 for now, or implement search later
  const users = await payload.find({
    collection: 'users',
    limit: 100,
    sort: 'email',
  });

  const userOptions = users.docs.map(u => ({
    id: u.id,
    email: u.email,
    name: u.name || undefined,
  }));

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Notification Center</h2>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Send Manual Notification</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="p-6">
                <p className="mb-4 text-sm text-muted-foreground">
                    Use this tool to send manual notifications to users' inboxes. 
                    You can target all users, specific roles, or individual users.
                </p>
                <CreateNotificationDialog users={userOptions} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
