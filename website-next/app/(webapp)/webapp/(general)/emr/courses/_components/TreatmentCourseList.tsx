'use client'

import React from 'react';
import { TreatmentCourse } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { ClipboardList, User, Activity } from 'lucide-react';
import { Progress } from "@/components/ui/progress";

interface TreatmentCourseListProps {
  data: TreatmentCourse[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function TreatmentCourseList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: TreatmentCourseListProps) {

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
        <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
        <p className="text-gray-500">Treatment courses will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((course) => {
          const sessions = (course as any).sessions || [];
          const completedSessions = sessions.filter((s: any) => s.status === 'completed').length || 0;
          const totalSessions = sessions.length || 0;
          const progress = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

          return (
            <Card key={course.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-ivy-primary" />
                    <span className="font-medium text-gray-900">{course.title}</span>
                  </div>
                  <Badge variant={course.status === 'active' ? 'default' : 'secondary'}>
                    {course.status}
                  </Badge>
                </div>

                <div className="space-y-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>
                      {typeof course.customer === 'object' ? (course.customer as any)?.fullName || (course.customer as any)?.email : 'Unknown Customer'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Progress</span>
                      <span>{completedSessions}/{totalSessions} Sessions</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>

                  {(course as any).diagnosis && (
                    <div className="flex items-start gap-2 text-xs text-gray-500">
                      <Activity className="w-3 h-3 mt-0.5" />
                      <span className="line-clamp-2">{(course as any).diagnosis}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {totalPages > 1 && (
        <ListPagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          showingCount={data.length}
        />
      )}
    </div>
  );
}
