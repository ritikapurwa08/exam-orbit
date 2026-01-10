import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { User } from "@/types/user.types";

// User Atom with persistence
// We use atomWithStorage to persist the user state in localStorage
// This helps with preserving state across reloads for a better UX (PWA-like feel)
// ideally we would verify the token again on load, but this gives instant "logged in" UI.
export const userAtom = atomWithStorage<User | null>("exam-orbit-user", null);

// Global Loading State
export const loadingAtom = atom<boolean>(true);

// Auth Initialized State - to know if we have checked firebase at least once
export const authInitializedAtom = atom<boolean>(false);
