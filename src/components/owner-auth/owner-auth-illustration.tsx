"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"

type OwnerAuthIllustrationProps = {
  title: string
  highlight: string
  description: string
  imageQuery?: string
  backHref?: string
  children: ReactNode
}

export function OwnerAuthIllustration({
  title,
  highlight,
  description,
  imageQuery,
  backHref = "/",
  children,
}: OwnerAuthIllustrationProps) {
  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2 relative">
      {/* Visual Panel */}
      <div className="hidden lg:block relative bg-muted overflow-hidden">
        <Image
          src={"/placeholder.svg?height=1440&width=1080&query=minimal%20architecture%20housing"}
          alt="Minimal architecture housing visual"
          fill
          sizes="100vw"
          className="object-cover opacity-85"
          priority
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.25 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute inset-0 bg-primary/25"
        />

        <div className="absolute inset-0 flex flex-col justify-between p-12 text-primary-foreground">
          <Link
            href={backHref}
            className="flex items-center gap-2 text-primary-foreground/90 hover:text-primary-foreground transition-colors group w-max"
            aria-label="Back to Home"
          >
            <motion.span
              initial={{ x: 0 }}
              whileHover={{ x: -4 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="inline-block"
            >
              ←
            </motion.span>
            <span className="text-sm font-medium">Back to Home</span>
          </Link>

          <div className="space-y-6">
            <motion.h1
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-5xl font-bold leading-tight text-balance"
            >
              {title} <br />
              <span className="text-secondary">{highlight}</span>
            </motion.h1>
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.05, ease: "easeOut" }}
              className="text-lg text-primary-foreground/90 max-w-md leading-relaxed"
            >
              {description}
            </motion.p>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center py-12 px-4 bg-background relative overflow-hidden">
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto w-full max-w-md relative z-10"
        >
          {/* Compact brand for mobile */}
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="text-2xl font-bold text-primary">
              HomeLink.<span className="sr-only">Brand</span>
            </Link>
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  )
}
