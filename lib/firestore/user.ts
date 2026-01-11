import { db } from "@/lib/firebase";
import { User } from "@/types/user.types";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

/**
 * Creates a user document in Firestore if it doesn't exist.
 * @param uid The user's UID from Firebase Auth.
 * @param email The user's email.
 * @param additionalData Any additional data to save (e.g., displayName, photoURL).
 */
export async function createUserDocument(
  uid: string,
  email: string | null,
  additionalData?: Partial<User>
) {
  if (!uid) return;

  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const { ...otherData } = additionalData || {};

    // Ensure no undefined values are passed to Firestore
    const userData = {
      uid,
      email: email || null,
      createdAt: new Date().toISOString(),
      role: "user",
      ...otherData,
    };

    try {
      // Remove any undefined fields before saving
      const cleanUserData = Object.fromEntries(
        Object.entries(userData).filter(([_, v]) => v !== undefined)
      );

      await setDoc(userRef, cleanUserData);
    } catch (error) {
      console.error("Error creating user document", error);
    }
  }
}
