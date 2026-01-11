"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { updateProfile } from "firebase/auth";
import { toast } from "sonner";
import { auth } from "@/lib/firebase";
import Image from "next/image";

interface AvatarDialogProps {
  currentAvatar?: string;
  onAvatarUpdate: (url: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

// Define available local avatars
const AVATAR_COLLECTIONS = [
  { prefix: "bluey", count: 10 },
  { prefix: "memo", count: 35 },
  { prefix: "notion", count: 15 },
  { prefix: "teams", count: 9 },
  { prefix: "toon", count: 10 },
  { prefix: "upstream", count: 22 },
  { prefix: "vibrent", count: 27 },
];

export function AvatarDialog({
  currentAvatar,
  onAvatarUpdate,
  open,
  onOpenChange,
}: AvatarDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // External control or internal state
  const show = open !== undefined ? open : isOpen;
  const setShow = onOpenChange || setIsOpen;

  const handleSelect = async (url: string) => {
    setLoading(true);
    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: url });
        onAvatarUpdate(url);
        toast.success("Avatar updated!");
        setShow(false);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to update avatar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={show} onOpenChange={setShow}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Change Avatar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl bg-[#111111] border-white/10 text-white max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choose an Avatar</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {AVATAR_COLLECTIONS.flatMap((collection) =>
              Array.from({ length: collection.count }, (_, i) => {
                const fileName = `${collection.prefix}_${i + 1}.png`;
                return `/avatar_images/${fileName}`;
              })
            ).map((url) => (
              <button
                key={url}
                disabled={loading}
                onClick={() => handleSelect(url)}
                className={`aspect-square rounded-xl bg-white/5 border-2 overflow-hidden transition-all p-1 active:scale-95 ${
                  currentAvatar === url ? "border-indigo-500" : "border-transparent hover:border-indigo-500/50"
                }`}
              >
                <Image
                  height={64}
                  width={64}
                  src={url}
                  alt="Avatar"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    // Fallback or hide if image fails
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

