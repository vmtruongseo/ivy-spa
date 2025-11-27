import { getCoupons } from "@/src/modules/marketing/actions/coupons"
import { CouponList } from "@/src/modules/marketing/components/CouponList"
import { CreateCouponDialog } from "@/src/modules/marketing/components/CreateCouponDialog"

export default async function CouponsPage() {
    const coupons = await getCoupons()

    return (
        <div className="space-y-6 p-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-playfair text-ivy-primary">Coupons</h1>
                    <p className="text-gray-500">Manage discount codes and promotions</p>
                </div>
                <CreateCouponDialog />
            </div>

            <CouponList coupons={coupons} />
        </div>
    )
}
