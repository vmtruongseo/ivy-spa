'use client'

import React, { useState, useEffect } from 'react'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Loader2, Wifi, WifiOff, Save, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react'
import { webNFCService } from '../../services/WebNFCService'
import { useNFC } from '../../hooks/useNFC'
import { NFCCapabilities, NFCWriteOptions, NFCCardData } from '../../types'
import { searchCustomers, searchStaff } from '@/modules/core/actions/searchActions'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'

import NFCDeviceManager from '../tools/NFCDeviceManager'

export const NFCWriter = () => {
    const { toast } = useToast()
    const { readerMode, isBridgeConnected, isUSBConnected, isSupported: isNativeSupported } = useNFC()
    const [capabilities, setCapabilities] = useState<NFCCapabilities | null>(null)
    const [isChecking, setIsChecking] = useState(true)
    const [isWriting, setIsWriting] = useState(false)
    
    // Form State
    const [ownerType, setOwnerType] = useState<'customer' | 'staff' | 'gift_card'>('customer')
    const [ownerId, setOwnerId] = useState('')
    const [cardId, setCardId] = useState('')
    const [packageId, setPackageId] = useState<string>('0')
    const [writeFormat, setWriteFormat] = useState<'CUSTOM' | 'TEXT' | 'URI' | 'SMART_POSTER'>('CUSTOM')
    const [includeShortLink, setIncludeShortLink] = useState(true)

    // Search State
    const [openCombobox, setOpenCombobox] = useState(false)
    const [searchResults, setSearchResults] = useState<any[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedName, setSelectedName] = useState('')

    useEffect(() => {
        checkCapabilities()
    }, [])

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length < 2) {
                setSearchResults([])
                return
            }

            if (ownerType === 'customer') {
                const results = await searchCustomers(searchQuery)
                setSearchResults(results)
            } else if (ownerType === 'staff') {
                const results = await searchStaff(searchQuery)
                setSearchResults(results)
            }
        }, 300)

        return () => clearTimeout(delayDebounceFn)
    }, [searchQuery, ownerType])

    useEffect(() => {
        // Auto-generate Card ID if owner ID changes
        if (ownerId && !cardId) {
            const timestamp = Date.now().toString().slice(-6)
            const hash = ownerId.slice(-2).toUpperCase()
            setCardId(`C${hash}${timestamp}`)
        }
    }, [ownerId, cardId])

    const checkCapabilities = async () => {
        setIsChecking(true)
        try {
            const caps = await webNFCService.checkCapabilities()
            setCapabilities(caps)
        } catch (error) {
            console.error(error)
        } finally {
            setIsChecking(false)
        }
    }

    const handleWrite = async () => {
        if (readerMode === 'bridge' || readerMode === 'usb') {
            toast({
                title: "Not Supported",
                description: "Writing cards is not yet supported on external readers (Bridge/USB). Please use an Android device with Chrome.",
                variant: "destructive"
            })
            return
        }

        if (!ownerId || !cardId) {
            toast({
                title: "Validation Error",
                description: "Owner ID and Card ID are required.",
                variant: "destructive"
            })
            return
        }

        setIsWriting(true)
        try {
            const cardData: NFCCardData = {
                customerId: ownerId, // Using customerId field for both customer and staff ID for now
                cardId,
                packageId: parseInt(packageId),
                issueDate: Math.floor(Date.now() / 1000),
                expiryDate: Math.floor(Date.now() / 1000) + (365 * 24 * 60 * 60), // 1 year
                type: ownerType,
            }

            const options: NFCWriteOptions = {
                customFormat: writeFormat,
                includeShortLink
            }

            toast({
                title: "Ready to Write",
                description: "Please tap the NFC card to the reader now.",
            })

            const result = await webNFCService.writeCard(cardData, options)

            if (result.success) {
                toast({
                    title: "Success",
                    description: "Card written successfully!",
                    variant: "default" // success
                })
                // Reset card ID for next write
                setCardId('')
            } else {
                toast({
                    title: "Write Failed",
                    description: result.error || "Unknown error occurred.",
                    variant: "destructive"
                })
            }

            if (result.warnings && result.warnings.length > 0) {
                toast({
                    title: "Warnings",
                    description: result.warnings.join('\n'),
                    variant: "destructive" // warning
                })
            }

        } catch (error) {
            toast({
                title: "Error",
                description: (error as Error).message,
                variant: "destructive"
            })
        } finally {
            setIsWriting(false)
        }
    }

    if (isChecking) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2">Checking NFC capabilities...</span>
            </div>
        )
    }

    const isReady = capabilities?.isSupported || isBridgeConnected || isUSBConnected;

    if (!isReady) {
        return (
            <div className="space-y-6">
                <Alert variant="destructive">
                    <WifiOff className="h-4 w-4" />
                    <AlertTitle>NFC Not Supported</AlertTitle>
                    <AlertDescription>
                        {capabilities?.errorMessage || "Your device or browser does not support Web NFC."}
                    </AlertDescription>
                </Alert>

                <div className="border-t pt-6">
                    <h3 className="text-lg font-medium mb-4">Alternative Connection Methods</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                        If you are on a desktop, you can connect a USB NFC Reader or use the Local Bridge.
                    </p>
                    <NFCDeviceManager />
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">NFC Writer</h2>
                <Badge variant={capabilities?.canWrite ? "default" : "destructive"}>
                    {capabilities?.canWrite ? "Writer Ready" : "Read Only"}
                </Badge>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Card Data</CardTitle>
                        <CardDescription>Enter the information to write to the NFC tag.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Owner Type</Label>
                            <div className="flex gap-4">
                                <div className="flex items-center space-x-2">
                                    <input 
                                        type="radio" 
                                        id="type-customer" 
                                        checked={ownerType === 'customer'} 
                                        onChange={() => {
                                            setOwnerType('customer')
                                            setOwnerId('')
                                            setSelectedName('')
                                            setSearchQuery('')
                                        }}
                                        className="h-4 w-4"
                                    />
                                    <Label htmlFor="type-customer">Customer</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <input 
                                        type="radio" 
                                        id="type-staff" 
                                        checked={ownerType === 'staff'} 
                                        onChange={() => {
                                            setOwnerType('staff')
                                            setOwnerId('')
                                            setSelectedName('')
                                            setSearchQuery('')
                                        }}
                                        className="h-4 w-4"
                                    />
                                    <Label htmlFor="type-staff">Staff</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <input 
                                        type="radio" 
                                        id="type-gift" 
                                        checked={ownerType === 'gift_card'} 
                                        onChange={() => {
                                            setOwnerType('gift_card')
                                            setOwnerId('GIFT-' + Date.now().toString().slice(-6))
                                            setSelectedName('Gift Card')
                                        }}
                                        className="h-4 w-4"
                                    />
                                    <Label htmlFor="type-gift">Gift Card</Label>
                                </div>
                            </div>
                        </div>
                        
                        {ownerType !== 'gift_card' && (
                            <div className="space-y-2">
                                <Label htmlFor="ownerSearch">{ownerType === 'customer' ? 'Search Customer' : 'Search Staff'}</Label>
                                <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={openCombobox}
                                            className="w-full justify-between"
                                        >
                                            {selectedName || `Select ${ownerType}...`}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[400px] p-0">
                                        <Command shouldFilter={false}>
                                            <CommandInput 
                                                placeholder={`Search ${ownerType} name, phone, email...`} 
                                                value={searchQuery}
                                                onValueChange={setSearchQuery}
                                            />
                                            <CommandList>
                                                <CommandEmpty>No results found.</CommandEmpty>
                                                <CommandGroup>
                                                    {searchResults.map((item) => (
                                                        <CommandItem
                                                            key={item.id}
                                                            value={item.id}
                                                            onSelect={() => {
                                                                setOwnerId(item.id)
                                                                setSelectedName(item.name)
                                                                setOpenCombobox(false)
                                                                // Auto-fill logic
                                                                if (ownerType === 'customer') {
                                                                    // Could fetch more details if needed
                                                                }
                                                            }}
                                                        >
                                                            <Check
                                                                className={cn(
                                                                    "mr-2 h-4 w-4",
                                                                    ownerId === item.id ? "opacity-100" : "opacity-0"
                                                                )}
                                                            />
                                                            <div className="flex flex-col">
                                                                <span>{item.name}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {item.phone} • {item.email}
                                                                </span>
                                                            </div>
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="ownerId">{ownerType === 'customer' ? 'Customer ID' : (ownerType === 'staff' ? 'Staff ID' : 'Card Reference')}</Label>
                            <Input 
                                id="ownerId" 
                                value={ownerId} 
                                onChange={(e) => setOwnerId(e.target.value)}
                                placeholder="Select from search or enter ID"
                                readOnly={ownerType !== 'gift_card'}
                                className={ownerType !== 'gift_card' ? "bg-gray-50" : ""}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cardId">Card ID (Auto-generated)</Label>
                            <div className="flex gap-2">
                                <Input 
                                    id="cardId" 
                                    value={cardId}
                                    onChange={(e) => setCardId(e.target.value)}
                                />
                                <Button variant="outline" size="icon" onClick={() => setCardId(crypto.randomUUID().slice(0, 8).toUpperCase())}>
                                    <RefreshCw className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="packageId">Meal Package</Label>
                            <Select value={packageId} onValueChange={setPackageId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select package" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">No Package</SelectItem>
                                    <SelectItem value="1">Basic Plan</SelectItem>
                                    <SelectItem value="2">Premium Plan</SelectItem>
                                    <SelectItem value="3">VIP Plan</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Write Options</CardTitle>
                        <CardDescription>Configure how data is encoded on the tag.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Data Format</Label>
                            <Tabs value={writeFormat} onValueChange={(v: any) => setWriteFormat(v)}>
                                <TabsList className="grid w-full grid-cols-4">
                                    <TabsTrigger value="CUSTOM">JSON</TabsTrigger>
                                    <TabsTrigger value="TEXT">Text</TabsTrigger>
                                    <TabsTrigger value="URI">URI</TabsTrigger>
                                    <TabsTrigger value="SMART_POSTER">Poster</TabsTrigger>
                                </TabsList>
                            </Tabs>
                            <p className="text-xs text-muted-foreground mt-1">
                                {writeFormat === 'CUSTOM' && "Best for internal app usage. Stores full JSON data."}
                                {writeFormat === 'TEXT' && "Human readable text. Good for debugging."}
                                {writeFormat === 'URI' && "Opens a URL when scanned by mobile phones."}
                                {writeFormat === 'SMART_POSTER' && "Rich content with title and action."}
                            </p>
                        </div>

                        <div className="flex items-center justify-between space-x-2 border p-3 rounded-md">
                            <div className="space-y-0.5">
                                <Label className="text-base">Include Short Link</Label>
                                <p className="text-xs text-muted-foreground">
                                    Adds a URL record for mobile compatibility
                                </p>
                            </div>
                            <Switch 
                                checked={includeShortLink}
                                onCheckedChange={setIncludeShortLink}
                            />
                        </div>

                        <div className="bg-muted p-4 rounded-md text-sm font-mono">
                            <div className="flex justify-between mb-2">
                                <span className="font-semibold">Preview Payload:</span>
                                <span className="text-xs text-muted-foreground">~{JSON.stringify({ customerId: ownerId, cardId }).length + 50} bytes</span>
                            </div>
                            <div className="break-all text-xs text-muted-foreground">
                                {writeFormat === 'CUSTOM' ? JSON.stringify({ customerId: ownerId, cardId, packageId }, null, 2) : 
                                 writeFormat === 'TEXT' ? `IVY Spa Card\n${ownerType === 'customer' ? 'Customer' : 'Staff'}: ${ownerId}...` :
                                 `https://ivyspa.vn/card?id=${cardId}...`}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button 
                            className="w-full" 
                            onClick={handleWrite} 
                            disabled={isWriting || !capabilities?.canWrite}
                        >
                            {isWriting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Waiting for Tag...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" />
                                    Write to Tag
                                </>
                            )}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}

