import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "SuperAdmin" | "Admin" | "Sales";
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  setSession: (data: { accessToken: string; refreshToken: string; user: AuthUser }) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

// Note: refreshToken persisted (in lieu of httpOnly cookie which the backend must set).
// Access token is also persisted for now for page reloads; rotated via /auth/refresh on 401.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      setSession: ({ accessToken, refreshToken, user }) =>
        set({ accessToken, refreshToken, user }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      logout: () => set({ accessToken: null, refreshToken: null, user: null }),
    }),
    { name: "safa-auth" }
  )
);
