"use client";

import { useEffect } from "react";
import { useSetAtom } from "jotai";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { userAtom, loadingAtom, authInitializedAtom } from "@/store/atoms";
import { User } from "@/types/user.types";

export default function AuthWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const setUser = useSetAtom(userAtom);
  const setLoading = useSetAtom(loadingAtom);
  const setAuthInitialized = useSetAtom(authInitializedAtom);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch extended user data from Firestore if needed
        let extendedData = {};
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            extendedData = userDoc.data();
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }

        const userData: User = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          ...extendedData,
        };

        setUser(userData);
      } else {
        setUser(null);
      }
      setLoading(false);
      setAuthInitialized(true);
    });

    return () => unsubscribe();
  }, [setUser, setLoading, setAuthInitialized]);

  return <>{children}</>;
}
