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
import { Input } from "@/components/ui/input";
import { updateProfile } from "firebase/auth";
import { toast } from "sonner";
import { auth } from "@/lib/firebase";
import { IMAGES } from "@/lib/images";
import Image from "next/image";

// Using DiceBear for public avatars
const AVATAR_STYLES = [
  "adventurer",
  "adventurer-neutral",
  "avataaars",
  "big-ears",
  "big-ears-neutral",
  "big-smile",
  "bottts",
  "croodles",
  "fun-emoji",
  "icons",
  "lorelei",
  "micah",
  "miniavs",
  "open-peeps",
  "personas",
  "pixel-art",
  "shapes",
];

interface AvatarDialogProps {
  currentAvatar?: string;
  onAvatarUpdate: (url: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AvatarDialog({
  currentAvatar,
  onAvatarUpdate,
  open,
  onOpenChange,
}: AvatarDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customUrl, setCustomUrl] = useState("");
  const [loading, setLoading] = useState(false);

  // External control or internal state
  const show = open !== undefined ? open : isOpen;
  const setShow = onOpenChange || setIsOpen;
  const [selectedStyle, setSelectedStyle] = useState("adventurer");

  // Generate a set of avatars for the selected style
  const seeds = [
    "Felix",
    "Aneka",
    "Zoe",
    "Jack",
    "Bear",
    "Milo",
    "Luna",
    "Leo",
    "Max",
    "Ivy",
  ];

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

  const handleCustomSubmit = async () => {
    if (!customUrl) return;
    await handleSelect(customUrl);
  };

  return (
    <Dialog open={show} onOpenChange={setShow}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Change Avatar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choose an Avatar</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Custom URL */}
          <div className="flex gap-2">
            <Input
              placeholder="Paste image URL..."
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
            />
            <Button onClick={handleCustomSubmit} disabled={loading}>
              Save
            </Button>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800" />

          {/* Public Collections */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Avatar Style
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mb-4">
              {AVATAR_STYLES.map((style) => (
                <button
                  key={style}
                  onClick={() => setSelectedStyle(style)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedStyle === style
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 w-fit  gap-4">
              {seeds.map((seed) => {
                const url = `${IMAGES.DICEBEAR_API}/${selectedStyle}/svg?seed=${seed}`;
                return (
                  <button
                    key={seed}
                    disabled={loading}
                    onClick={() => handleSelect(url)}
                    className="aspect-square rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent hover:border-blue-500 overflow-hidden transition-all p-1"
                  >
                    <Image height={100} width={100} src={url} alt={seed} className="w-full h-full" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
