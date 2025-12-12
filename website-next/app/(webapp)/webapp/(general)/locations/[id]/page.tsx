import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { checkPermission } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Phone, Mail, Clock, Users, BedDouble } from "lucide-react";
import Link from "next/link";

export default async function LocationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect('/login');

  const payload = await getPayloadClient();
  
  // Fetch Location
  let location: any;
  try {
    location = await payload.findByID({
      collection: 'locations',
      id,
      depth: 1,
    });
  } catch (error) {
    notFound();
  }

  // Fetch Related Data (Staff, Rooms)
  const [staffResult, roomsResult] = await Promise.all([
    payload.find({
      collection: 'staff',
      where: {
        'location': { equals: id }
      },
      limit: 0, // Just count
    }),
    payload.find({
      collection: 'rooms',
      where: {
        'location': { equals: id }
      },
      limit: 0, // Just count
    })
  ]);

  const staffCount = staffResult.totalDocs;
  const roomCount = roomsResult.totalDocs;

  const name = typeof location.name === 'string' ? location.name : (location.name?.vi || location.name?.en);

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/webapp/locations">
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold font-playfair text-ivy-primary">{name}</h1>
            {location.isPrimary && (
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                Primary Branch
              </Badge>
            )}
            <Badge variant={location.type === 'physical' ? 'default' : 'outline'}>
              {location.type === 'physical' ? 'Physical' : 'Virtual'}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm mt-1">ID: {location.id}</p>
        </div>
        <Button asChild>
          <Link href={`/webapp/locations/${id}/edit`}>
            Edit Location
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5 text-ivy-primary" />
                Address & Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Address</label>
                  <p className="mt-1">
                    {location.address?.street}<br />
                    {location.address?.city}, {location.address?.province}<br />
                    {location.address?.postalCode}<br />
                    {location.address?.country}
                  </p>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>{location.phone || 'N/A'}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{location.email || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {location.coordinates && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-muted-foreground">Coordinates</label>
                  <p className="text-sm font-mono mt-1">
                    Lat: {location.coordinates.lat}, Lng: {location.coordinates.lng}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-5 h-5 text-ivy-primary" />
                Operating Hours
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Placeholder for Operating Hours if added to schema later */}
              <p className="text-muted-foreground italic">Operating hours configuration not yet available.</p>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-full shadow-sm">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="font-medium">Staff Members</span>
                </div>
                <span className="text-xl font-bold">{staffCount}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-full shadow-sm">
                    <BedDouble className="w-5 h-5 text-purple-600" />
                  </div>
                  <span className="font-medium">Treatment Rooms</span>
                </div>
                <span className="text-xl font-bold">{roomCount}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Facilities</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="flex flex-wrap gap-2">
                 {/* Placeholder for facilities tags */}
                 <Badge variant="secondary">Parking</Badge>
                 <Badge variant="secondary">WiFi</Badge>
                 <Badge variant="secondary">Wheelchair Access</Badge>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
