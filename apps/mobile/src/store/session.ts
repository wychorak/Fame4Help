import { create } from "zustand";
import { AccountType } from "@fame4help/shared";

type SessionState = {
  accessToken: string | undefined;
  refreshToken: string | undefined;
  accountType: AccountType | undefined;
  userId: string | undefined;
  previewMode: boolean;
  setSession: (session: { accessToken: string; refreshToken: string; accountType: AccountType; userId?: string; previewMode?: boolean }) => void;
  logout: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: undefined,
  refreshToken: undefined,
  accountType: undefined,
  userId: undefined,
  previewMode: false,
  setSession: (session) => set({ ...session, previewMode: session.previewMode ?? false }),
  logout: () => set({ accessToken: undefined, refreshToken: undefined, accountType: undefined, userId: undefined, previewMode: false })
}));
