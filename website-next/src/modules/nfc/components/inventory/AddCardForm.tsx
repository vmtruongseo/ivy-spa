'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, Scan } from 'lucide-react'
import { WebNFCService } from '../../services/client/WebNFCService'
import { addPhysicalCardToInventory } from '../../actions/cardActions'

const formSchema = z.object({
    uid: z.string().min(4, 'UID is required').regex(/^[0-9A-Fa-f]+$/, 'UID must be hex string'),
    type: z.enum(['member', 'staff', 'gift_card']),
    initialBalance: z.coerce.number().min(0).optional(),
})

type FormValues = z.infer<typeof formSchema>

interface AddCardFormProps {
    onSuccess?: () => void
}

export function AddCardForm({ onSuccess }: AddCardFormProps) {
    const [isScanning, setIsScanning] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            uid: '',
            type: 'member',
            initialBalance: 0,
        },
    })

    const handleScan = async () => {
        if (!WebNFCService.isSupported()) {
            toast.error('Web NFC is not supported in this browser')
            return
        }

        setIsScanning(true)
        try {
            const nfcService = WebNFCService.getInstance()
            const uid = await nfcService.scanUID()
            form.setValue('uid', uid)
            toast.success('Card scanned successfully')
        } catch (error) {
            console.error('Scan error:', error)
            toast.error('Failed to scan card. Please try again.')
        } finally {
            setIsScanning(false)
        }
    }

    const onSubmit = async (values: FormValues) => {
        setIsSubmitting(true)
        try {
            await addPhysicalCardToInventory({
                uid: values.uid,
                type: values.type,
            })

            toast.success('Card added to inventory')
            form.reset()
            onSuccess?.()
        } catch (error) {
            console.error('Submit error:', error)
            toast.error('Failed to add card')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="uid"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Card UID</FormLabel>
                            <div className="flex gap-2">
                                <FormControl>
                                    <Input placeholder="e.g. 04:A2:..." {...field} />
                                </FormControl>
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={handleScan}
                                    disabled={isScanning}
                                >
                                    {isScanning ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Scan className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                            <FormDescription>
                                Scan the NFC card or enter the UID manually.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Card Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select card type" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="member">Member Card</SelectItem>
                                    <SelectItem value="staff">Staff Card</SelectItem>
                                    <SelectItem value="gift_card">Gift Card</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add Card
                </Button>
            </form>
        </Form>
    )
}
