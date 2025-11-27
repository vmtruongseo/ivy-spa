"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Users, Shield, UserCog, UserCheck, BadgeCheck } from "lucide-react";
import { signIn } from "next-auth/react";
import { toast } from "sonner";

const DEMO_USERS = [
  { role: "Super Manager", email: "super-manager@ivyspa.com", icon: Shield, color: "text-red-600" },
  { role: "Branch Manager", email: "manager@ivyspa.com", icon: BadgeCheck, color: "text-blue-600" },
  { role: "Receptionist", email: "reception@ivyspa.com", icon: UserCheck, color: "text-green-600" },
  { role: "Doctor", email: "doctor@ivyspa.com", icon: UserCog, color: "text-purple-600" },
  { role: "Nurse", email: "nurse@ivyspa.com", icon: Users, color: "text-pink-600" },
  { role: "Therapist", email: "therapist@ivyspa.com", icon: Users, color: "text-orange-600" },
  { role: "Legacy Admin", email: "admin@ivyspa.com", icon: Shield, color: "text-gray-500" },
];

export function RoleSwitcher() {
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Only show in development and after mount to prevent hydration mismatch
  if (process.env.NODE_ENV !== "development" || !isMounted) {
    return null;
  }

  const handleSwitchRole = async (email: string) => {
    try {
      setIsLoading(true);
      toast.loading("Switching role...");
      
      // Sign in using credentials provider
      // Assuming the seed script sets password to 'password123'
      const result = await signIn("credentials", {
        email,
        password: "password123",
        redirect: false,
      });

      if (result?.error) {
        toast.error("Failed to switch role");
      } else {
        window.location.href = "/webapp/dashboard";
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full justify-start gap-2 bg-yellow-50 border-yellow-200 hover:bg-yellow-100 text-yellow-800">
          <UserCog className="w-4 h-4" />
          <span>Dev: Switch Role</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Select Demo Role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {DEMO_USERS.map((user) => (
          <DropdownMenuItem
            key={user.role}
            onClick={() => handleSwitchRole(user.email)}
            disabled={isLoading}
            className="gap-2 cursor-pointer"
          >
            <user.icon className={`w-4 h-4 ${user.color}`} />
            <div className="flex flex-col">
              <span className="font-medium">{user.role}</span>
              <span className="text-xs text-gray-500">{user.email}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
