"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loading } from "@/components/Loading";
import {
  AuthGuardOptions,
  resolveAuthGuard,
} from "@/lib/authGuard";

export function useAuthGuard(options: AuthGuardOptions = {}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const decision = resolveAuthGuard(user, loading, options);
  const redirectTo = decision.status === "redirect" ? decision.to : null;

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  return {
    user,
    loading,
    decision,
    isAuthorized: decision.status === "allow",
  };
}

interface AuthGuardProps extends AuthGuardOptions {
  children: ReactNode;
  loadingMessage?: string;
}

export function AuthGuard({
  children,
  allowedRoles,
  unauthenticatedRedirect,
  loadingMessage = "Checking access...",
}: AuthGuardProps) {
  const { isAuthorized } = useAuthGuard({
    allowedRoles,
    unauthenticatedRedirect,
  });

  if (!isAuthorized) {
    return <Loading message={loadingMessage} />;
  }

  return <>{children}</>;
}
