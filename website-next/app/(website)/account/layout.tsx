import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { AccountSidebar } from "@/components/account/AccountSidebar"

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  return (
    <div className="bg-ivy-bg min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-8">
          <AccountSidebar />
          <div className="flex-1">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
