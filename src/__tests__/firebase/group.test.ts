import { describe, expect, it, vi } from "vitest";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  getDoc,
  getDocs,
  query,
  runTransaction,
  setDoc,
  Timestamp,
  where,
  type DocumentReference,
  type DocumentSnapshot,
  type QuerySnapshot,
  type Transaction,
} from "firebase/firestore";
import {
  acceptApplicantIntoGroup,
  consentApplicant,
  createGroup,
  fetchGroupsByUserId,
  leaveGroup,
  updateGroup,
} from "@/firebase/services/group";
import { getProperty } from "@/firebase/services/property";
import { getUserById } from "@/firebase/services/users";
import type { Property } from "@/types/property";
import type { StudentData } from "@/types/user";

const { mockTimestamp } = vi.hoisted(() => ({
  mockTimestamp: { seconds: 1700000000, nanoseconds: 0 },
}));

vi.mock("@/firebase/firebaseConfig", () => ({
  db: { __mock: "db" },
  auth: {},
}));

vi.mock("@/firebase/services/users", () => ({
  getUserById: vi.fn(),
}));

vi.mock("@/firebase/services/property", () => ({
  getProperty: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db: unknown, ...segments: string[]) => ({
    __type: "collection",
    path: segments.join("/"),
  })),
  doc: vi.fn((_db: unknown, ...segments: string[]) => ({
    __type: "doc",
    path: segments.join("/"),
    id: segments[segments.length - 1],
  })),
  addDoc: vi.fn(),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  setDoc: vi.fn(),
  runTransaction: vi.fn(),
  query: vi.fn((ref: unknown, ...constraints: unknown[]) => ({
    __type: "query",
    ref,
    constraints,
  })),
  where: vi.fn((field: string, op: string, value: unknown) => ({
    __type: "where",
    field,
    op,
    value,
  })),
  arrayUnion: vi.fn((...elements: unknown[]) => ({
    __type: "arrayUnion",
    elements,
  })),
  arrayRemove: vi.fn((...elements: unknown[]) => ({
    __type: "arrayRemove",
    elements,
  })),
  Timestamp: {
    now: vi.fn(() => mockTimestamp),
  },
}));

function makeDocSnap(
  exists: boolean,
  data?: Record<string, unknown>,
  id = "doc-id"
): DocumentSnapshot {
  return {
    id,
    exists: () => exists,
    data: () => data,
  } as unknown as DocumentSnapshot;
}

function makeQuerySnap(
  docs: Array<{ id: string; data: Record<string, unknown> }>
): QuerySnapshot {
  return {
    empty: docs.length === 0,
    docs: docs.map((d) => ({
      id: d.id,
      data: () => d.data,
    })),
  } as unknown as QuerySnapshot;
}

function makeTransactionMock(
  getImpl: (ref: { path: string }) => Promise<DocumentSnapshot>
) {
  const tx = {
    get: vi.fn(getImpl),
    update: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  };
  vi.mocked(runTransaction).mockImplementationOnce(
    async (_db, callback) => callback(tx as unknown as Transaction)
  );
  return tx;
}

describe("firebase/services/group", () => {
  describe("createGroup", () => {
    it("creates the group document and adds the creator to members subcollection with applyConsent false", async () => {
      vi.mocked(addDoc).mockResolvedValueOnce({
        id: "group-1",
      } as unknown as DocumentReference);
      vi.mocked(setDoc).mockResolvedValueOnce();

      const groupId = await createGroup({
        propertyId: "prop-1",
        creatorId: "user-1",
        groupName: "Quiet Scholars",
        maxSize: 3,
        currentSize: 1,
        description: "Looking for roommates",
        status: "forming",
        preferences: {
          gender: "Any",
          smoking: "No",
          pets: "No",
        },
      });

      expect(groupId).toBe("group-1");
      expect(addDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups" }),
        expect.objectContaining({
          propertyId: "prop-1",
          creatorId: "user-1",
          memberIds: ["user-1"],
          createdAt: mockTimestamp,
        })
      );
      expect(setDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1/members/user-1" }),
        {
          joinedAt: mockTimestamp,
          applyConsent: false,
        }
      );
    });
  });

  describe("acceptApplicantIntoGroup", () => {
    it("increments currentSize, keeps status forming when below maxSize, and creates member doc", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 1, maxSize: 3, status: "forming" })
      );

      await acceptApplicantIntoGroup("group-1", "applicant-2");

      expect(tx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1" }),
        {
          currentSize: 2,
          status: "forming",
          memberIds: arrayUnion("applicant-2"),
        }
      );
      expect(tx.set).toHaveBeenCalledWith(
        expect.objectContaining({
          path: "groups/group-1/members/applicant-2",
        }),
        { joinedAt: mockTimestamp, applyConsent: false }
      );
    });

    it("transitions group status to full when newSize equals maxSize", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 2, maxSize: 3, status: "forming" })
      );

      await acceptApplicantIntoGroup("group-1", "applicant-3");

      expect(tx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1" }),
        {
          currentSize: 3,
          status: "full",
          memberIds: arrayUnion("applicant-3"),
        }
      );
    });

    it("rejects when group does not exist", async () => {
      makeTransactionMock(async () => makeDocSnap(false));

      await expect(
        acceptApplicantIntoGroup("missing-group", "applicant-2")
      ).rejects.toThrow("Group does not exist!");
    });

    it("rejects when group is already full", async () => {
      makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 3, maxSize: 3, status: "full" })
      );

      await expect(
        acceptApplicantIntoGroup("group-1", "applicant-4")
      ).rejects.toThrow("Cannot add member: Group is already full!");
    });
  });

  describe("leaveGroup", () => {
    it("decrements currentSize, resets status to forming, and deletes member doc", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 3, maxSize: 3, status: "full" })
      );

      await leaveGroup("group-1", "user-2");

      expect(tx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1" }),
        {
          currentSize: 2,
          status: "forming",
          memberIds: arrayRemove("user-2"),
        }
      );
      expect(tx.delete).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1/members/user-2" })
      );
    });

    it("rejects when group does not exist", async () => {
      makeTransactionMock(async () => makeDocSnap(false));

      await expect(leaveGroup("missing-group", "user-2")).rejects.toThrow(
        "Group does not exist!"
      );
    });
  });

  describe("updateGroup", () => {
    it("updates fields and transitions forming -> full when maxSize equals currentSize", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 2, maxSize: 4, status: "forming" })
      );

      await updateGroup("group-1", {
        description: "  Updated description  ",
        maxSize: 2,
        preferences: { gender: "Female", smoking: "No", pets: "Yes" },
      });

      expect(tx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1" }),
        {
          description: "Updated description",
          maxSize: 2,
          preferences: { gender: "Female", smoking: "No", pets: "Yes" },
          status: "full",
        }
      );
    });

    it("transitions full -> forming when maxSize increases above currentSize", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 2, maxSize: 2, status: "full" })
      );

      await updateGroup("group-1", {
        description: "More room",
        maxSize: 3,
        preferences: { gender: "Any", smoking: "No", pets: "No" },
      });

      expect(tx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1" }),
        expect.objectContaining({ maxSize: 3, status: "forming" })
      );
    });

    it("preserves applied status even when maxSize changes", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 2, maxSize: 2, status: "applied" })
      );

      await updateGroup("group-1", {
        description: "Still applied",
        maxSize: 4,
        preferences: { gender: "Any", smoking: "No", pets: "No" },
      });

      expect(tx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1" }),
        expect.objectContaining({ maxSize: 4, status: "applied" })
      );
    });

    it("rejects when group does not exist", async () => {
      makeTransactionMock(async () => makeDocSnap(false));

      await expect(
        updateGroup("missing", {
          description: "Desc",
          maxSize: 2,
          preferences: { gender: "Any", smoking: "No", pets: "No" },
        })
      ).rejects.toThrow("Group does not exist!");
    });

    it("rejects when maxSize is smaller than currentSize", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { currentSize: 3, maxSize: 4, status: "forming" })
      );

      await expect(
        updateGroup("group-1", {
          description: "Too small",
          maxSize: 2,
          preferences: { gender: "Any", smoking: "No", pets: "No" },
        })
      ).rejects.toThrow(
        "Max group size cannot be smaller than current member count."
      );
      expect(tx.update).not.toHaveBeenCalled();
    });
  });

  describe("consentApplicant", () => {
    it("sets applyConsent to true on the member document", async () => {
      const tx = makeTransactionMock(async () =>
        makeDocSnap(true, { joinedAt: mockTimestamp, applyConsent: false })
      );

      await consentApplicant("group-1", "user-2");

      expect(tx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-1/members/user-2" }),
        { applyConsent: true }
      );
    });

    it("rejects when applicant is not a member of the group", async () => {
      makeTransactionMock(async () => makeDocSnap(false));

      await expect(consentApplicant("group-1", "outsider")).rejects.toThrow(
        "Applicant does not exist in this group!"
      );
    });
  });

  describe("fetchGroupsByUserId", () => {
    it("returns only groups where user is a member and property exists, hydrating members with applyConsent fallback", async () => {
      const groupBase = {
        creatorId: "user-1",
        groupName: "Group One",
        maxSize: 3,
        currentSize: 2,
        description: "Desc",
        status: "forming",
        createdAt: mockTimestamp as unknown as Timestamp,
        preferences: { gender: "Any", smoking: "No", pets: "No" },
      };

      vi.mocked(getDocs)
        // Filtered query for groups containing user-1
        .mockResolvedValueOnce(
          makeQuerySnap([
            {
              id: "g-member",
              data: {
                ...groupBase,
                propertyId: "prop-1",
                memberIds: ["user-1", "ghost-user"],
              },
            },
            {
              id: "g-missing-prop",
              data: {
                ...groupBase,
                propertyId: "prop-missing",
                memberIds: ["user-1"],
              },
            },
          ])
        )
        // Members subcollection for g-member
        .mockResolvedValueOnce(
          makeQuerySnap([
            { id: "user-1", data: { joinedAt: mockTimestamp } }, // applyConsent missing -> defaults to false
            { id: "ghost-user", data: { joinedAt: mockTimestamp } }, // getUserById returns null -> filtered out
          ])
        )
        // Members subcollection for g-missing-prop
        .mockResolvedValueOnce(
          makeQuerySnap([
            {
              id: "user-1",
              data: { joinedAt: mockTimestamp, applyConsent: true },
            },
          ])
        );

      const mockProperty = { id: "prop-1", title: "Cozy Apt" } as Property;
      vi.mocked(getProperty).mockImplementation(async (propId) =>
        propId === "prop-1" ? mockProperty : null
      );

      const mockUser = {
        id: "user-1",
        role: "student",
        name: "Alice",
      } as StudentData & { id: string };
      vi.mocked(getUserById).mockImplementation(async (uid) =>
        uid === "user-1" ? mockUser : null
      );

      const result = await fetchGroupsByUserId("user-1");

      expect(getDoc).not.toHaveBeenCalled();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("g-member");
      expect(result[0].property).toBe(mockProperty);
      expect(result[0].members).toEqual([
        {
          userId: "user-1",
          joinedAt: mockTimestamp,
          applyConsent: false,
          user: mockUser,
        },
      ]);
    });

    it("queries groups using where('memberIds', 'array-contains', userId) instead of scanning all groups", async () => {
      vi.mocked(getDocs).mockResolvedValueOnce(makeQuerySnap([]));

      const result = await fetchGroupsByUserId("user-1");

      expect(result).toEqual([]);
      expect(where).toHaveBeenCalledWith(
        "memberIds",
        "array-contains",
        "user-1"
      );
      expect(query).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups" }),
        expect.objectContaining({
          __type: "where",
          field: "memberIds",
          op: "array-contains",
          value: "user-1",
        })
      );
      expect(getDocs).toHaveBeenCalledTimes(1);
      expect(getDocs).toHaveBeenCalledWith(
        expect.objectContaining({
          __type: "query",
          ref: expect.objectContaining({ path: "groups" }),
          constraints: [
            {
              __type: "where",
              field: "memberIds",
              op: "array-contains",
              value: "user-1",
            },
          ],
        })
      );
      expect(getDoc).not.toHaveBeenCalled();
    });

    it("keeps memberIds array in sync across createGroup, acceptApplicantIntoGroup, and leaveGroup", async () => {
      vi.mocked(addDoc).mockResolvedValueOnce({
        id: "group-sync",
      } as unknown as DocumentReference);
      vi.mocked(setDoc).mockResolvedValueOnce();

      await createGroup({
        propertyId: "prop-1",
        creatorId: "user-1",
        groupName: "Sync Group",
        maxSize: 3,
        currentSize: 1,
        description: "Testing memberIds sync",
        status: "forming",
        preferences: { gender: "Any", smoking: "No", pets: "No" },
      });

      expect(addDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups" }),
        expect.objectContaining({ memberIds: ["user-1"] })
      );

      const acceptTx = makeTransactionMock(async () =>
        makeDocSnap(true, {
          currentSize: 1,
          maxSize: 3,
          status: "forming",
          memberIds: ["user-1"],
        })
      );
      await acceptApplicantIntoGroup("group-sync", "user-2");
      expect(acceptTx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-sync" }),
        expect.objectContaining({ memberIds: arrayUnion("user-2") })
      );

      const leaveTx = makeTransactionMock(async () =>
        makeDocSnap(true, {
          currentSize: 2,
          maxSize: 3,
          status: "forming",
          memberIds: ["user-1", "user-2"],
        })
      );
      await leaveGroup("group-sync", "user-2");
      expect(leaveTx.update).toHaveBeenCalledWith(
        expect.objectContaining({ path: "groups/group-sync" }),
        expect.objectContaining({ memberIds: arrayRemove("user-2") })
      );
    });
  });
});
