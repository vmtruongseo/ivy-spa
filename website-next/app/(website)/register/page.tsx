import { RegisterForm } from "@/components/auth/RegisterForm"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Register - IVY Beauty & Spa",
  description: "Create an account at IVY Beauty & Spa to book appointments and track your beauty journey.",
}

export default function RegisterPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-ivy-bg py-12 px-4 sm:px-6 lg:px-8">
      <RegisterForm />
    </div>
  )
}
