/**
 * API client for the NestJS backend (auth, projects, progress, submissions).
 * Separate from executeApi.js, which talks to the FastAPI execution service.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const TOKEN_KEY = "algoguru_token";
const USER_KEY = "algoguru_user";

let unauthorizedHandler = null;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// /auth/me only returns a decoded JWT payload ({ userId, role }), not the
// full profile (name, email, etc). We cache the full user object we get
// back from login/signup here so we can restore it on refresh.
export function getCachedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCachedUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearCachedUser() {
  localStorage.removeItem(USER_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    if (
      res.status === 401 &&
      token &&
      !path.startsWith("/auth/login") &&
      !path.startsWith("/auth/signup") &&
      !path.startsWith("/auth/2fa/") &&
      !path.startsWith("/auth/oauth/")
    ) {
      clearToken();
      clearCachedUser();
      unauthorizedHandler?.();
    }

    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.message || body.detail || detail;
    } catch {
      // not JSON, keep statusText
    }
    throw new Error(Array.isArray(detail) ? detail.join(", ") : detail);
  }

  if (res.status === 204) return null;
  return res.json();
}

// --- Auth ---
export function signup({ name, email, password }) {
  return request("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login({ email, password }) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return request("/auth/me");
}

// --- Social OAuth (Google & GitHub) ---
const _oauthExchangeCache = new Map();

export async function getOAuthProviders() {
  try {
    const data = await request("/auth/oauth/providers");
    return {
      google: Boolean(data?.google),
      github: Boolean(data?.github),
    };
  } catch {
    return { google: false, github: false };
  }
}

export function getOAuthStartUrl(provider, redirectPath = "/dashboard") {
  const safeRedirect =
    typeof redirectPath === "string" &&
    redirectPath.startsWith("/") &&
    !redirectPath.startsWith("//")
      ? redirectPath
      : "/dashboard";
  const params = new URLSearchParams({
    redirect: safeRedirect,
    origin: window.location.origin,
  });
  return `${API_BASE_URL}/auth/oauth/${encodeURIComponent(provider)}?${params.toString()}`;
}

export function exchangeOAuthCode(code) {
  const key = String(code || "").trim();
  if (_oauthExchangeCache.has(key)) {
    return _oauthExchangeCache.get(key);
  }
  const promise = request("/auth/oauth/exchange", {
    method: "POST",
    body: JSON.stringify({ code: key }),
  }).catch((err) => {
    _oauthExchangeCache.delete(key);
    throw err;
  });
  _oauthExchangeCache.set(key, promise);
  return promise;
}

// --- Two-factor authentication ---
export function getTwoFactorStatus() {
  return request("/auth/2fa/status");
}

export function setup2FA() {
  return request("/auth/2fa/setup", { method: "POST" });
}

export function confirmTwoFactorSetup(token) {
  return request("/auth/2fa/verify-setup", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function verifyTwoFactorLogin({ totpCode, tempToken }) {
  return request("/auth/2fa/validate", {
    method: "POST",
    body: JSON.stringify({ tempToken, totpCode }),
  });
}

export function resendTwoFactorCode({ tempToken }) {
  return request("/auth/2fa/resend", {
    method: "POST",
    body: JSON.stringify({ tempToken }),
  });
}

export function verifyTwoFactorBackupCode({ backupCode, tempToken }) {
  return request("/auth/2fa/backup/validate", {
    method: "POST",
    body: JSON.stringify({ tempToken, backupCode }),
  });
}

export function disable2FA(totpCode) {
  return request("/auth/2fa/disable", {
    method: "POST",
    body: JSON.stringify({ totpCode }),
  });
}

// --- Projects / Dashboard ---
export function listProjects() {
  return request("/projects");
}

export function getProject(id) {
  return request(`/projects/${id}`);
}

export function getDashboard() {
  return request("/dashboard");
}

// --- Project start / tasks / progress ---
// Use this (not `enroll`) when a user opens a project for the first time —
// it also seeds the per-task progress rows. Throws a 400 if already started;
// callers should treat that as a no-op.
export function startProject(projectId) {
  return request(`/projects/${projectId}/start`, { method: "POST" });
}

export function getProjectTasks(projectId) {
  return request(`/projects/${projectId}/tasks`);
}

export function getProgress(projectId) {
  return request(`/projects/${projectId}/progress`);
}

export function getProjectQuiz(projectId) {
  return request(`/projects/${projectId}/quiz`);
}

export function restartProject(projectId) {
  return request(`/projects/${projectId}/restart`, { method: "POST" });
}

export function submitProjectQuiz(projectId, answers) {
  return request(`/projects/${projectId}/quiz-attempts`, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
}

export function getCertificates() {
  return request("/certificates");
}

export async function downloadCertificatePdf(certificateId, certificateNumber = "AlgorithmGuru") {
  const token = getToken();
  const res = await fetch(`${API_BASE_URL}/certificates/${certificateId}/download`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    let detail = "Failed to download certificate PDF";
    try {
      const body = await res.json();
      detail = body.message || detail;
    } catch {
      // not JSON
    }
    throw new Error(detail);
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `AlgorithmGuru-Certificate-${certificateNumber}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

// --- Enrollments / Progress / Submissions ---
export function enroll(projectId) {
  return request(`/enrollments/${projectId}`, { method: "POST" });
}

export function submitTask(taskId, { language, sourceCode, projectId, passed }) {
  return request(`/tasks/${taskId}/submissions`, {
    method: "POST",
    body: JSON.stringify({ language, sourceCode, projectId, passed }),
  });
}

export function completeTask(taskId) {
  return request(`/tasks/${taskId}/complete`, { method: "PATCH" });
}

// --- Profile ---
// GUESS: backend route not confirmed — /auth/me is GET-only today.
// Adjust the path/method/body shape to match your actual NestJS endpoint
// once you check the controller (could be PATCH /users/me, /auth/profile, etc).
export function updateProfile({ name }) {
  return request("/users/me", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

// --- Monitoring ---
const _reportedErrorKeys = new Set();

export function reportClientError({ source, message, stack, route } = {}) {
  try {
    const safeSource = String(source || "browser").slice(0, 64);
    const safeMessage = String(message || "Unknown client error").slice(0, 500);
    const key = `${safeSource}:${safeMessage.slice(0, 120)}`;
    if (_reportedErrorKeys.has(key)) return;
    _reportedErrorKeys.add(key);

    fetch(`${API_BASE_URL}/monitoring/client-error`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: safeSource,
        message: safeMessage,
        stack: stack ? String(stack).slice(0, 4000) : undefined,
        route: (route || window?.location?.pathname || "/").slice(0, 300),
        userAgent: typeof navigator !== "undefined" ? String(navigator.userAgent).slice(0, 200) : undefined,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Monitoring reporter must never throw inside error handlers
  }
}