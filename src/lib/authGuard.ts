export type UserRole = "student" | "owner";

export interface AuthGuardUser {
  uid: string;
  role?: UserRole;
}

export interface AuthGuardOptions {
  allowedRoles?: UserRole[];
  unauthenticatedRedirect?: string;
}

export type AuthGuardDecision =
  | { status: "loading" }
  | { status: "redirect"; to: string }
  | { status: "allow" };

export function getDashboardPathForRole(role?: UserRole): string {
  return role === "owner" ? "/owner/dashboard" : "/user/dashboard";
}

export function resolveAuthGuard(
  user: AuthGuardUser | null,
  loading: boolean,
  options: AuthGuardOptions = {}
): AuthGuardDecision {
  if (loading) {
    return { status: "loading" };
  }

  const unauthenticatedRedirect =
    options.unauthenticatedRedirect ??
    (options.allowedRoles?.length === 1 && options.allowedRoles[0] === "owner"
      ? "/owner/login"
      : "/login");

  if (!user) {
    return { status: "redirect", to: unauthenticatedRedirect };
  }

  if (options.allowedRoles && options.allowedRoles.length > 0) {
    if (!user.role || !options.allowedRoles.includes(user.role)) {
      return {
        status: "redirect",
        to: user.role ? getDashboardPathForRole(user.role) : unauthenticatedRedirect,
      };
    }
  }

  return { status: "allow" };
}
