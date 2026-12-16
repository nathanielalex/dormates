// services/groupService.ts

import {
  Group,
  GroupData,
  GroupMember,
  GroupMemberWithUser,
  GroupPreferences,
  GroupWithMembers,
  GroupWithMembersAndProperty,
} from "@/types/group";
import { db } from "../firebaseConfig"; // Adjust path to your firebase config
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  runTransaction,
  Timestamp,
  query,
  where,
} from "firebase/firestore";
import { getUserById } from "./users";
import { getProperty } from "./property";

const groupsCollection = collection(db, "groups");

/**
 * Creates a new roommate group and adds the creator as the first member.
 * @param groupData The initial data for the group. `currentSize` and `createdAt` will be set automatically.
 * @returns A promise that resolves to the ID of the new group.
 */
export async function createGroup(
  groupData: Omit<GroupData, "createdAt">
): Promise<string> {
  const newGroupData: GroupData = {
    ...groupData,
    createdAt: Timestamp.now(),
  };

  // Create the main group document
  const groupDocRef = await addDoc(groupsCollection, newGroupData);

  // Add the creator to the 'members' subcollection
  const memberDocRef = doc(
    db,
    "groups",
    groupDocRef.id,
    "members",
    groupData.creatorId
  );
  await setDoc(memberDocRef, {
    joinedAt: Timestamp.now(),
    applyConsent: false, //UPDATE
  });

  return groupDocRef.id;
}

/**
 * Fetches a single group by its ID.
 * @param groupId The unique ID of the group document.
 * @returns A promise that resolves to a Group object, or null if not found.
 */
export async function fetchGroupById(groupId: string): Promise<Group | null> {
  const docRef = doc(db, "groups", groupId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...(docSnap.data() as GroupData) };
  } else {
    console.warn(`No group found with id: ${groupId}`);
    return null;
  }
}

/**
 * Adds a user to a group using a transaction to ensure data consistency.
 * @param groupId The ID of the group to join.
 * @param userId The ID of the user joining.
 * @returns A promise that resolves on success or rejects if the group is full.
 */
// export async function joinGroup(
//   groupId: string,
//   userId: string
// ): Promise<void> {
//   const groupDocRef = doc(db, "groups", groupId);
//   const memberDocRef = doc(db, "groups", groupId, "members", userId);

//   await runTransaction(db, async (transaction) => {
//     const groupDoc = await transaction.get(groupDocRef);
//     if (!groupDoc.exists()) {
//       throw new Error("Group does not exist!");
//     }

//     const groupData = groupDoc.data() as GroupData;
//     if (groupData.currentSize >= groupData.maxSize) {
//       throw new Error("Group is already full!");
//     }

//     // Increment the member count and potentially update the status
//     const newSize = groupData.currentSize + 1;
//     const newStatus = newSize === groupData.maxSize ? "full" : "forming";

//     transaction.update(groupDocRef, {
//       currentSize: newSize,
//       status: newStatus,
//     });

//     // Add the user to the members subcollection
//     transaction.set(memberDocRef, { joinedAt: Timestamp.now() });
//   });
// }

/**
 * Removes a user from a group using a transaction.
 * @param groupId The ID of the group to leave.
 * @param userId The ID of the user leaving.
 * @returns A promise that resolves on success.
 */
export async function leaveGroup(
  groupId: string,
  userId: string
): Promise<void> {
  const groupDocRef = doc(db, "groups", groupId);
  const memberDocRef = doc(db, "groups", groupId, "members", userId);

  await runTransaction(db, async (transaction) => {
    const groupDoc = await transaction.get(groupDocRef);
    if (!groupDoc.exists()) {
      throw new Error("Group does not exist!");
    }

    // Decrement the member count and update status
    const groupData = groupDoc.data() as GroupData;
    transaction.update(groupDocRef, {
      currentSize: Math.max(0, groupData.currentSize - 1),
      status: "forming", // A group is no longer full if someone leaves
    });

    // Remove the user from the members subcollection
    transaction.delete(memberDocRef);
  });
}

/**
 * Updates a group's description, maxSize, and preferences using a transaction.
 */
export async function updateGroup(
  groupId: string,
  updates: {
    description: string;
    maxSize: number;
    preferences: GroupPreferences;
  }
): Promise<void> {
  const groupDocRef = doc(db, "groups", groupId);

  await runTransaction(db, async (transaction) => {
    const groupDoc = await transaction.get(groupDocRef);
    if (!groupDoc.exists()) {
      throw new Error("Group does not exist!");
    }

    const groupData = groupDoc.data() as GroupData;
    if (updates.maxSize < groupData.currentSize) {
      throw new Error(
        "Max group size cannot be smaller than current member count."
      );
    }

    const status =
      groupData.status === "applied"
        ? "applied"
        : groupData.currentSize >= updates.maxSize
          ? "full"
          : "forming";

    transaction.update(groupDocRef, {
      description: updates.description.trim(),
      maxSize: updates.maxSize,
      preferences: updates.preferences,
      status,
    });
  });
}

/**
 * Fetches all members of a specific group.
 * @param groupId The ID of the group.
 * @returns A promise that resolves to an array of GroupMember objects.
 */
export async function fetchGroupMembers(
  groupId: string
): Promise<GroupMember[]> {
  const membersCollectionRef = collection(db, "groups", groupId, "members");
  const snapshot = await getDocs(membersCollectionRef);

  if (snapshot.empty) {
    return [];
  }

  // return snapshot.docs.map((doc) => ({
  //   userId: doc.id,
  //   ...(doc.data() as { joinedAt: Timestamp }),
  // }));
  //update
  return snapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data() as {
      joinedAt: Timestamp;
      applyConsent?: boolean;
    };

    return {
      userId: docSnapshot.id,
      joinedAt: data.joinedAt,
      applyConsent: data.applyConsent ?? false, // NEW: safe fallback
    };
  });
}

export async function fetchGroupAndMembersById(
  groupId: string
): Promise<GroupWithMembers | null> {
  const docRef = doc(db, "groups", groupId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    console.warn(`No group found with id: ${groupId}`);
    return null;
  }

  // Fetch group data
  const groupData = { id: docSnap.id, ...(docSnap.data() as GroupData) };

  // Fetch members
  const membersCollectionRef = collection(db, "groups", groupId, "members");
  const membersSnapshot = await getDocs(membersCollectionRef);

  // Fetch user data for each member in parallel
  const membersWithUserPromises: Promise<GroupMemberWithUser | null>[] =
    membersSnapshot.docs.map(async (memberDoc) => {
      //update
      const data = memberDoc.data() as {
        joinedAt: Timestamp;
        applyConsent?: boolean; // may be missing in old docs
      };

      const memberData: GroupMember = {
        userId: memberDoc.id,
        joinedAt: data.joinedAt,
        applyConsent: data.applyConsent ?? false, // DEFAULT VALUE
      };

      const user = await getUserById(memberData.userId);
      if (!user) return null; // handle missing user gracefully
      return {
        ...memberData,
        user,
      };
    });

  const membersWithUser = (await Promise.all(membersWithUserPromises)).filter(
    (m): m is GroupMemberWithUser => m !== null
  );

  return {
    ...groupData,
    members: membersWithUser,
  };
}

export async function fetchGroupAndMembersByPropertyId(
  propertyId: string
): Promise<GroupWithMembersAndProperty[]> {
  // Step 1: Query all groups with the matching propertyId
  const groupsRef = collection(db, "groups");
  const q = query(groupsRef, where("propertyId", "==", propertyId));
  const groupsSnapshot = await getDocs(q);

  // Step 2: For each group, fetch members and user info
  const groupsWithMembersPromises = groupsSnapshot.docs.map(
    async (groupDoc) => {
      const groupData: Group = {
        id: groupDoc.id,
        ...(groupDoc.data() as GroupData),
      };

      // Reference to members subcollection
      const membersRef = collection(db, "groups", groupDoc.id, "members");
      const membersSnapshot = await getDocs(membersRef);

      const property = await getProperty(groupData.propertyId);
      if (!property) return null;

      // Step 3: For each member, fetch user data
      const membersWithUserPromises = membersSnapshot.docs.map(
        async (memberDoc) => {
          //update
          const data = memberDoc.data() as {
            joinedAt: Timestamp;
            applyConsent?: boolean; // may be missing in old docs
          };

          const memberData: GroupMember = {
            userId: memberDoc.id,
            joinedAt: data.joinedAt,
            applyConsent: data.applyConsent ?? false, // DEFAULT VALUE
          };

          // const memberData: GroupMember = {
          //   userId: memberDoc.id,
          //   ...(memberDoc.data() as { joinedAt: Timestamp }),
          // };

          const user = await getUserById(memberData.userId);
          if (!user) return null;

          return {
            ...memberData,
            user,
          };
        }
      );

      const membersWithUser = (
        await Promise.all(membersWithUserPromises)
      ).filter((m): m is GroupMemberWithUser => m !== null);

      return {
        ...groupData,
        members: membersWithUser,
        property,
      };
    }
  );

  const groupsWithMembers = await Promise.all(groupsWithMembersPromises);

  return groupsWithMembers.filter(
    (g): g is GroupWithMembersAndProperty => g !== null
  );
}

export async function fetchGroupAndMembersByCreatorId(
  creatorId: string
): Promise<GroupWithMembersAndProperty[]> {
  // Step 1: Query all groups with the matching propertyId
  const groupsRef = collection(db, "groups");
  const q = query(groupsRef, where("creatorId", "==", creatorId));
  const groupsSnapshot = await getDocs(q);

  // Step 2: For each group, fetch members and user info
  const groupsWithMembersPromises = groupsSnapshot.docs.map(
    async (groupDoc) => {
      const groupData: Group = {
        id: groupDoc.id,
        ...(groupDoc.data() as GroupData),
      };

      // Reference to members subcollection
      const membersRef = collection(db, "groups", groupDoc.id, "members");
      const membersSnapshot = await getDocs(membersRef);

      const property = await getProperty(groupData.propertyId);
      if (!property) return null;

      // Step 3: For each member, fetch user data
      const membersWithUserPromises = membersSnapshot.docs.map(
        async (memberDoc) => {
          //update new field
          const data = memberDoc.data() as {
            joinedAt: Timestamp;
            applyConsent?: boolean; // may be missing in old docs
          };

          const memberData: GroupMember = {
            userId: memberDoc.id,
            joinedAt: data.joinedAt,
            applyConsent: data.applyConsent ?? false, // DEFAULT VALUE
          };

          const user = await getUserById(memberData.userId);
          if (!user) return null;

          return {
            ...memberData,
            user,
          };
        }
      );

      const membersWithUser = (
        await Promise.all(membersWithUserPromises)
      ).filter((m): m is GroupMemberWithUser => m !== null);

      return {
        ...groupData,
        members: membersWithUser,
        property,
      };
    }
  );

  const groupsWithMembers = await Promise.all(groupsWithMembersPromises);

  return groupsWithMembers.filter(
    (g): g is GroupWithMembersAndProperty => g !== null
  );
}

/**
 * Fetches all groups where a user is a member.
 * @param userId The ID of the user.
 * @returns A promise that resolves to an array of groups with members and property info.
 */
export async function fetchGroupsByUserId(
  userId: string
): Promise<GroupWithMembersAndProperty[]> {
  // Step 1: Get all groups
  const groupsRef = collection(db, "groups");
  const groupsSnapshot = await getDocs(groupsRef);

  // Step 2: Filter groups where the user is a member
  const groupsWithMembersPromises = groupsSnapshot.docs.map(
    async (groupDoc) => {
      const groupData: Group = {
        id: groupDoc.id,
        ...(groupDoc.data() as GroupData),
      };

      // Check if user is a member of this group
      const memberDocRef = doc(db, "groups", groupDoc.id, "members", userId);
      const memberDoc = await getDoc(memberDocRef);

      if (!memberDoc.exists()) {
        return null; // User is not a member of this group
      }

      // Reference to members subcollection
      const membersRef = collection(db, "groups", groupDoc.id, "members");
      const membersSnapshot = await getDocs(membersRef);

      const property = await getProperty(groupData.propertyId);
      if (!property) return null;

      // Step 3: For each member, fetch user data
      const membersWithUserPromises = membersSnapshot.docs.map(
        async (memberDoc) => {
          //update new field
          const data = memberDoc.data() as {
            joinedAt: Timestamp;
            applyConsent?: boolean; // may be missing in old docs
          };

          const memberData: GroupMember = {
            userId: memberDoc.id,
            joinedAt: data.joinedAt,
            applyConsent: data.applyConsent ?? false, // DEFAULT VALUE
          };

          const user = await getUserById(memberData.userId);
          if (!user) return null;

          return {
            ...memberData,
            user,
          };
        }
      );

      const membersWithUser = (
        await Promise.all(membersWithUserPromises)
      ).filter((m): m is GroupMemberWithUser => m !== null);

      return {
        ...groupData,
        members: membersWithUser,
        property,
      };
    }
  );

  const groupsWithMembers = await Promise.all(groupsWithMembersPromises);

  return groupsWithMembers.filter(
    (g): g is GroupWithMembersAndProperty => g !== null
  );
}

/**
 * Accepts an applicant into a group, adding them to the members subcollection
 * and updating the group's size. This is intended to be called when a group
 * leader approves an application.
 * @param groupId The ID of the group the applicant is joining.
 * @param applicantId The ID of the user (applicant) to add to the group.
 * @returns A promise that resolves on successful addition, or rejects if the group is full or doesn't exist.
 */
export async function acceptApplicantIntoGroup(
  groupId: string,
  applicantId: string
): Promise<void> {
  const groupDocRef = doc(db, "groups", groupId);
  const memberDocRef = doc(db, "groups", groupId, "members", applicantId);

  // Use a transaction to ensure that reading and writing data is an atomic operation,
  // preventing race conditions where two users might join at the same time.
  await runTransaction(db, async (transaction) => {
    const groupDoc = await transaction.get(groupDocRef);
    if (!groupDoc.exists()) {
      throw new Error("Group does not exist!");
    }

    const groupData = groupDoc.data() as GroupData;
    if (groupData.currentSize >= groupData.maxSize) {
      throw new Error("Cannot add member: Group is already full!");
    }

    // 1. Update the main group document
    const newSize = groupData.currentSize + 1;
    const newStatus = newSize === groupData.maxSize ? "full" : "forming";

    transaction.update(groupDocRef, {
      currentSize: newSize,
      status: newStatus,
    });

    // 2. Add the new member document to the 'members' subcollection.
    // Firestore automatically creates the subcollection if it's the first member.
    
    //update
    // transaction.set(memberDocRef, { joinedAt: Timestamp.now() });
    transaction.set(memberDocRef, {
      joinedAt: Timestamp.now(),
      applyConsent: false, //update
    });
  });
}

export async function consentApplicant(
  groupId: string,
  applicantId: string
): Promise<void> {
  const memberDocRef = doc(db, "groups", groupId, "members", applicantId);

  await runTransaction(db, async (transaction) => {
    const memberDoc = await transaction.get(memberDocRef);

    if (!memberDoc.exists()) {
      throw new Error("Applicant does not exist in this group!");
    }

    // Update applyConsent to true
    transaction.update(memberDocRef, {
      applyConsent: true,
    });
  });
}