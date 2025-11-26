"use client";

import { 
  MoreHorizontal, 
  Eye, 
  Edit, 
  XCircle, 
  PlusCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";

interface CourseActionsProps {
  courseId: string;
  status: string;
}

export function CourseActions({ courseId, status }: CourseActionsProps) {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 bg-white">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => router.push(`/dashboard/courses/${courseId}`)}>
          <Eye className="mr-2 h-4 w-4" />
          View Details
        </DropdownMenuItem>
        
        {status === 'active' && (
          <>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/courses/${courseId}/add-session`)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Session
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/courses/${courseId}/edit`)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Plan
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push(`/dashboard/courses/${courseId}/cancel`)} className="text-red-600">
              <XCircle className="mr-2 h-4 w-4" />
              Cancel Plan
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
