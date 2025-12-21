'use client'

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const formSchema = z.object({
    platform: z.enum(['zalo', 'facebook', 'whatsapp', 'sms', 'telegram', 'email', 'other'], {
        required_error: "Please select a platform.",
    }),
    providerId: z.string().min(2, {
        message: "Provider ID must be at least 2 characters.",
    }),
    credentials: z.string().refine((val) => {
        try {
            if (!val) return true; // allow empty
            JSON.parse(val);
            return true;
        } catch {
            return false;
        }
    }, {
        message: "Must be valid JSON.",
    }),
    settings: z.string().refine((val) => {
        try {
            if (!val) return true; // allow empty
            JSON.parse(val);
            return true;
        } catch {
            return false;
        }
    }, {
        message: "Must be valid JSON.",
    }),
    isActive: z.boolean().default(true),
});

type FormData = {
    platform: 'zalo' | 'facebook' | 'whatsapp' | 'sms' | 'telegram' | 'email' | 'other';
    providerId: string;
    credentials: string;
    settings: string;
    isActive: boolean;
};

export default function CreateChannelForm() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<FormData>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            platform: 'zalo',
            providerId: '',
            credentials: '{}',
            settings: '{}',
            isActive: true,
        },
    });

    async function onSubmit(values: FormData) {
        setIsSubmitting(true);
        try {
            // Parse JSON strings back to objects
            const payload = {
                ...values,
                credentials: values.credentials ? JSON.parse(values.credentials) : {},
                settings: values.settings ? JSON.parse(values.settings) : {},
            };

            const response = await fetch('/api/channel-configs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.errors?.[0]?.message || 'Failed to create channel');
            }

            toast.success('Channel created successfully');
            router.push('/webapp/support/channels');
            router.refresh();
        } catch (error: any) {
            console.error('Error creating channel:', error);
            toast.error(error.message || 'Something went wrong');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/webapp/support/channels">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <h1 className="text-2xl font-bold tracking-tight">Add New Channel</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Channel Configuration</CardTitle>
                    <CardDescription>
                        Configure a new communication channel (Zalo, Facebook, etc.)
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FormField
                                control={form.control}
                                name="platform"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Platform</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select platform" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="zalo">Zalo OA</SelectItem>
                                                <SelectItem value="facebook">Facebook Messenger</SelectItem>
                                                <SelectItem value="whatsapp">WhatsApp Business</SelectItem>
                                                <SelectItem value="sms">SMS Gateway</SelectItem>
                                                <SelectItem value="telegram">Telegram Bot</SelectItem>
                                                <SelectItem value="email">Email (SMTP/API)</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="providerId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Provider ID / Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g., zalo_oa_main or my_telegram_bot" {...field} />
                                        </FormControl>
                                        <FormDescription>
                                            A unique identifier for this channel integration.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="credentials"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Credentials (JSON)</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder='{"appId": "...", "secret": "..."}'
                                                    className="font-mono text-xs min-h-[150px]"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                API keys, secrets, tokens in JSON format.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="settings"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Settings (JSON)</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder='{"welcomeMessage": "Hello!", "autoReply": true}'
                                                    className="font-mono text-xs min-h-[150px]"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                Configuration options like auto-reply messages.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="isActive"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>
                                                Active
                                            </FormLabel>
                                            <FormDescription>
                                                Enable this channel immediately.
                                            </FormDescription>
                                        </div>
                                    </FormItem>
                                )}
                            />

                            <div className="flex justify-end gap-4">
                                <Button variant="outline" asChild type="button">
                                    <Link href="/webapp/support/channels">Cancel</Link>
                                </Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Create Channel
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
