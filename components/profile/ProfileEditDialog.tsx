"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { toast } from "sonner";
import { AvatarDialog } from "./AvatarDialog";
import Image from "next/image";

interface ProfileEditDialogProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
}

export function ProfileEditDialog({
  user,
  open,
  onOpenChange,
  onUpdate,
}: ProfileEditDialogProps) {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [currentPhotoURL, setCurrentPhotoURL] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.displayName || "");
      setCurrentPhotoURL(user.photoURL || "");
      // Fetch bio from firestore if not passed in user object (assuming user object might be from Auth)
      // Ideally user object passed here should have firestore data too.
      // We will handle bio update if it comes from props, otherwise we might rely on the parent to pass it.
      // For now, let's assume parent passes users firestore data mixed in or we accept it might be empty initially.
      setBio(user.bio || "");
    }
  }, [user, open]);

  const handleSave = async () => {
    setLoading(true);
    try {
      if (!auth.currentUser) return;

      // Update Auth Profile
      if (
        name !== auth.currentUser.displayName ||
        currentPhotoURL !== auth.currentUser.photoURL
      ) {
        await updateProfile(auth.currentUser, {
          displayName: name,
          photoURL: currentPhotoURL,
        });
      }

      // Update Firestore
      const userRef = doc(db, "users", auth.currentUser.uid);

      // Check if doc exists to decide set (merge) vs update
      // But updateDoc fails if doc doesn't exist. safest is setDoc with merge.
      await setDoc(
        userRef,
        {
          displayName: name,
          photoURL: currentPhotoURL,
          bio: bio,
        },
        { merge: true }
      );

      toast.success("Profile updated successfully!");
      onUpdate();
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-106.25 bg-[#111111] border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative size-24 rounded-full overflow-hidden border-2 border-white/10">
              {currentPhotoURL && (
                <Image
                  src={currentPhotoURL}
                  alt="Avatar"
                  fill
                  className="object-cover"
                />
              )}
            </div>
            <AvatarDialog
              currentAvatar={currentPhotoURL}
              onAvatarUpdate={(url) => setCurrentPhotoURL(url)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="name" className="text-slate-300">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[#0a0a0a] border-white/10 text-white focus-visible:ring-indigo-500"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bio" className="text-slate-300">
              Bio
            </Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              className="bg-[#0a0a0a] border-white/10 text-white resize-none min-h-25 focus-visible:ring-indigo-500"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
