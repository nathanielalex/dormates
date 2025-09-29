// app/login/page.tsx
"use client";

import Link from "next/link";
import Image from "next/image";

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { signIn } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const { result, error } = await signIn(email, password);

    if (error) {
      setError(error.message);
      return;
    }
    // On successful login, redirect to the dashboard
    router.push("/");
  };

  return (
    <div className="w-full h-screen lg:grid lg:grid-cols-2">
      {/* Left Panel: Visual */}
      <div className="hidden bg-muted lg:block relative">
        <Image
          src="/placeholder-login.jpg" // A relevant, high-quality background image
          alt="Students in a modern dorm room"
          layout="fill"
          objectFit="cover"
        />
        <div className="absolute inset-0 bg-zinc-900/60 flex flex-col justify-end p-12 text-white">
          <h2 className="text-4xl font-bold">
            Your college journey starts here.
          </h2>
          <p className="mt-4 text-lg leading-relaxed">
            Find your community, your space, and your next big adventure. All in
            one place.
          </p>
        </div>
      </div>

      {/* Right Panel: Form */}
      <div className="flex items-center justify-center py-12 px-4">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold">Welcome Back!</h1>
            <p className="text-balance text-muted-foreground">
              Enter your email below to log in to your account
            </p>
          </div>

          <Card>
            <CardContent>
              <form onSubmit={handleSubmit} className="pt-6 grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                    <Link
                      href="/forgot-password"
                      className="ml-auto inline-block text-sm underline"
                    >
                      Forgot your password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {error && (
                  <p className="text-red-600 text-sm font-medium">{error}</p>
                )}
                <Button type="submit" className="w-full">
                  Login
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="underline">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
