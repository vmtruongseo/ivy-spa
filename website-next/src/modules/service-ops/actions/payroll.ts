"use server"

import { getPayloadClient } from "@/lib/payload"
import { Payroll } from "@/payload-types"
import { revalidatePath } from "next/cache"

export async function calculatePayroll(staffId: string, period: string) {
    const payload = await getPayloadClient()

    // 1. Get Staff Details
    const staff = await payload.findByID({
        collection: 'users',
        id: staffId
    })

    if (!staff) throw new Error("Staff not found")

    // 2. Get Commissions
    const { docs: commissions } = await payload.find({
        collection: 'commission-records',
        where: {
            staff: { equals: staffId },
            // TODO: Filter by date range based on 'period' (YYYY-MM)
            // For now, we'll assume the records are created in the correct month
            // In a real app, we'd query createdAt or a specific date field
        }
    })

    const totalCommission = commissions.reduce((sum, rec) => sum + (rec.amount || 0), 0)

    // 3. Get Tips
    const { docs: tips } = await payload.find({
        collection: 'tip-records',
        where: {
            staff: { equals: staffId },
            // TODO: Filter by date range
        }
    })

    const totalTips = tips.reduce((sum, rec) => sum + (rec.amount || 0), 0)

    // 4. Calculate Total
    const baseSalary = staff.salaryBase || 0
    const totalSalary = baseSalary + totalCommission + totalTips

    return {
        staff,
        period,
        baseSalary,
        commissionAmount: totalCommission,
        tipsAmount: totalTips,
        totalSalary
    }
}

export async function generatePayslip(staffId: string, period: string) {
    const payload = await getPayloadClient()
    
    // Check if already exists
    const { docs: existing } = await payload.find({
        collection: 'payrolls',
        where: {
            staff: { equals: staffId },
            period: { equals: period }
        }
    })

    if (existing.length > 0) {
        return { success: false, message: "Payslip already exists for this period" }
    }

    const calculation = await calculatePayroll(staffId, period)

    const payroll = await payload.create({
        collection: 'payrolls',
        data: {
            staff: staffId,
            period,
            baseSalary: calculation.baseSalary,
            commissionAmount: calculation.commissionAmount,
            tipsAmount: calculation.tipsAmount,
            totalSalary: calculation.totalSalary,
            status: 'draft'
        }
    })

    revalidatePath('/webapp')
    return { success: true, payroll }
}

export async function getMyPayslips(staffId: string) {
    const payload = await getPayloadClient()
    
    const { docs: payslips } = await payload.find({
        collection: 'payrolls',
        where: {
            staff: { equals: staffId }
        },
        sort: '-period'
    })

    return payslips as Payroll[]
}
