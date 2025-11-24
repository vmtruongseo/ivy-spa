import { LoginForm } from "@/components/auth/LoginForm"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Login - IVY Beauty & Spa",
  description: "Sign in to your IVY Beauty & Spa account to manage appointments and view your history.",
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-ivy-bg py-12 px-4 sm:px-6 lg:px-8">
      <LoginForm />
    </div>
  )
}
