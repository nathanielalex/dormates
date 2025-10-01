"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Eye, EyeOff, User, Building2, Phone } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { signInWithGoogleOwner } from "@/firebase/auth";
import { useRouter } from "next/navigation";

export function OwnerRegisterForm() {
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signUpOwner } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const { result, error } = await signUpOwner(
      name,
      companyName,
      contactNumber,
      email,
      password
    );

    setIsLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    // Redirect after successful signup
    if (result) {
      window.location.href = "/owner/dashboard";
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);

    const { error } = await signInWithGoogleOwner();

    if (error) {
      setError(error.message);
      setIsLoading(false);
      return;
    }
    router.push("/profile/create");
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <motion.h1
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45 }}
          className="text-2xl font-bold tracking-tight"
        >
          Owner Register
        </motion.h1>
        <p className="text-xs text-muted-foreground">
          Create your owner account to access the dashboard
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {/* Name */}
        <div className="space-y-1.5">
          <Label htmlFor="owner-name" className="text-xs font-medium">
            Full Name
          </Label>
          <div className="relative">
            <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              id="owner-name"
              type="text"
              placeholder="John Doe"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
        </div>

        {/* Company Name */}
        <div className="space-y-1.5">
          <Label htmlFor="company-name" className="text-xs font-medium">
            Company Name
          </Label>
          <div className="relative">
            <Building2 className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              id="company-name"
              type="text"
              placeholder="Dormates Inc."
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
        </div>

        {/* Contact Number */}
        <div className="space-y-1.5">
          <Label htmlFor="contact-number" className="text-xs font-medium">
            Contact Number
          </Label>
          <div className="relative">
            <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              id="contact-number"
              type="tel"
              placeholder="+62 812-3456-7890"
              required
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="owner-email" className="text-xs font-medium">
            Email
          </Label>
          <div className="relative">
            <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              id="owner-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-9 h-9 text-sm"
              aria-invalid={!!error}
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="owner-password" className="text-xs font-medium">
            Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              id="owner-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9 pr-9 h-9 text-sm"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            className="bg-destructive/10 border border-destructive/20 rounded-lg p-2.5"
            aria-live="polite"
          >
            <p className="text-destructive text-xs font-medium">{error}</p>
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-9 text-xs font-semibold"
          disabled={isLoading}
        >
          {isLoading ? "Creating account..." : "Register"}
        </Button>
      </form>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>

      {/* Google Sign Up */}
      <Button
        variant="outline"
        type="button"
        className="w-full h-9 text-xs"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        <svg className="h-4 w-4 mr-1.5" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Continue with Google
      </Button>

      <div className="text-center text-xs text-muted-foreground">
        Already have an owner account?{" "}
        <Link
          href="/owner/login"
          className="text-primary font-semibold hover:underline"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
