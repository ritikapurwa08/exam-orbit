export type User = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role?: "admin" | "user";
  createdAt?: string;
  xp?: number;
  preferences?: {
    theme?: "light" | "dark" | "system";
    language?: string;
  };
};
