import { create } from "zustand";
import type { AuthUser } from "@/types";
import { authApi, onSessionExpiredCallback } from "@/lib/api";
import { cookieStorage } from "@/lib/cookies";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydrating: boolean;
  error: string | null;
}

interface AuthActions {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  hydrate: () => Promise<void>;
}

export const selectIsAuthenticated = (state: AuthState): boolean =>
  state.isAuthenticated;

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isHydrating: true,
  error: null,
};

type SetState = (state: Partial<AuthState>) => void;

function toAuthUser(data: AuthUser): AuthUser {
  return {
    id: data.id,
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    gender: data.gender,
    image: data.image,
  };
}

function resetState(): AuthState {
  return { ...initialState, isHydrating: false };
}

function clearAndReset(set: SetState): void {
  cookieStorage.clearTokens();
  set(resetState());
}

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Login failed";
}

async function loginAction(
  set: SetState,
  username: string,
  password: string
): Promise<void> {
  set({ isLoading: true, error: null });

  try {
    const data = await authApi.login({ username, password });
    cookieStorage.setTokens(data.accessToken, data.refreshToken);
    set({ user: toAuthUser(data), isAuthenticated: true, isLoading: false });
  } catch (err) {
    set({ error: getErrorMessage(err), isLoading: false });
  }
}

async function hydrateAction(set: SetState): Promise<void> {
  if (!cookieStorage.hasTokens()) {
    set({ isHydrating: false });
    return;
  }

  try {
    const data = await authApi.me();
    set({ user: toAuthUser(data), isAuthenticated: true, isHydrating: false });
  } catch {
    clearAndReset(set);
  }
}

export const useAuthStore = create<AuthState & AuthActions>()((set) => {
  onSessionExpiredCallback(() => clearAndReset(set));

  return {
    ...initialState,
    login: (username, password) => loginAction(set, username, password),
    logout: () => clearAndReset(set),
    clearError: () => set({ error: null }),
    hydrate: () => hydrateAction(set),
  };
});
