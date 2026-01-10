"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut, updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { LogOut, Save, Edit2 } from "lucide-react";
import Image from "next/image";

// Predefined Avatars (Google URLs or placeholders)
const AVATARS = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDDZ1Pp270umxhXhfUP9BXjMC272BUVux7nZOdgb1dklGnqJeXbiMvPOanv4RNtK_WlILLHBgxv3RYHjFj-B2emQD361KdoA4GyvhLYfJHLUiWgB0GLO-YQZCrqtMPxllZVYJE-omuO4U1ID8wkt09Unk1KkXCwVwXQQUoSZPqsfVEDxwWYlBowmDJIpzQtwqJ3YFBTc-C3xepLe22_3q_OaYnRojgB4rR064bMxrioUG08c_3aPYrY0pC5nXJb9akZonxUj9qGzg",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB2slCiPQBiWCVxs-5z1rOkZf9h8VVXOuKpb2wp-9rszAyemfy_KXZPmK3q5tls6lXODXXU7gP6HAB9Y3nFziyBa8-AHnTR7oIztercmnTFzD7aAP8Exl-ZlTrEM21g0TzkUFlGQGHE5xZY8D_aOWW4zdWZsVE47qCJmtPeodJR3y9hXmrRj6uaw7DfQ-iaOhmDFpNWhos8z18Iqp56G-GgHdlFz--upzrmnGO5dPxf6RQQw_Dmb3YTVmTc-F_n5K3WfA6jcm4aOA",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAqb8pph8hVlpRG5Fb-EtFOmfLMHIXbDi7a6GlVq-eb8sC_Bf8KRDVXLVXFwbCF-4NXPyUBOlUji4z1ukEe3OuAqnZ2Za9YnZF1CxwXJO5JA439XjBcQWSpyJUosBuANVeQ9zN2J124odkUFr5kf224IBg_-_PoGAEVnkvOmdhCQZcq6NEGuQcNB8wP2ziwJiNDA5NLpgsikixADhfqdXlUloyb5OOeStemjxFi4vn1vKROcaacATCkaZxp8yQ0UTQTVvptLNyW3A",
];

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Form State
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [photoURL, setPhotoURL] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        router.push("/login");
        return;
      }
      setUser(u);
      setDisplayName(u.displayName || "");
      setPhotoURL(u.photoURL || AVATARS[0]);

      // Fetch extended profile (bio)
      try {
        const docRef = doc(db, "users", u.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setBio(snap.data().bio || "");
          if (snap.data().photoURL) setPhotoURL(snap.data().photoURL);
        }
      } catch (e) {
        console.error(e);
      }

      setLoading(false);
    });
    return () => unsub();
  }, [router]);

  const handleSave = async () => {
    if (!user) return;
    try {
      setLoading(true);
      // Update Auth Profile
      await updateProfile(user, { displayName, photoURL });

      // Update Firestore
      const docRef = doc(db, "users", user.uid);
      await setDoc(
        docRef,
        {
          displayName,
          photoURL,
          bio,
          email: user.email,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  if (loading)
    return (
      <div className="p-8">
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-2xl pb-24">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Profile</h1>
        <Button
          variant="ghost"
          className="text-red-500 hover:text-red-600 hover:bg-red-50"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">Personal Information</CardTitle>
              <CardDescription>Manage your public profile</CardDescription>
            </div>
            {!isEditing && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                <Edit2 className="w-3 h-3 mr-2" /> Edit
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-4">
            <Avatar className="w-24 h-24 border-4 border-slate-100 dark:border-slate-800">
              <AvatarImage src={photoURL} />
              <AvatarFallback className="text-2xl">
                {displayName?.[0]}
              </AvatarFallback>
            </Avatar>

            {isEditing && (
              <div className="flex gap-2">
                {AVATARS.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setPhotoURL(url)}
                    className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all ${
                      photoURL === url
                        ? "border-blue-500 scale-110"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={url}
                      height={100}
                      width={100}
                      alt={`Avatar ${i}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Display Name</Label>
              {isEditing ? (
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Name"
                />
              ) : (
                <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 font-medium">
                  {displayName || "Not set"}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 text-muted-foreground">
                {user?.email}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Bio</Label>
              {isEditing ? (
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  className="h-24 resize-none"
                />
              ) : (
                <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 text-sm min-h-15 whitespace-pre-wrap">
                  {bio || "No bio yet."}
                </div>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-3 pt-4 justify-end">
              <Button variant="ghost" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
