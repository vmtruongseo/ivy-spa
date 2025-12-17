import { getAnnouncements } from "@/modules/core/actions/getAnnouncements";
import { BulletinBoardView } from "@/modules/core/components/BulletinBoardView";
import { StaffPortal } from "@/modules/service-ops/components/StaffPortal";
import { Separator } from "@/components/ui/separator";

export const metadata = {
  title: 'Staff Portal | IVY Spa',
};

export default async function PortalPage() {
  const announcements = await getAnnouncements(5);

  return (
    <div className="space-y-8 p-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Staff Portal</h2>
        <p className="text-muted-foreground">Your daily operations center.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        {/* Left Column: Bulletin Board (Takes 1/3 width on large screens) */}
        <div className="lg:col-span-1">
          <BulletinBoardView announcements={announcements as any} />
        </div>

        {/* Right Column: HR Tools (Takes 2/3 width on large screens) */}
        <div className="lg:col-span-2">
          <StaffPortal />
        </div>
      </div>
    </div>
  );
}
