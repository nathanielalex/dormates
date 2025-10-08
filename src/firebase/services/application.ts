// services/applicationService.ts

import { Application, ApplicationData, ApplicationWithUser } from "@/types/application";
import { db } from "../firebaseConfig"; // Adjust path to your firebase config
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  Timestamp,
  DocumentReference,
} from "firebase/firestore";
import { getUserById } from "./users";
import { Property } from "@/types/property";
import { getProperty } from "./property";
const applicationsCollection = collection(db, "applications");

/**
 * Creates a new application document in Firestore.
 * This is called when a group submits their application for a property.
 * @param applicationData The data for the application. `status` and `submittedAt` are set automatically.
 * @returns A promise that resolves to the new document reference.
 */
export async function createApplication(
  applicationData: Omit<
    ApplicationData,
    "status" | "submittedAt" | "reviewedAt" | "rejectionReason"
  >
): Promise<DocumentReference> {
  const newApplicationData: Omit<
    ApplicationData,
    "reviewedAt" | "rejectionReason"
  > = {
    ...applicationData,
    status: "pending",
    submittedAt: Timestamp.now(),
  };

  const newDocRef = await addDoc(applicationsCollection, newApplicationData);
  return newDocRef;
}

/**
 * Updates the status of an application (e.g., to accept or reject it).
 * This is typically performed by a property owner.
 * @param applicationId The ID of the application to update.
 * @param status The new status: 'accepted' or 'rejected'.
 * @param rejectionReason Optional reason, required if status is 'rejected'.
 * @returns A promise that resolves when the update is complete.
 */
export async function updateApplicationStatus(
  applicationId: string,
  status: "accepted" | "rejected",
  // rejectionReason?: string
): Promise<void> {
  const appDocRef = doc(db, "applications", applicationId);

  const updateData: Partial<ApplicationData> = {
    status: status,
    reviewedAt: Timestamp.now(),
  };

  // if (status === "rejected" && rejectionReason) {
  //   updateData.rejectionReason = rejectionReason;
  // }

  await updateDoc(appDocRef, updateData);
}

/**
 * Fetches a single application by its ID.
 * @param applicationId The unique ID of the application document.
 * @returns A promise that resolves to an Application object, or null if not found.
 */
export async function fetchApplicationById(
  applicationId: string
): Promise<Application | null> {
  const docRef = doc(db, "applications", applicationId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...(docSnap.data() as ApplicationData) };
  } else {
    console.warn(`No application found with id: ${applicationId}`);
    return null;
  }
}

/**
 * Fetches all applications submitted to a specific property owner.
 * @param ownerId The ID of the property owner.
 * @returns A promise that resolves to an array of Application objects.
 */
export async function fetchApplicationsForOwner(
  ownerId: string
): Promise<Application[]> {
  const q = query(applicationsCollection, where("ownerId", "==", ownerId));
  const snapshot = await getDocs(q);

  if (snapshot.empty) return [];
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as ApplicationData),
  }));
}

export async function fetchApplicationsForGroup(
  groupId: string
): Promise<ApplicationWithUser[]> {
  const q = query(applicationsCollection, where("groupId", "==", groupId));
  const snapshot = await getDocs(q);

  if (snapshot.empty) return [];

  // Map over the docs and fetch user for each application
  const applicationsWithUsers = await Promise.all(
    snapshot.docs.map(async (doc) => {
      const application = {
        id: doc.id,
        ...(doc.data() as ApplicationData),
      };
      // Fetch user by applicantId
      const user = await getUserById(application.applicantId);
      if (!user) {
        throw new Error(
          `User not found for applicantId: ${application.applicantId}`
        );
      }

      return {
        ...application,
        user,
      };
    })
  );

  return applicationsWithUsers;
}

export async function fetchPropertiesByApplicantId(
  applicantId: string
): Promise<Property[]> {
  const q = query(
    applicationsCollection,
    where("applicantId", "==", applicantId)
  );
  const querySnapshot = await getDocs(q);

  // Use a Set to ensure no duplicate property IDs
  const propertyIds = new Set<string>();

  querySnapshot.forEach((doc) => {
    const data = doc.data() as ApplicationData;
    propertyIds.add(data.propertyId);
  });

  // Fetch full property details for each unique property ID
  const propertyPromises = Array.from(propertyIds).map((propertyId) =>
    getProperty(propertyId)
  );

  const properties = await Promise.all(propertyPromises);

  // Filter out any null results (in case getProperty returns null for invalid IDs)
  return properties.filter(
    (property): property is Property => property !== null
  );
}
