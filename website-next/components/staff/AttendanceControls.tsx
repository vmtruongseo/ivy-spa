"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { checkIn, checkOut } from "@/actions/attendance"
import { toast } from "sonner"
import { LogIn, LogOut, Clock } from "lucide-react"

interface AttendanceControlsProps {
    todayRecord: any | null;
}

export default function AttendanceControls({ todayRecord }: AttendanceControlsProps) {
    const [loading, setLoading] = useState(false);

    const handleCheckIn = async () => {
        setLoading(true);
        const result = await checkIn();
        if (result.success) {
            toast.success("Checked in successfully");
        } else {
            toast.error(result.error);
        }
        setLoading(false);
    }

    const handleCheckOut = async () => {
        setLoading(true);
        const result = await checkOut();
        if (result.success) {
            toast.success("Checked out successfully");
        } else {
            toast.error(result.error);
        }
        setLoading(false);
    }

    if (todayRecord && todayRecord.checkOutTime) {
        return (
            <Card className="bg-green-50 border-green-100">
                <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-full">
                        <Clock size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-green-900">Shift Completed</h3>
                        <p className="text-green-700 text-sm">
                            {new Date(todayRecord.checkInTime).toLocaleTimeString()} - {new Date(todayRecord.checkOutTime).toLocaleTimeString()}
                        </p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    if (todayRecord) {
        return (
            <Card className="bg-blue-50 border-blue-100">
                <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                            <Clock size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-blue-900">Currently Working</h3>
                            <p className="text-blue-700 text-sm">
                                Checked in at {new Date(todayRecord.checkInTime).toLocaleTimeString()}
                            </p>
                        </div>
                    </div>
                    <Button 
                        onClick={handleCheckOut} 
                        disabled={loading}
                        className="bg-red-600 hover:bg-red-700 text-white gap-2"
                    >
                        <LogOut size={18} />
                        Check Out
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-100 text-gray-600 rounded-full">
                        <Clock size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900">Not Checked In</h3>
                        <p className="text-gray-500 text-sm">Start your shift now</p>
                    </div>
                </div>
                <Button 
                    onClick={handleCheckIn} 
                    disabled={loading}
                    className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2"
                >
                    <LogIn size={18} />
                    Check In
                </Button>
            </CardContent>
        </Card>
    )
}
