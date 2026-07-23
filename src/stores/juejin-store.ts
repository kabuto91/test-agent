"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type JuejinAccount = {
  userId: string;
  userName: string;
  avatar: string;
  cookie: string;
  expired: boolean;
};

type JuejinState = {
  accounts: Record<string, JuejinAccount>;
  activeUserId: string | null;
  renewalUserId: string | null;
};

type JuejinActions = {
  addAccount: (cookie: string) => Promise<void>;
  removeAccount: (userId: string) => void;
  setActiveAccount: (userId: string) => void;
  getActiveCookie: () => string | null;
  updateCookie: (userId: string, newCookie: string) => Promise<void>;
  markExpired: (userId: string) => void;
  clearRenewal: () => void;
};

export type JuejinStore = JuejinState & JuejinActions;

export const useJuejinStore = create<JuejinStore>()(
  persist(
    (set, get) => ({
      accounts: {},
      activeUserId: null,
      renewalUserId: null,

      addAccount: async (cookie: string) => {
        const res = await fetch(
          "/api/juejin/user_api/v1/user/get?aid=2608",
          {
            headers: { "x-juejin-cookie": cookie },
          },
        );

        const data = await res.json();
        if (!res.ok || data.err_no !== 0) {
          throw new Error(data.err_msg ?? "Cookie 无效或已过期");
        }

        const user = data.data;
        if (!user?.user_id) throw new Error("无法获取用户信息");

        set((state) => ({
          accounts: {
            ...state.accounts,
            [user.user_id]: {
              userId: user.user_id,
              userName: user.user_name,
              avatar: user.avatar_large,
              cookie,
              expired: false,
            },
          },
          activeUserId: state.activeUserId ?? user.user_id,
        }));
      },

      removeAccount: (userId: string) => {
        set((state) => {
          const { [userId]: _, ...rest } = state.accounts;
          return {
            accounts: rest,
            activeUserId:
              state.activeUserId === userId
                ? Object.keys(rest)[0] ?? null
                : state.activeUserId,
          };
        });
      },

      setActiveAccount: (userId: string) => {
        set({ activeUserId: userId });
      },

      getActiveCookie: () => {
        const { accounts, activeUserId } = get();
        if (!activeUserId) return null;
        return accounts[activeUserId]?.cookie ?? null;
      },

      updateCookie: async (userId: string, newCookie: string) => {
        const res = await fetch(
          "/api/juejin/user_api/v1/user/get?aid=2608",
          {
            headers: { "x-juejin-cookie": newCookie },
          },
        );

        const data = await res.json();
        if (!res.ok || data.err_no !== 0) {
          throw new Error(data.err_msg ?? "Cookie 无效或已过期");
        }

        set((state) => {
          const account = state.accounts[userId];
          if (!account) return state;
          return {
            accounts: {
              ...state.accounts,
              [userId]: { ...account, cookie: newCookie, expired: false },
            },
          };
        });
      },

      markExpired: (userId: string) => {
        set((state) => {
          const account = state.accounts[userId];
          if (!account) return state;
          return {
            accounts: {
              ...state.accounts,
              [userId]: { ...account, expired: true },
            },
            renewalUserId: userId,
          };
        });
      },

      clearRenewal: () => {
        set({ renewalUserId: null });
      },
    }),
    {
      name: "juejin-accounts",
      partialize: (state) => ({
        accounts: state.accounts,
        activeUserId: state.activeUserId,
      }),
    },
  ),
);
