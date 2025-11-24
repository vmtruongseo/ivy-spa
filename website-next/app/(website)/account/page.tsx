import { auth } from "@/auth"
import { Metadata } from "next"
import { getPayloadClient } from "@/lib/payload"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "My Account - IVY Beauty & Spa",
  description: "Manage your IVY Beauty & Spa account.",
}

export default async function AccountPage() {
  const session = await auth()
  const payload = await getPayloadClient()

  if (!session?.user?.email) {
      return <div>Please log in to view your account.</div>
  }

  // Fetch User to get ID (if session doesn't have it, or to be safe)
  // Assuming session.user.id is available. If not, query by email.
  let userId = session.user.id;
  if (!userId) {
      const users = await payload.find({
          collection: 'users',
          where: { email: { equals: session.user.email } },
      });
      if (users.docs.length > 0) {
          userId = users.docs[0].id;
      }
  }

  // Fetch Bookings
  const bookings = await payload.find({
      collection: 'bookings',
      where: { 
          'customer.email': { equals: session.user.email },
          status: { not_equals: 'cancelled' }
      },
      sort: '-startTime',
  });

  const upcomingBookings = bookings.docs.filter((b: any) => new Date(b.startTime) > new Date());

  // Fetch Orders
  const orders = await payload.find({
      collection: 'orders',
      where: { 
          'customerInfo.email': { equals: session.user.email } 
      },
      sort: '-createdAt',
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-playfair font-bold text-ivy-text mb-4">
          Welcome back, {session?.user?.name}!
        </h1>
        <p className="text-gray-500 font-futura text-lg">
          From your account dashboard you can view your recent orders, manage your shipping and billing addresses, and edit your password and account details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/account/bookings" className="block">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group h-full">
            <div className="flex justify-between items-start">
                <h3 className="font-playfair font-bold text-lg text-ivy-text mb-2 group-hover:text-ivy-primary transition-colors">Upcoming Bookings</h3>
                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-ivy-primary transition-colors" />
            </div>
            <p className="text-3xl font-montserrat font-bold text-ivy-primary mb-1">{upcomingBookings.length}</p>
            <p className="text-sm text-gray-500">Scheduled appointments</p>
            </div>
        </Link>

        <Link href="/account/orders" className="block">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group h-full">
            <div className="flex justify-between items-start">
                <h3 className="font-playfair font-bold text-lg text-ivy-text mb-2 group-hover:text-ivy-primary transition-colors">Recent Orders</h3>
                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-ivy-primary transition-colors" />
            </div>
            <p className="text-3xl font-montserrat font-bold text-ivy-primary mb-1">{orders.docs.length}</p>
            <p className="text-sm text-gray-500">Completed purchases</p>
            </div>
        </Link>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow h-full">
          <h3 className="font-playfair font-bold text-lg text-ivy-text mb-2">Loyalty Points</h3>
          <p className="text-3xl font-montserrat font-bold text-ivy-primary mb-1">0</p>
          <p className="text-sm text-gray-500">Available to redeem</p>
        </div>
      </div>
    </div>
  )
}
