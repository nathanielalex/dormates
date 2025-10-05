import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import { Property, PropertyData } from "@/types/property";
import { OwnerData } from "@/types/user";

// Firestore collection reference
const propertiesCollection = collection(db, "properties");

// Create a new property
export const createProperty = async (
  propertyData: Omit<PropertyData, "createdAt">
): Promise<Property> => {
  try {
    // Add a timestamp to the property data
    const dataWithTimestamp = {
      ...propertyData,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(propertiesCollection, dataWithTimestamp);

    // Return property with Firestore-generated ID and the timestamp placeholder
    return { ...propertyData, id: docRef.id, createdAt: new Date() };
  } catch (error) {
    throw new Error(`Failed to create property: ${error}`);
  }
};

// Get a single property by ID
export const getProperty = async (id: string): Promise<Property | null> => {
  try {
    const docRef = doc(db, "properties", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Property;
    }
    return null;
  } catch (error) {
    throw new Error(`Failed to get property: ${error}`);
  }
};

// Get all properties
export const getAllProperties = async (): Promise<Property[]> => {
  try {
    const querySnapshot = await getDocs(propertiesCollection);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Property[];
  } catch (error) {
    throw new Error(`Failed to get properties: ${error}`);
  }
};

// Get properties by owner ID
export const getPropertiesByOwner = async (
  ownerId: string
): Promise<Property[]> => {
  try {
    const q = query(propertiesCollection, where("ownerId", "==", ownerId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Property[];
  } catch (error) {
    throw new Error(`Failed to get properties by owner: ${error}`);
  }
};

// Update a property
export const updateProperty = async (
  id: string,
  propertyData: Partial<PropertyData>
): Promise<void> => {
  try {
    const docRef = doc(db, "properties", id);
    await updateDoc(docRef, {
      ...propertyData,
      ...(propertyData.createdAt && {
        createdAt: Timestamp.fromDate(
          propertyData.createdAt instanceof Date
            ? propertyData.createdAt
            : new Date()
        ),
      }),
    });
  } catch (error) {
    throw new Error(`Failed to update property: ${error}`);
  }
};

// Delete a property
export const deleteProperty = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, "properties", id);
    await deleteDoc(docRef);
  } catch (error) {
    throw new Error(`Failed to delete property: ${error}`);
  }
};

export interface PropertyWithOwner extends PropertyData {
  id: string;
  ownerData: OwnerData | null;
}

export const getPropertyWithOwner = async (
  id: string
): Promise<PropertyWithOwner | null> => {
  try {
    const propertyDocRef = doc(db, "properties", id);
    const propertyDocSnap = await getDoc(propertyDocRef);

    if (!propertyDocSnap.exists()) {
      return null;
    }

    const propertyData = propertyDocSnap.data() as PropertyData;
    const ownerId = propertyData.ownerId;

    // Fetch owner data
    const ownerDocRef = doc(db, "users", ownerId);
    const ownerDocSnap = await getDoc(ownerDocRef);

    let ownerData: OwnerData | null = null;
    if (ownerDocSnap.exists()) {
      ownerData = ownerDocSnap.data() as OwnerData;
    }

    return {
      id: propertyDocSnap.id,
      ...propertyData,
      ownerData,
    };
  } catch (error) {
    throw new Error(`Failed to get property: ${error}`);
  }
};