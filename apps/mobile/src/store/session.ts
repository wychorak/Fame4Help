import { create } from "zustand";
import { AccountType } from "@fame4help/shared";

type SessionState = {
  accessToken: string | undefined;
  refreshToken: string | undefined;
  accountType: AccountType | undefined;
  userId: string | undefined;
  setSession: (session: { accessToken: string; refreshToken: string; accountType: AccountType; userId?: string }) => void;
  logout: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: undefined,
  refreshToken: undefined,
  accountType: undefined,
  userId: undefined,
  setSession: (session) => set(session),
  logout: () => set({ accessToken: undefined, refreshToken: undefined, accountType: undefined, userId: undefined })
}));
