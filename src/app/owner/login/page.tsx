"use client"

import { OwnerAuthIllustration } from "@/components/owner-auth/owner-auth-illustration"
import { OwnerLoginForm } from "@/components/owner-auth/owner-login-form"

export default function OwnerLoginPage() {
  return (
    <OwnerAuthIllustration
      title="Welcome Back,"
      highlight="Property Owner"
      description="Sign in to manage your listings, bookings, and payouts with a clean, minimal dashboard."
      imageQuery="modern property exterior, minimal, soft light, architectural housing"
      backHref="/"
    >
      <OwnerLoginForm />
    </OwnerAuthIllustration>
  )
}
