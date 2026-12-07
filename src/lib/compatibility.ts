import { cosineSimilarity } from "@/lib/cosine_sim";
import type { GroupMemberWithUser } from "@/types/group";
import type { StudentData } from "@/types/user";

const LIFESTYLE_KEYS: (keyof StudentData["lifestylePreferences"])[] = [
  "smoking",
  "pets",
  "quietHours",
];

/**
 * Normalizes a numeric preference into a comparable range, falling back to 0.5 when unset.
 */
export function normalizePreference(
  val: number | null | undefined,
  min: number,
  max: number
): number {
  if (val === null || val === undefined || Number.isNaN(val)) return 0.5;
  return (val - min) / (max - min);
}

/**
 * Computes normalized [0, 1] roommate compatibility between two students using cosine similarity.
 */
export function calculateStudentCompatibility(
  currentUser: StudentData,
  member: StudentData
): number {
  const userBudget = currentUser.housingPreferences?.maxBudget ?? 0;
  const memberBudget = member.housingPreferences?.maxBudget ?? 0;
  const userLease = currentUser.housingPreferences?.leaseDuration;
  const memberLease = member.housingPreferences?.leaseDuration;

  const userVec = [
    normalizePreference(userBudget, 100, 10000),
    normalizePreference(userLease, 1, 36),
  ];
  const memberVec = [
    normalizePreference(memberBudget, 100, 10000),
    normalizePreference(memberLease, 1, 36),
  ];

  const lifestyleMatches = LIFESTYLE_KEYS.map((key) =>
    currentUser.lifestylePreferences[key] === member.lifestylePreferences[key]
      ? 1
      : 0
  );

  const combinedUserVec = [...userVec, ...lifestyleMatches];
  const combinedMemberVec = [...memberVec, ...lifestyleMatches];
  const sim = cosineSimilarity(combinedUserVec, combinedMemberVec);
  return (sim + 1) / 2;
}

/**
 * Averages student compatibility scores across all student members in a group.
 */
export function calculateGroupCompatibility(
  currentUser: StudentData,
  members: GroupMemberWithUser[]
): number {
  const memberSimilarities = members
    .filter((m) => m.user.role === "student")
    .map((m) =>
      calculateStudentCompatibility(currentUser, m.user as StudentData)
    );

  if (memberSimilarities.length === 0) return 0;
  return (
    memberSimilarities.reduce((sum, score) => sum + score, 0) /
    memberSimilarities.length
  );
}

/**
 * Returns a new array of groups annotated with `similarityScore`, sorted descending.
 */
export function rankGroupsByCompatibility<
  T extends { members: GroupMemberWithUser[] },
>(
  currentUser: StudentData,
  groups: T[]
): (T & { similarityScore: number })[] {
  return groups
    .map((group) => ({
      ...group,
      similarityScore: calculateGroupCompatibility(currentUser, group.members),
    }))
    .sort((a, b) => b.similarityScore - a.similarityScore);
}
