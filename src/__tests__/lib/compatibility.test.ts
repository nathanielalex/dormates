import { Timestamp } from "firebase/firestore";
import { describe, expect, it } from "vitest";
import {
  calculateGroupCompatibility,
  calculateStudentCompatibility,
  normalizePreference,
  rankGroupsByCompatibility,
} from "@/lib/compatibility";
import type { GroupMemberWithUser } from "@/types/group";
import type { OwnerData, StudentData, UserAccount } from "@/types/user";

const mockTimestamp = { seconds: 1700000000, nanoseconds: 0 } as Timestamp;

function makeStudent(
  id: string,
  overrides: Partial<StudentData> = {}
): StudentData & { id: string } {
  return {
    id,
    email: `${id}@example.com`,
    name: `Student ${id}`,
    createdAt: mockTimestamp,
    role: "student",
    university: "Test University",
    major: "CS",
    hometown: "Jakarta",
    housingPreferences: {
      maxBudget: 5000,
      leaseDuration: 12,
      roomType: "Private",
    },
    lifestylePreferences: {
      smoking: "No",
      pets: "No",
      quietHours: "10 PM - 8 AM",
    },
    ...overrides,
  };
}

function makeOwner(id: string): OwnerData & { id: string } {
  return {
    id,
    email: `${id}@example.com`,
    name: `Owner ${id}`,
    createdAt: mockTimestamp,
    role: "owner",
    companyName: "Test Co",
    contactNumber: "123456",
  };
}

function makeMember(user: UserAccount): GroupMemberWithUser {
  return {
    userId: user.id,
    joinedAt: mockTimestamp,
    applyConsent: false,
    user,
  };
}

describe("normalizePreference", () => {
  it("returns 0 at min and 1 at max", () => {
    expect(normalizePreference(100, 100, 10000)).toBe(0);
    expect(normalizePreference(10000, 100, 10000)).toBe(1);
  });

  it("returns 0.5 for null, undefined, and NaN", () => {
    expect(normalizePreference(null, 1, 36)).toBe(0.5);
    expect(normalizePreference(undefined, 1, 36)).toBe(0.5);
    expect(normalizePreference(Number.NaN, 1, 36)).toBe(0.5);
  });
});

describe("calculateStudentCompatibility", () => {
  it("returns 1 for identical student preferences", () => {
    const alice = makeStudent("alice");
    const clone = makeStudent("clone");

    expect(calculateStudentCompatibility(alice, clone)).toBeCloseTo(1, 10);
  });

  it("returns a strictly lower score in [0, 1] for differing preferences", () => {
    const alice = makeStudent("alice");
    const bob = makeStudent("bob", {
      housingPreferences: {
        maxBudget: 100,
        leaseDuration: 36,
        roomType: "Shared",
      },
      lifestylePreferences: {
        smoking: "Yes",
        pets: "Yes",
        quietHours: "Flexible",
      },
    });

    const score = calculateStudentCompatibility(alice, bob);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThan(1);
  });

  it("handles missing or undefined housing numbers without returning NaN", () => {
    const alice = makeStudent("alice");
    const sparse = makeStudent("sparse", {
      housingPreferences: {
        maxBudget: undefined as unknown as number,
        leaseDuration: null as unknown as number,
        roomType: "Private",
      },
    });

    const score = calculateStudentCompatibility(alice, sparse);
    expect(Number.isNaN(score)).toBe(false);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(1);
  });
});

describe("calculateGroupCompatibility", () => {
  it("returns 0 for an empty member list or a group with only owners", () => {
    const alice = makeStudent("alice");
    expect(calculateGroupCompatibility(alice, [])).toBe(0);
    expect(
      calculateGroupCompatibility(alice, [makeMember(makeOwner("owner-1"))])
    ).toBe(0);
  });

  it("averages compatibility across student members while ignoring owners", () => {
    const alice = makeStudent("alice");
    const exactMatch = makeStudent("match");
    const different = makeStudent("diff", {
      housingPreferences: {
        maxBudget: 9500,
        leaseDuration: 30,
        roomType: "Shared",
      },
      lifestylePreferences: {
        smoking: "Yes",
        pets: "Yes",
        quietHours: "Flexible",
      },
    });

    const s1 = calculateStudentCompatibility(alice, exactMatch);
    const s2 = calculateStudentCompatibility(alice, different);
    const groupScore = calculateGroupCompatibility(alice, [
      makeMember(exactMatch),
      makeMember(makeOwner("owner-1")),
      makeMember(different),
    ]);

    expect(groupScore).toBeCloseTo((s1 + s2) / 2, 10);
  });
});

describe("rankGroupsByCompatibility", () => {
  it("sorts groups descending by similarityScore without mutating input order", () => {
    const alice = makeStudent("alice");
    const lowMatch = makeStudent("low", {
      housingPreferences: {
        maxBudget: 9500,
        leaseDuration: 36,
        roomType: "Shared",
      },
      lifestylePreferences: {
        smoking: "Yes",
        pets: "Yes",
        quietHours: "Flexible",
      },
    });
    const highMatch = makeStudent("high");

    const groupLow = { id: "g-low", members: [makeMember(lowMatch)] };
    const groupEmpty = { id: "g-empty", members: [] as GroupMemberWithUser[] };
    const groupHigh = { id: "g-high", members: [makeMember(highMatch)] };

    const original = [groupLow, groupEmpty, groupHigh];
    const ranked = rankGroupsByCompatibility(alice, original);

    expect(original.map((g) => g.id)).toEqual(["g-low", "g-empty", "g-high"]);
    expect(ranked.map((g) => g.id)).toEqual(["g-high", "g-low", "g-empty"]);
    expect(ranked[0].similarityScore).toBeCloseTo(1, 10);
    expect(ranked[1].similarityScore).toBeLessThan(ranked[0].similarityScore);
    expect(ranked[2].similarityScore).toBe(0);
  });
});
