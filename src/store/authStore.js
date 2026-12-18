import { create } from "zustand";
import * as api from "../lib/api";
import {
  DEFAULT_OTP_EXPIRY_SECONDS,
  extractTwoFactorMeta,
} from "../hooks/useOtpCountdown";

const INITIAL_PENDING_2FA = {
  pendingTempToken: null,
  pendingMaskedEmail: null,
  pendingExpiresInSeconds: DEFAULT_OTP_EXPIRY_SECONDS,
  tempTokenCreatedAt: null,
};

const useAuthStore = create((set, get) => ({
  user: api.getCachedUser(),
  isAuthenticated: Boolean(api.getToken()),
  hydrating: Boolean(api.getToken()), // true only if token exists and needs verification
  loading: false,
  error: null,
  // Set while a login is paused waiting on a 2FA code. Cleared once
  // verification succeeds or the user cancels.
  ...INITIAL_PENDING_2FA,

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
        const { maskedEmail, expiresInSeconds } = extractTwoFactorMeta(data);
        set({
          loading: false,
          pendingTempToken: data.tempToken,
          pendingMaskedEmail: maskedEmail,
          pendingExpiresInSeconds: expiresInSeconds,
          tempTokenCreatedAt: Date.now(),
        });
        return { requires2FA: true, maskedEmail, expiresInSeconds };
      }

      api.setToken(data.token);
      api.setCachedUser(data.user);
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
        ...INITIAL_PENDING_2FA,
      });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  completeOAuthExchange: async (code) => {
    set({ loading: true, error: null });
    try {
      const data = await api.exchangeOAuthCode(code);
      if (data.requires2FA) {
        const { maskedEmail, expiresInSeconds } = extractTwoFactorMeta(data);
        set({
          loading: false,
          pendingTempToken: data.tempToken,
          pendingMaskedEmail: maskedEmail,
          pendingExpiresInSeconds: expiresInSeconds,
          tempTokenCreatedAt: Date.now(),
        });
        return {
          requires2FA: true,
          maskedEmail,
          expiresInSeconds,
          redirect: data.redirect || "/dashboard",
        };
      }

      api.setToken(data.token);
      api.setCachedUser(data.user);
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
        ...INITIAL_PENDING_2FA,
      });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  // Finishes a login that was paused for 2FA. Exchanges the code + tempToken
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
        ...INITIAL_PENDING_2FA,
      });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  // Resends the 6-digit email verification code using the active tempToken.
  resendLogin2FA: async () => {
    const tempToken = get().pendingTempToken;
    if (!tempToken) {
      throw new Error("Session expired, please login again.");
    }
    const data = await api.resendTwoFactorCode({ tempToken });
    const { maskedEmail, expiresInSeconds } = extractTwoFactorMeta(data, {
      maskedEmail: get().pendingMaskedEmail,
      expiresInSeconds: get().pendingExpiresInSeconds,
    });
    set({
      pendingTempToken: data?.tempToken || tempToken,
      pendingMaskedEmail: maskedEmail,
      pendingExpiresInSeconds: expiresInSeconds,
      tempTokenCreatedAt: Date.now(),
    });
    return data;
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
        ...INITIAL_PENDING_2FA,
      });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  // Bail out of the 2FA-verify step back to a plain login screen.
  cancelPendingLogin2FA: () => set({ ...INITIAL_PENDING_2FA }),

  // /auth/me only returns a decoded token payload ({ userId, role }), not the
  // full profile. We use it purely to verify the token is still valid, and
  // fall back to the cached user (from login/signup) for display data.
  hydrate: async () => {
    if (!api.getToken()) {
      set({ hydrating: false });
      return;
    }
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
    set({ user: null, isAuthenticated: false, ...INITIAL_PENDING_2FA });
  },

  updateUser: (userData) =>
    set((state) => {
      const merged = { ...state.user, ...userData };
      api.setCachedUser(merged);
      return { user: merged };
    }),
}));

api.registerUnauthorizedHandler(() => {
  useAuthStore.setState({
    user: null,
    isAuthenticated: false,
    hydrating: false,
    ...INITIAL_PENDING_2FA,
  });
});

export default useAuthStore;