"use client"

import { StaffAttendanceClock } from "./StaffAttendanceClock"
import { LeaveRequestManager } from "./LeaveRequestManager"
import { PayrollDashboard } from "./PayrollDashboard"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function StaffPortal() {
    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    <StaffAttendanceClock />
                </div>
                <div className="lg:col-span-2">
                    <Tabs defaultValue="leave" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="leave">Leave Requests</TabsTrigger>
                            <TabsTrigger value="payroll">Payroll & Payslips</TabsTrigger>
                        </TabsList>
                        <TabsContent value="leave">
                            <LeaveRequestManager />
                        </TabsContent>
                        <TabsContent value="payroll">
                            <PayrollDashboard />
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    )
}
