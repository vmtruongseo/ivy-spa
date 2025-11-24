import { Metadata } from "next"
import { getPayloadClient } from "@/lib/payload"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

export const metadata: Metadata = {
  title: "Customers | IVY Spa",
}

export default async function CustomersPage() {
  const payload = await getPayloadClient()
  
  // Fetch users with role 'customer'
  const users = await payload.find({
    collection: 'users',
    where: {
      roles: {
        contains: 'customer',
      },
    },
    sort: '-createdAt',
  })

  // Fetch bookings to find guest customers
  const bookings = await payload.find({
    collection: 'bookings',
    limit: 1000,
    sort: '-createdAt',
  })

  // Create a map of customers by phone
  const customerMap = new Map();

  // Add registered users first
  users.docs.forEach((user: any) => {
    if (user.phone) {
      customerMap.set(user.phone, {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        type: 'Member',
        status: 'Active'
      });
    }
  });

  // Add guest customers from bookings
  bookings.docs.forEach((booking: any) => {
    const customer = booking.customer;
    // Handle potential localized name
    const name = typeof customer?.name === 'object' ? (customer.name.vi || customer.name.en) : customer?.name;
    const phone = customer?.phone;

    if (phone && !customerMap.has(phone)) {
      customerMap.set(phone, {
        id: `guest-${phone}`,
        name: name || 'Guest',
        email: booking.email || 'N/A',
        phone: phone,
        createdAt: booking.createdAt,
        type: 'Guest',
        status: 'Active'
      });
    }
  });

  const allCustomers = Array.from(customerMap.values()).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="h-full p-6 flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Customers</h1>
        <p className="text-gray-500">Manage customer profiles and history</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>First Seen</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  No customers found
                </TableCell>
              </TableRow>
            ) : (
              allCustomers.map((customer: any) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell>
                    <Badge variant={customer.type === 'Member' ? 'default' : 'secondary'}>
                      {customer.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>
                    {format(new Date(customer.createdAt), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      {customer.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
