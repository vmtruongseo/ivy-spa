import { getVouchers } from "@/src/modules/marketing/actions/vouchers"
import { VoucherList } from "@/src/modules/marketing/components/VoucherList"
import { CreateVoucherDialog } from "@/src/modules/marketing/components/CreateVoucherDialog"

export default async function VouchersPage() {
    const vouchers = await getVouchers()

    return (
        <div className="space-y-6 p-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-playfair text-ivy-primary">Gift Vouchers</h1>
                    <p className="text-gray-500">Issue and track gift cards</p>
                </div>
                <CreateVoucherDialog />
            </div>

            <VoucherList vouchers={vouchers} />
        </div>
    )
}
