"use client"

import { OwnerAuthIllustration } from "@/components/owner-auth/owner-auth-illustration"
import { OwnerRegisterForm } from "@/components/owner-auth/owner-register-form"

export default function OwnerRegisterPage() {
  return (
    <OwnerAuthIllustration
      title="Get Started,"
      highlight="List Your Properties"
      description="Create an owner account to publish listings, review requests, and track performance."
      imageQuery="interior minimal living room for rental, modern, natural light"
      backHref="/"
    >
      <OwnerRegisterForm />
    </OwnerAuthIllustration>
  )
}
