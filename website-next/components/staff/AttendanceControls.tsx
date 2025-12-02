"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { checkIn, checkOut } from "@/actions/attendance"
import { toast } from "sonner"
import { LogIn, LogOut, Clock, QrCode, X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface AttendanceControlsProps {
    todayRecord: any | null;
}

export default function AttendanceControls({ todayRecord }: AttendanceControlsProps) {
    const [loading, setLoading] = useState(false);
    const [showScanner, setShowScanner] = useState(false);

    const handleCheckIn = async (locationId?: string) => {
        setLoading(true);
        const result = await checkIn(locationId);
        if (result.success) {
            toast.success("Checked in successfully");
            setShowScanner(false);
        } else {
            toast.error(result.error);
        }
        setLoading(false);
    }

    const handleScanComplete = () => {
        // Simulate scanning a QR code for "Mississauga" location
        toast.info("QR Code Detected: Mississauga Branch");
        setTimeout(() => {
            handleCheckIn("mississauga");
        }, 1000);
    };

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
        <>
            <Card>
                <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gray-100 text-gray-600 rounded-full">
                            <Clock size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">Not Checked In</h3>
                            <p className="text-gray-500 text-sm">Scan QR code at the front desk to start.</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button 
                            onClick={() => handleCheckIn()} 
                            variant="outline"
                            disabled={loading}
                        >
                            Manual Check-in
                        </Button>
                        <Button 
                            onClick={() => setShowScanner(true)} 
                            disabled={loading}
                            className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2"
                        >
                            <QrCode size={18} />
                            Scan QR
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={showScanner} onOpenChange={setShowScanner}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Scan Location QR</DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col items-center justify-center p-6 space-y-4">
                        <div className="relative w-64 h-64 bg-black rounded-lg overflow-hidden flex items-center justify-center">
                            <div className="absolute inset-0 border-2 border-ivy-primary opacity-50 animate-pulse"></div>
                            <p className="text-white text-xs">Camera View (Simulated)</p>
                            {/* Simulation Trigger */}
                            <button 
                                onClick={handleScanComplete}
                                className="absolute inset-0 w-full h-full cursor-pointer z-10"
                                title="Click to simulate successful scan"
                            />
                        </div>
                        <p className="text-sm text-gray-500 text-center">
                            Point your camera at the QR code located at the reception desk.
                        </p>
                        <Button variant="ghost" onClick={() => setShowScanner(false)}>
                            Cancel
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}
