"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Plus, Link as LinkIcon, ExternalLink, Copy, Trash2, Edit, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getShortLinks, createShortLink, deleteShortLink, updateShortLink } from '../../actions/linkActions'
import { NfcShortLink } from '@/payload-types'

export const ShortLinks = () => {
    const [links, setLinks] = useState<NfcShortLink[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        slug: '',
        destination: '',
        type: 'url',
        active: true
    })

    const fetchLinks = async () => {
        setLoading(true)
        const result = await getShortLinks()
        if (result.success && result.data) {
            setLinks(result.data as NfcShortLink[])
        } else {
            toast.error('Failed to load short links')
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchLinks()
    }, [])

    const handleCopy = (slug: string) => {
        const url = `https://ivy.spa/l/${slug}`
        navigator.clipboard.writeText(url)
        toast.success('Link copied to clipboard')
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this link?')) return

        const result = await deleteShortLink(id)
        if (result.success) {
            setLinks(links.filter(l => l.id !== id))
            toast.success('Link deleted')
        } else {
            toast.error('Failed to delete link')
        }
    }

    const handleCreate = async () => {
        if (!formData.slug || !formData.destination) {
            toast.error('Please fill in all fields')
            return
        }

        setIsSubmitting(true)
        const result = await createShortLink({
            ...formData,
            clicks: 0,
            type: formData.type as any
        })

        if (result.success && result.data) {
            setLinks([result.data as NfcShortLink, ...links])
            setIsCreateOpen(false)
            setFormData({ slug: '', destination: '', type: 'url', active: true })
            toast.success('Short link created')
        } else {
            toast.error('Failed to create short link')
        }
        setIsSubmitting(false)
    }

    const filteredLinks = links.filter(link => 
        link.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.destination.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Short Links</h2>
                    <p className="text-muted-foreground">
                        Manage redirect links for your NFC cards.
                    </p>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-[#0ABAB5] hover:bg-[#009B95] text-white">
                            <Plus className="mr-2 h-4 w-4" />
                            Create Link
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Short Link</DialogTitle>
                            <DialogDescription>
                                Create a short URL that redirects to a destination.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="slug" className="text-right">
                                    Slug
                                </Label>
                                <Input
                                    id="slug"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    placeholder="e.g., summer-promo"
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="type" className="text-right">
                                    Type
                                </Label>
                                <Select 
                                    value={formData.type} 
                                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                                >
                                    <SelectTrigger className="col-span-3">
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="url">URL Redirect</SelectItem>
                                        <SelectItem value="wifi">WiFi</SelectItem>
                                        <SelectItem value="vcard">Contact Card</SelectItem>
                                        <SelectItem value="app">App Deep Link</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="destination" className="text-right">
                                    Destination
                                </Label>
                                <Input
                                    id="destination"
                                    value={formData.destination}
                                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                                    placeholder="https://..."
                                    className="col-span-3"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                            <Button onClick={handleCreate} disabled={isSubmitting} className="bg-[#0ABAB5] text-white">
                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Create Link
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Active Links</CardTitle>
                        <div className="w-72">
                            <Input 
                                placeholder="Search links..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Slug</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Destination</TableHead>
                                    <TableHead>Clicks</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredLinks.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No links found. Create one to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredLinks.map((link) => (
                                        <TableRow key={link.id}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <LinkIcon className="h-4 w-4 text-muted-foreground" />
                                                    {link.slug}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{link.type}</Badge>
                                            </TableCell>
                                            <TableCell className="max-w-[200px] truncate" title={link.destination}>
                                                {link.destination}
                                            </TableCell>
                                            <TableCell>{link.clicks || 0}</TableCell>
                                            <TableCell>
                                                <Badge variant={link.active ? "default" : "secondary"} className={link.active ? "bg-green-500" : ""}>
                                                    {link.active ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {new Date(link.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button variant="ghost" size="icon" onClick={() => handleCopy(link.slug)}>
                                                        <Copy className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(link.id)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
