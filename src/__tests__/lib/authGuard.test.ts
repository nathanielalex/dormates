import { describe, it, expect } from "vitest";
import {
  getDashboardPathForRole,
  resolveAuthGuard,
} from "@/lib/authGuard";

describe("getDashboardPathForRole", () => {
  it("returns /owner/dashboard for owner role", () => {
    expect(getDashboardPathForRole("owner")).toBe("/owner/dashboard");
  });

  it("returns /user/dashboard for student role", () => {
    expect(getDashboardPathForRole("student")).toBe("/user/dashboard");
  });

  it("returns /user/dashboard when role is undefined", () => {
    expect(getDashboardPathForRole(undefined)).toBe("/user/dashboard");
  });
});

describe("resolveAuthGuard", () => {
  it("returns loading while auth state is loading", () => {
    expect(resolveAuthGuard(null, true)).toEqual({ status: "loading" });
    expect(
      resolveAuthGuard({ uid: "u1", role: "student" }, true, {
        allowedRoles: ["student"],
      })
    ).toEqual({ status: "loading" });
  });

  describe("when unauthenticated", () => {
    it("redirects to /login by default", () => {
      expect(resolveAuthGuard(null, false)).toEqual({
        status: "redirect",
        to: "/login",
      });
    });

    it("redirects to /login when allowedRoles is student", () => {
      expect(
        resolveAuthGuard(null, false, { allowedRoles: ["student"] })
      ).toEqual({ status: "redirect", to: "/login" });
    });

    it("redirects to /owner/login when allowedRoles is solely owner", () => {
      expect(
        resolveAuthGuard(null, false, { allowedRoles: ["owner"] })
      ).toEqual({ status: "redirect", to: "/owner/login" });
    });

    it("redirects to /login when multiple roles are allowed", () => {
      expect(
        resolveAuthGuard(null, false, { allowedRoles: ["student", "owner"] })
      ).toEqual({ status: "redirect", to: "/login" });
    });

    it("honors custom unauthenticatedRedirect", () => {
      expect(
        resolveAuthGuard(null, false, {
          allowedRoles: ["owner"],
          unauthenticatedRedirect: "/custom-login",
        })
      ).toEqual({ status: "redirect", to: "/custom-login" });
    });
  });

  describe("when authenticated with matching role or no restriction", () => {
    it("allows student on unrestricted route", () => {
      expect(resolveAuthGuard({ uid: "s1", role: "student" }, false)).toEqual({
        status: "allow",
      });
    });

    it("allows owner on unrestricted route", () => {
      expect(resolveAuthGuard({ uid: "o1", role: "owner" }, false)).toEqual({
        status: "allow",
      });
    });

    it("allows partial user without role on unrestricted route", () => {
      expect(resolveAuthGuard({ uid: "u1" }, false)).toEqual({
        status: "allow",
      });
    });

    it("allows student on student-only route", () => {
      expect(
        resolveAuthGuard({ uid: "s1", role: "student" }, false, {
          allowedRoles: ["student"],
        })
      ).toEqual({ status: "allow" });
    });

    it("allows owner on owner-only route", () => {
      expect(
        resolveAuthGuard({ uid: "o1", role: "owner" }, false, {
          allowedRoles: ["owner"],
        })
      ).toEqual({ status: "allow" });
    });
  });

  describe("when authenticated with wrong or missing role on restricted route", () => {
    it("redirects student away from owner-only route to /user/dashboard", () => {
      expect(
        resolveAuthGuard({ uid: "s1", role: "student" }, false, {
          allowedRoles: ["owner"],
        })
      ).toEqual({ status: "redirect", to: "/user/dashboard" });
    });

    it("redirects owner away from student-only route to /owner/dashboard", () => {
      expect(
        resolveAuthGuard({ uid: "o1", role: "owner" }, false, {
          allowedRoles: ["student"],
        })
      ).toEqual({ status: "redirect", to: "/owner/dashboard" });
    });

    it("redirects partial user without role on owner-only route to /owner/login", () => {
      expect(
        resolveAuthGuard({ uid: "u1" }, false, { allowedRoles: ["owner"] })
      ).toEqual({ status: "redirect", to: "/owner/login" });
    });

    it("redirects partial user without role on student-only route to /login", () => {
      expect(
        resolveAuthGuard({ uid: "u1" }, false, { allowedRoles: ["student"] })
      ).toEqual({ status: "redirect", to: "/login" });
    });
  });
});
