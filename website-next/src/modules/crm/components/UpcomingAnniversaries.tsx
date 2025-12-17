"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Gift, Mail, MessageSquare, Calendar } from "lucide-react"
import { getUpcomingAnniversaries, AnniversaryCustomer } from "../actions/getUpcomingAnniversaries"
import { toast } from "sonner"

export function UpcomingAnniversaries() {
    const [customers, setCustomers] = useState<AnniversaryCustomer[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            try {
                const data = await getUpcomingAnniversaries(30)
                setCustomers(data)
            } catch (e) {
                console.error(e)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const handleAction = (action: string, customer: AnniversaryCustomer) => {
        toast.success(`${action} sent to ${customer.fullName}`)
        // TODO: Integrate with Notification System
    }

    if (loading) return <div>Loading...</div>

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-ivy-primary" />
                    Upcoming Birthdays (30 Days)
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {customers.length === 0 && (
                        <p className="text-muted-foreground text-sm">No upcoming birthdays found.</p>
                    )}
                    {customers.map(customer => (
                        <div key={customer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <div>
                                <p className="font-medium text-gray-900">{customer.fullName}</p>
                                <p className="text-xs text-gray-500">
                                    {new Date(customer.dob).toLocaleDateString('vi-VN')} • In {customer.daysUntil} days
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleAction('Coupon', customer)}>
                                    <Gift className="h-4 w-4 text-pink-500" />
                                </Button>
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleAction('Email', customer)}>
                                    <Mail className="h-4 w-4 text-blue-500" />
                                </Button>
                                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleAction('SMS', customer)}>
                                    <MessageSquare className="h-4 w-4 text-green-500" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
