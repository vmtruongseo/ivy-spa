'use client'

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
    User, Shield, Settings, ArrowLeft, Loader2,
    Mail, Phone, MapPin, Calendar, Briefcase,
    Eye, EyeOff, Check, X, Info
} from "lucide-react";
import { toast } from "sonner";
import Link from 'next/link';
import { updateUserRoles } from "@/actions/rbac";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

// Permission modules from the matrix
const PERMISSION_MODULES = {
    crm: {
        label: 'CRM & Customers',
        resources: ['customers', 'beauty-journeys', 'membership-cards', 'signed-consents'],
        description: 'Customer management and medical records'
    },
    booking: {
        label: 'Booking & Scheduling',
        resources: ['bookings', 'calendar'],
        description: 'Appointment and calendar management'
    },
    sales: {
        label: 'Sales & POS',
        resources: ['orders', 'invoices', 'payments', 'coupons', 'gift-cards'],
        description: 'Point of sale and transactions'
    },
    inventory: {
        label: 'Inventory',
        resources: ['products', 'stock-levels', 'stock-movements', 'suppliers', 'purchase-orders'],
        description: 'Stock and supply chain management'
    },
    hr: {
        label: 'HR & Staff',
        resources: ['staff', 'rosters', 'attendance', 'payrolls', 'leave-requests'],
        description: 'Human resources and scheduling'
    },
    catalog: {
        label: 'Catalog',
        resources: ['services', 'categories'],
        description: 'Services and products catalog'
    },
    content: {
        label: 'Content',
        resources: ['blogs', 'pages', 'media', 'galleries', 'faqs', 'videos'],
        description: 'Website content management'
    },
    finance: {
        label: 'Finance',
        resources: ['expenses', 'revenue', 'reports'],
        description: 'Financial reporting and expenses'
    },
    system: {
        label: 'System',
        resources: ['users', 'roles', 'settings', 'locations'],
        description: 'System administration'
    },
};

interface Role {
    id: string;
    name: string;
    slug: string;
    permissions?: any;
    description?: string;
}

interface UserProfileClientProps {
    user: any;
    availableRoles: Role[];
    currentTab: string;
}

export default function UserProfileClient({
    user,
    availableRoles,
    currentTab,
}: UserProfileClientProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState(currentTab);
    const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(
        user.roles?.map((r: any) => typeof r === 'string' ? r : r.id) || []
    );
    const [saving, setSaving] = useState(false);
    const [advancedMode, setAdvancedMode] = useState(false);

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        router.push(`/webapp/users/${user.id}?tab=${value}`, { scroll: false });
    };

    const handleRoleToggle = (roleId: string, checked: boolean) => {
        if (checked) {
            setSelectedRoleIds([...selectedRoleIds, roleId]);
        } else {
            setSelectedRoleIds(selectedRoleIds.filter(id => id !== roleId));
        }
    };

    const handleSaveRoles = async () => {
        setSaving(true);
        try {
            const result = await updateUserRoles(user.id, selectedRoleIds);
            if (result.success) {
                toast.success("Roles updated successfully");
                router.refresh();
            } else {
                toast.error("Failed to update roles");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setSaving(false);
        }
    };

    // Get aggregated permissions from selected roles
    const getAggregatedPermissions = () => {
        const permissions: Record<string, Set<string>> = {};

        selectedRoleIds.forEach(roleId => {
            const role = availableRoles.find(r => r.id === roleId);
            if (role?.permissions && typeof role.permissions === 'object') {
                Object.entries(role.permissions).forEach(([resource, actions]) => {
                    if (!permissions[resource]) {
                        permissions[resource] = new Set();
                    }
                    if (Array.isArray(actions)) {
                        actions.forEach(action => permissions[resource].add(action));
                    }
                });
            }
        });

        return permissions;
    };

    const aggregatedPermissions = getAggregatedPermissions();

    const getInitials = (name: string) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
    };

    const formatDate = (date: string) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('vi-VN');
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/webapp/users">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Users
                    </Link>
                </Button>
            </div>

            {/* User Header Card */}
            <Card>
                <CardContent className="p-6">
                    <div className="flex items-center gap-6">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={user.avatar?.url || user.image?.url} alt={user.name} />
                            <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                                {getInitials(user.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold">{user.name}</h1>
                            <p className="text-muted-foreground">{user.email}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {user.roles?.map((role: any) => (
                                    <Badge key={typeof role === 'string' ? role : role.id} variant="secondary">
                                        {typeof role === 'string' ? role : role.name}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                            <p>Member since: {formatDate(user.createdAt)}</p>
                            {user.jobTitle && <p className="font-medium text-foreground">{user.jobTitle}</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                    <TabsTrigger value="profile" className="gap-2">
                        <User className="h-4 w-4" />
                        Profile
                    </TabsTrigger>
                    <TabsTrigger value="roles" className="gap-2">
                        <Shield className="h-4 w-4" />
                        Roles
                    </TabsTrigger>
                    <TabsTrigger value="settings" className="gap-2">
                        <Settings className="h-4 w-4" />
                        Settings
                    </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Contact Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                    <span>{user.email}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                    <span>{user.phone || '-'}</span>
                                </div>
                                {user.location && (
                                    <div className="flex items-center gap-3">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span>{typeof user.location === 'string' ? user.location : user.location.name}</span>
                                    </div>
                                )}
                                {user.dob && (
                                    <div className="flex items-center gap-3">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span>{formatDate(user.dob)}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Work Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                                    <span>{user.jobTitle || '-'}</span>
                                </div>
                                {user.staffGrade && (
                                    <div className="flex items-center gap-3">
                                        <Badge variant="outline">{user.staffGrade}</Badge>
                                    </div>
                                )}
                                {user.staffConfig?.staffStatus && (
                                    <div className="flex items-center gap-3">
                                        <Badge
                                            variant={user.staffConfig.staffStatus === 'available' ? 'default' : 'secondary'}
                                        >
                                            {user.staffConfig.staffStatus}
                                        </Badge>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Roles Tab */}
                <TabsContent value="roles">
                    <div className="space-y-6">
                        {/* Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">Permission Roles</h3>
                                <p className="text-sm text-muted-foreground">
                                    Assign roles to control what this user can access
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Label htmlFor="advanced-mode" className="text-sm">Advanced View</Label>
                                <Switch
                                    id="advanced-mode"
                                    checked={advancedMode}
                                    onCheckedChange={setAdvancedMode}
                                />
                            </div>
                        </div>

                        {!advancedMode ? (
                            /* Basic Mode - Simple role checkboxes */
                            <Card>
                                <CardHeader>
                                    <CardTitle>Assigned Roles</CardTitle>
                                    <CardDescription>
                                        Select one or more roles for this user
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {availableRoles.map(role => (
                                            <div
                                                key={role.id}
                                                className={`flex items-start space-x-3 p-4 rounded-lg border transition-colors ${selectedRoleIds.includes(role.id)
                                                        ? 'border-primary bg-primary/5'
                                                        : 'border-border hover:border-muted-foreground/50'
                                                    }`}
                                            >
                                                <Checkbox
                                                    id={`role-${role.id}`}
                                                    checked={selectedRoleIds.includes(role.id)}
                                                    onCheckedChange={(checked) => handleRoleToggle(role.id, checked as boolean)}
                                                />
                                                <div className="flex-1">
                                                    <Label
                                                        htmlFor={`role-${role.id}`}
                                                        className="font-medium cursor-pointer"
                                                    >
                                                        {role.name}
                                                    </Label>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {role.description || role.slug}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            /* Advanced Mode - Permission matrix */
                            <div className="space-y-6">
                                {/* Role Selection */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Select Roles</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {availableRoles.map(role => (
                                                <Badge
                                                    key={role.id}
                                                    variant={selectedRoleIds.includes(role.id) ? "default" : "outline"}
                                                    className="cursor-pointer transition-colors"
                                                    onClick={() => handleRoleToggle(role.id, !selectedRoleIds.includes(role.id))}
                                                >
                                                    {selectedRoleIds.includes(role.id) && <Check className="h-3 w-3 mr-1" />}
                                                    {role.name}
                                                </Badge>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Permission Matrix */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Permission Matrix</CardTitle>
                                        <CardDescription>
                                            Aggregated permissions from selected roles
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {Object.entries(PERMISSION_MODULES).map(([moduleKey, module]) => (
                                                <div key={moduleKey}>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h4 className="font-semibold">{module.label}</h4>
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger>
                                                                    <Info className="h-3 w-3 text-muted-foreground" />
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>{module.description}</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </div>
                                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                                                        {module.resources.map(resource => {
                                                            const perms = aggregatedPermissions[resource];
                                                            const hasRead = perms?.has('read');
                                                            const hasWrite = perms?.has('create') || perms?.has('update');
                                                            const hasDelete = perms?.has('delete');

                                                            return (
                                                                <div
                                                                    key={resource}
                                                                    className="flex items-center justify-between p-2 rounded border bg-muted/30"
                                                                >
                                                                    <span className="text-xs font-medium truncate">
                                                                        {resource.replace(/-/g, ' ')}
                                                                    </span>
                                                                    <div className="flex gap-1">
                                                                        <Badge
                                                                            variant={hasRead ? "default" : "secondary"}
                                                                            className="h-5 w-5 p-0 justify-center"
                                                                        >
                                                                            {hasRead ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                                                        </Badge>
                                                                        <Badge
                                                                            variant={hasWrite ? "default" : "secondary"}
                                                                            className="h-5 w-5 p-0 justify-center"
                                                                        >
                                                                            {hasWrite ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                                                        </Badge>
                                                                        <Badge
                                                                            variant={hasDelete ? "destructive" : "secondary"}
                                                                            className="h-5 w-5 p-0 justify-center"
                                                                        >
                                                                            {hasDelete ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                                                                        </Badge>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                    <Separator className="my-4" />
                                                </div>
                                            ))}
                                        </div>

                                        {/* Legend */}
                                        <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <Eye className="h-3 w-3" /> Read
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Check className="h-3 w-3" /> Write
                                            </div>
                                            <div className="flex items-center gap-1 text-destructive">
                                                <Check className="h-3 w-3" /> Delete
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Save Button */}
                        <div className="flex justify-end">
                            <Button onClick={handleSaveRoles} disabled={saving}>
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Role Changes
                            </Button>
                        </div>
                    </div>
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings">
                    <Card>
                        <CardHeader>
                            <CardTitle>User Preferences</CardTitle>
                            <CardDescription>
                                Manage user preferences and settings
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <Label className="text-muted-foreground">Date Format</Label>
                                    <p className="font-medium">
                                        {user.preferences?.dateFormat === 'human' ? 'Human Friendly' : 'Standard'}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">Language</Label>
                                    <p className="font-medium">
                                        {user.preferences?.language === 'vi' ? 'Vietnamese' : 'English'}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-muted-foreground">Communication Channel</Label>
                                    <p className="font-medium">
                                        {user.preferences?.communicationChannel || 'Not set'}
                                    </p>
                                </div>
                            </div>
                            <Separator />
                            <div className="flex justify-end">
                                <Button variant="outline" asChild>
                                    <Link href={`/admin/collections/users/${user.id}`} target="_blank">
                                        Edit in Admin Panel
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
