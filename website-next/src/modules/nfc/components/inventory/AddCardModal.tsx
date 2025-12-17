'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { addPhysicalCardToInventory } from '../../actions/cardActions'
import { Loader2, Plus } from 'lucide-react'

const CARD_TYPES = ['customer', 'staff', 'vip', 'temporary', 'visitor']

export function AddCardModal() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const { toast } = useToast()

    const [formData, setFormData] = useState({
        nfcUid: '',
        cardType: 'customer',
        cardNumber: '',
        templateId: 'default'
    })

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            await addPhysicalCardToInventory({
                uid: formData.nfcUid,
                type: formData.cardType,
                physicalId: formData.cardNumber,
                templateId: formData.templateId
            })

            toast({
                title: "Success",
                description: "Card added to inventory successfully",
            })
            setOpen(false)
            setFormData({
                nfcUid: '',
                cardType: 'customer',
                cardNumber: '',
                templateId: 'default'
            })
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to add card",
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Physical Card
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add Physical Card</DialogTitle>
                    <DialogDescription>
                        Add a new physical NFC card to the inventory.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nfcUid" className="text-right">
                            UID
                        </Label>
                        <Input
                            id="nfcUid"
                            value={formData.nfcUid}
                            onChange={(e) => handleChange('nfcUid', e.target.value)}
                            className="col-span-3"
                            required
                            placeholder="Scan or enter UID"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="cardType" className="text-right">
                            Type
                        </Label>
                        <Select
                            value={formData.cardType}
                            onValueChange={(value) => handleChange('cardType', value)}
                        >
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                {CARD_TYPES.map((type) => (
                                    <SelectItem key={type} value={type}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="cardNumber" className="text-right">
                            Card #
                        </Label>
                        <Input
                            id="cardNumber"
                            value={formData.cardNumber}
                            onChange={(e) => handleChange('cardNumber', e.target.value)}
                            className="col-span-3"
                            placeholder="Physical ID (optional)"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="templateId" className="text-right">
                            Template
                        </Label>
                        <Input
                            id="templateId"
                            value={formData.templateId}
                            onChange={(e) => handleChange('templateId', e.target.value)}
                            className="col-span-3"
                            placeholder="Template ID"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Add Card
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

