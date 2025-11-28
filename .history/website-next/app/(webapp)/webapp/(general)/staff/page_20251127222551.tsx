import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Star, Calendar, TrendingUp, MoreHorizontal, Plus } from "lucide-react";
import Link from "next/link";
import SearchInput from "@/components/admin/SearchInput";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { auth } from "@/auth";

export const metadata = {
  title: 'Staff Management | IVY Admin',
};

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    role?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const roleFilter = resolvedParams?.role || '';
  const payload = await getPayloadClient();
  const session = await auth();
  const user = session?.user;

  // 1. Get Role IDs from Slugs
  const roleSlugs = ['staff', 'doctor', 'nurse', 'receptionist', 'branch-manager', 'therapist'];
  const { docs: roles } = await payload.find({
    collection: 'roles',
    where: {
      slug: { in: roleSlugs }
    }
  });

  const roleMap = new Map(roles.map((r: any) => [r.slug, r.id]));
  const targetRoleIds = Array.from(roleMap.values());

  // Fetch ALL users and filter in memory
  const { docs: allUsers } = await payload.find({
    collection: 'users',
    limit: 1000,
    sort: 'name',
    depth: 1,
  });

  let staffMembers = allUsers.filter((u: any) => {
    if (!u.roles || !Array.isArray(u.roles)) return false;
    // Check if user has ANY of the target roles
    const hasRole = u.roles.some((r: any) => {
        const rId = typeof r === 'string' ? r : r.id;
        return targetRoleIds.includes(rId);
    });
    
    if (!hasRole) return false;

    // Apply other filters
    if (query) {
        if (!u.name?.toLowerCase().includes(query.toLowerCase())) return false;
    }

    if (roleFilter) {
        const filterRoleId = roleMap.get(roleFilter);
        if (filterRoleId) {
             const hasSpecificRole = u.roles.some((r: any) => {
                const rId = typeof r === 'string' ? r : r.id;
                return rId === filterRoleId;
            });
            if (!hasSpecificRole) return false;
        }
    }

    // Branch Manager Restriction
    if (user?.roles?.includes('branch-manager') && !user?.roles?.includes('admin')) {
        if (user.location) {
            // Assuming location is populated or ID
            const uLoc = typeof u.location === 'string' ? u.location : u.location?.id;
            const myLoc = typeof user.location === 'string' ? user.location : user.location?.id;
            if (uLoc !== myLoc) return false;
        }
    }

    return true;
  });

  console.log('Staff Page Debug:', { 
    roleSlugs, 
    foundRoles: roles.length, 
    totalUsers: allUsers.length,
    filteredStaff: staffMembers.length
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800">Staff Management</h2>
          <p className="text-gray-500">Manage team members, schedules, and performance</p>
        </div>
        <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
          <Plus size={18} />
          Add Staff
        </Button>
      </div>

      <div className="flex gap-4 items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <SearchInput placeholder="Search staff by name..." />
        <div className="flex gap-2">
            <Link href="/webapp/staff">
                <Badge variant={!roleFilter ? "default" : "outline"} className="cursor-pointer">All</Badge>
            </Link>
            <Link href="/webapp/staff?role=doctor">
                <Badge variant={roleFilter === 'doctor' ? "default" : "outline"} className="cursor-pointer">Doctors</Badge>
            </Link>
            <Link href="/webapp/staff?role=staff">
                <Badge variant={roleFilter === 'staff' ? "default" : "outline"} className="cursor-pointer">Therapists</Badge>
            </Link>
            <Link href="/webapp/staff?role=receptionist">
                <Badge variant={roleFilter === 'receptionist' ? "default" : "outline"} className="cursor-pointer">Reception</Badge>
            </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staffMembers.map((staff: any) => (
          <Link href={`/webapp/staff/${staff.id}`} key={staff.id}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-none shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                      <AvatarImage src={staff.image?.url} />
                      <AvatarFallback>{staff.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-gray-900">{staff.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">
                        {staff.roles?.map((r: any) => (typeof r === 'string' ? r : r.name))
                          .filter((n: string) => n !== 'Customer')
                          .join(', ') || 'Staff'}
                      </p>
                    </div>
                  </div>
                  <Badge variant={staff.staffGrade === 'master' ? 'default' : 'secondary'} className="capitalize">
                    {staff.staffGrade || 'Junior'}
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2">
                        <Users size={14} /> Branch
                    </span>
                    <span className="font-medium text-gray-900">{staff.location?.name || 'Unassigned'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2">
                        <Star size={14} /> Rating
                    </span>
                    <span className="font-medium text-gray-900">4.8/5.0</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-2">
                        <TrendingUp size={14} /> Commission
                    </span>
                    <span className="font-medium text-gray-900">{staff.commissionRate || 0}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
