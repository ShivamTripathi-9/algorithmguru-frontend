import { create } from "zustand";
import * as api from "../lib/api";

const useAuthStore = create((set, get) => ({
  user: api.getCachedUser(),
  isAuthenticated: Boolean(api.getToken()),
  hydrating: Boolean(api.getToken()), // true only if token exists and needs verification
  loading: false,
  error: null,
  // Set while a login is paused waiting on a 2FA OTP. Cleared once
  // verifyLogin2FA or verifyBackupCodeLogin succeeds (or user cancels).
  pendingTempToken: null,
  tempTokenCreatedAt: null,

  signup: async ({ name, email, password }) => {
    set({ loading: true, error: null });
    try {
      const data = await api.signup({ name, email, password });
      api.setToken(data.token);
      api.setCachedUser(data.user);
      set({ user: data.user, isAuthenticated: true, loading: false });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  login: async ({ email, password }) => {
    set({ loading: true, error: null });
    try {
      const data = await api.login({ email, password });

      // 2FA-enabled account: don't set the session yet, park the tempToken
      // and let the caller redirect to /2fa/verify.
      if (data.requires2FA) {
        set({
          loading: false,
          pendingTempToken: data.tempToken,
          tempTokenCreatedAt: Date.now(),
        });
        return { requires2FA: true };
      }

      api.setToken(data.token);
      api.setCachedUser(data.user);
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
        pendingTempToken: null,
        tempTokenCreatedAt: null,
      });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  // Finishes a login that was paused for 2FA. Exchanges the TOTP + tempToken
  // for the real session token.
  verifyLogin2FA: async (totpCode) => {
    const tempToken = get().pendingTempToken;
    set({ loading: true, error: null });
    try {
      const data = await api.verifyTwoFactorLogin({ totpCode, tempToken });
      api.setToken(data.token);
      api.setCachedUser(data.user);
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
        pendingTempToken: null,
        tempTokenCreatedAt: null,
      });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  // Option B: Backup Code verification for login
  verifyBackupCodeLogin: async (backupCode) => {
    const tempToken = get().pendingTempToken;
    set({ loading: true, error: null });
    try {
      const data = await api.verifyTwoFactorBackupCode({ backupCode, tempToken });
      api.setToken(data.token);
      api.setCachedUser(data.user);
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
        pendingTempToken: null,
        tempTokenCreatedAt: null,
      });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  // Bail out of the 2FA-verify step back to a plain login screen.
  cancelPendingLogin2FA: () =>
    set({ pendingTempToken: null, tempTokenCreatedAt: null }),

  // /auth/me only returns a decoded token payload ({ userId, role }), not the
  // full profile. We use it purely to verify the token is still valid, and
  // fall back to the cached user (from login/signup) for display data.
  hydrate: async () => {
    if (!api.getToken()) return;
    try {
      const payload = await api.getMe();
      const cachedUser = api.getCachedUser();
      const mergedUser = { ...cachedUser, ...payload };
      api.setCachedUser(mergedUser);
      set({ user: mergedUser, isAuthenticated: true, hydrating: false });
    } catch {
      api.clearToken();
      api.clearCachedUser();
      set({ user: null, isAuthenticated: false, hydrating: false });
    }
  },

  logout: () => {
    api.clearToken();
    api.clearCachedUser();
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (userData) =>
    set((state) => {
      const merged = { ...state.user, ...userData };
      api.setCachedUser(merged);
      return { user: merged };
    }),
}));

export default useAuthStore;