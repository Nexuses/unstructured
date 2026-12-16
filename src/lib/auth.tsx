"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

export type UserRole = "Parent" | "Teacher" | "School leader" | "Other";

export type DemoUser = {
  firstName: string;
  email: string;
  role: UserRole;
  newsletter: boolean;
  forumEmails: boolean;
  notifications: {
    newFromFollowed: boolean;
    forumAnswers: boolean;
    newsletter: boolean;
    off: boolean;
  };
  followedTopics: string[];
  savedArticleIds: string[];
  emailVerified: boolean;
  googleLinked: boolean;
  readingListProgress: Record<string, string[]>;
  passwordHash?: string;
};

const STORAGE_KEY = "unstructured-demo-user";
const VERIFIED_KEY = "unstructured-verified-emails";
const GOOGLE_COOKIE = "unstructured_google";
const ROLES: UserRole[] = ["Parent", "Teacher", "School leader", "Other"];

const defaultNotifications = {
  newFromFollowed: true,
  forumAnswers: true,
  newsletter: false,
  off: false,
};

export function isAuthDemoMode() {
  const raw = process.env.NEXT_PUBLIC_AUTH_DEMO_MODE ?? process.env.AUTH_DEMO_MODE ?? "";
  if (raw === "false" || raw === "0") return false;
  if (raw === "true" || raw === "1") return true;
  return true;
}

function defaultUser(email: string, firstName?: string, role?: UserRole): DemoUser {
  return {
    firstName: firstName || email.split("@")[0] || "Reader",
    email,
    role: role || "Parent",
    newsletter: false,
    forumEmails: true,
    notifications: { ...defaultNotifications },
    followedTopics: [],
    savedArticleIds: [],
    emailVerified: false,
    googleLinked: false,
    readingListProgress: {},
  };
}

function asRole(value: unknown): UserRole {
  return ROLES.includes(value as UserRole) ? (value as UserRole) : "Parent";
}

function readingProgress(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== "object") return {};
  const out: Record<string, string[]> = {};
  for (const [key, ids] of Object.entries(value as Record<string, unknown>)) {
    if (Array.isArray(ids)) out[key] = ids.filter((id) => typeof id === "string");
  }
  return out;
}

function normalize(raw: Partial<DemoUser> | null): DemoUser | null {
  const email = String(raw?.email || "").trim();
  if (!email) return null;
  const base = defaultUser(email, raw?.firstName, asRole(raw?.role));
  return {
    ...base,
    ...raw,
    email,
    firstName: raw?.firstName?.trim() || base.firstName,
    role: asRole(raw?.role),
    notifications: { ...defaultNotifications, ...(raw?.notifications || {}) },
    followedTopics: Array.isArray(raw?.followedTopics) ? raw.followedTopics.filter((id) => typeof id === "string") : [],
    savedArticleIds: Array.isArray(raw?.savedArticleIds) ? raw.savedArticleIds.filter((id) => typeof id === "string") : [],
    readingListProgress: readingProgress(raw?.readingListProgress),
    emailVerified: typeof raw?.emailVerified === "boolean" ? raw.emailVerified : true,
    googleLinked: raw?.googleLinked === true,
    forumEmails: raw?.forumEmails ?? true,
    newsletter: raw?.newsletter ?? false,
    passwordHash: typeof raw?.passwordHash === "string" ? raw.passwordHash : undefined,
  };
}

export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`unstructured:${password}`);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    let hash = 0;
    for (const byte of bytes) hash = (hash * 33 + byte) >>> 0;
    return `fallback:${hash.toString(16)}`;
  }
  const digest = await subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function loadUser(): DemoUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalize(JSON.parse(raw) as Partial<DemoUser>);
  } catch {
    return null;
  }
}

function persist(user: DemoUser | null) {
  if (typeof window === "undefined") return;
  if (!user) localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

function readVerified(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(VERIFIED_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function rememberVerified(email: string) {
  const norm = email.trim().toLowerCase();
  if (!norm) return;
  const list = readVerified();
  if (!list.includes(norm)) {
    list.push(norm);
    localStorage.setItem(VERIFIED_KEY, JSON.stringify(list));
  }
}

function forgetVerified(email: string) {
  const norm = email.trim().toLowerCase();
  localStorage.setItem(
    VERIFIED_KEY,
    JSON.stringify(readVerified().filter((item) => item !== norm)),
  );
}

function isRememberedVerified(email: string) {
  return readVerified().includes(email.trim().toLowerCase());
}

function applyVerified(user: DemoUser): DemoUser {
  if (user.emailVerified || !isRememberedVerified(user.email)) return user;
  return { ...user, emailVerified: true };
}

function readCookie(name: string) {
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  if (!match) return "";
  return decodeURIComponent(match.slice(name.length + 1));
}

function clearCookie(name: string) {
  document.cookie = `${name}=; Path=/; Max-Age=0`;
}

type GoogleHandoff = {
  email?: string;
  firstName?: string;
  emailVerified?: boolean;
  googleLinked?: boolean;
};

function mergeProfile(current: DemoUser | null, profile: GoogleHandoff): DemoUser | null {
  const email = String(profile.email || "").trim().toLowerCase();
  if (!email) return current;
  const same = current && current.email.toLowerCase() === email ? current : null;
  const next: DemoUser = {
    ...(same || defaultUser(email, profile.firstName)),
    email,
    firstName: profile.firstName || same?.firstName || defaultUser(email).firstName,
    emailVerified: profile.emailVerified !== false || same?.emailVerified === true,
    googleLinked: profile.googleLinked !== false,
  };
  if (next.emailVerified) rememberVerified(email);
  return next;
}

function stripParams(names: string[]) {
  const url = new URL(window.location.href);
  let changed = false;
  for (const name of names) {
    if (url.searchParams.has(name)) {
      url.searchParams.delete(name);
      changed = true;
    }
  }
  if (!changed) return;
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

export type AuthResult = { ok: true } | { ok: false; error: string };

export async function requestPasswordReset(email: string): Promise<{
  ok: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const response = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      message?: string;
      error?: string;
    } | null;
    return {
      ok: response.ok && data?.ok !== false,
      message: data?.message,
      error: data?.error,
    };
  } catch {
    return { ok: false, error: "We couldn’t send a reset link just now." };
  }
}

async function requestVerificationEmail(email: string) {
  try {
    await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
  } catch {
    /* the banner can resend */
  }
}

export function serializeAccount(user: DemoUser) {
  const progress: Record<string, string[]> = { ...(user.readingListProgress || {}) };
  if (typeof window !== "undefined") {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith("unstructured-rl:")) continue;
      const articleId = key.slice("unstructured-rl:".length);
      try {
        const parsed: unknown = JSON.parse(localStorage.getItem(key) || "[]");
        if (!Array.isArray(parsed)) continue;
        const ids = parsed.filter((id): id is string => typeof id === "string");
        progress[articleId] = [...new Set([...(progress[articleId] || []), ...ids])];
      } catch {
        /* skip a bad local list */
      }
    }
  }
  return { ...user, readingListProgress: progress, exportedAt: new Date().toISOString() };
}

type AuthContextValue = {
  user: DemoUser | null;
  ready: boolean;
  notice: string;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  createAccount: (data: {
    firstName: string;
    email: string;
    password: string;
    role: UserRole;
    newsletter: boolean;
  }) => Promise<AuthResult>;
  signOut: () => void;
  updateUser: (patch: Partial<DemoUser>) => void;
  toggleSaveArticle: (id: string) => void;
  isSaved: (id: string) => boolean;
  toggleFollowTopic: (slug: string) => void;
  isFollowing: (slug: string) => boolean;
  setReadingListProgress: (articleId: string, ids: string[]) => void;
  markEmailVerified: (email?: string) => void;
  requestPasswordReset: typeof requestPasswordReset;
  completePasswordReset: (email: string, password: string) => Promise<void>;
  deleteAccount: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const AUTH_EVENT = "unstructured:auth";
let bootstrapped = false;
let bootNotice = "";

function emitAuth() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

function commitUser(next: DemoUser | null) {
  persist(next);
  emitAuth();
}

function subscribeAuth(onStoreChange: () => void) {
  window.addEventListener(AUTH_EVENT, onStoreChange);
  return () => window.removeEventListener(AUTH_EVENT, onStoreChange);
}

function subscribeReady() {
  return () => {};
}

function bootstrapAuth() {
  if (bootstrapped || typeof window === "undefined") return;
  bootstrapped = true;
  const params = new URLSearchParams(window.location.search);
  let next = loadUser();
  let banner = "";

  if (params.get("verified") === "1") {
    const email = (params.get("email") || next?.email || "").trim().toLowerCase();
    if (email) rememberVerified(email);
    if (next && (!params.get("email") || next.email.toLowerCase() === email)) {
      next = { ...next, emailVerified: true };
    }
  } else if (params.get("verified") === "0") {
    banner = "That verification link is invalid or already used.";
  }

  const googleRaw = readCookie(GOOGLE_COOKIE);
  if (googleRaw) {
    clearCookie(GOOGLE_COOKIE);
    try {
      next = mergeProfile(next, JSON.parse(googleRaw) as GoogleHandoff);
    } catch {
      banner = "Google sign-in didn’t complete.";
    }
  } else if (params.get("auth") === "google-demo") {
    next = mergeProfile(next, {
      email: "demo.google@unstructured.in",
      firstName: "Demo",
      emailVerified: true,
      googleLinked: true,
    });
  } else if (params.get("auth") === "google-error") {
    banner = "Google sign-in didn’t complete. Try again, or use email.";
  } else if (params.get("auth") === "google-unavailable") {
    banner = "Google sign-in isn’t configured on this site.";
  }

  if (next) next = applyVerified(next);
  if (next) persist(next);
  bootNotice = banner;
  const strip = ["verified", "auth", "reason"];
  if (params.has("verified")) strip.push("email");
  stripParams(strip);
}

function authSnapshot() {
  bootstrapAuth();
  return localStorage.getItem(STORAGE_KEY) ?? "";
}

function noticeSnapshot() {
  bootstrapAuth();
  return bootNotice;
}

function parseStoredUser(raw: string) {
  if (!raw) return null;
  try {
    return normalize(JSON.parse(raw) as Partial<DemoUser>);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribeAuth, authSnapshot, () => "");
  const notice = useSyncExternalStore(subscribeAuth, noticeSnapshot, () => "");
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);
  const user = useMemo(() => parseStoredUser(raw), [raw]);

  const commit = useCallback((next: DemoUser | null) => {
    commitUser(next);
  }, []);

  const signIn = useCallback(
    async (emailRaw: string, password: string): Promise<AuthResult> => {
      const email = emailRaw.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
        return { ok: false, error: "Enter your email and password." };
      }
      const existing = loadUser();
      if (existing && existing.email.toLowerCase() === email) {
        if (existing.passwordHash) {
          const hash = await hashPassword(password);
          if (hash !== existing.passwordHash) {
            return { ok: false, error: "That email and password don’t match." };
          }
        } else if (!isAuthDemoMode()) {
          return {
            ok: false,
            error: existing.googleLinked
              ? "Continue with Google for this account."
              : "Reset your password to sign in.",
          };
        }
        commit(applyVerified(existing));
        return { ok: true };
      }
      if (!isAuthDemoMode()) {
        return { ok: false, error: "No account found for that email." };
      }
      const created = defaultUser(email);
      created.emailVerified = true;
      created.passwordHash = await hashPassword(password);
      commit(applyVerified(created));
      return { ok: true };
    },
    [commit],
  );

  const createAccount = useCallback(
    async (data: {
      firstName: string;
      email: string;
      password: string;
      role: UserRole;
      newsletter: boolean;
    }): Promise<AuthResult> => {
      const email = data.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: "Enter a valid email." };
      }
      if (data.password.length < 8 || !data.firstName.trim() || !data.role) {
        return { ok: false, error: "Add your name, a role, and a password of at least 8 characters." };
      }
      const next = defaultUser(email, data.firstName.trim(), data.role);
      next.newsletter = data.newsletter;
      next.notifications.newsletter = data.newsletter;
      next.emailVerified = isRememberedVerified(email);
      next.passwordHash = await hashPassword(data.password);
      commit(next);
      if (!next.emailVerified) void requestVerificationEmail(email);
      if (data.newsletter) {
        void fetch("/api/newsletter/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, source: "account", role: data.role }),
        });
      }
      return { ok: true };
    },
    [commit],
  );

  const signOut = useCallback(() => commit(null), [commit]);

  const updateUser = useCallback((patch: Partial<DemoUser>) => {
    const prev = loadUser();
    if (!prev) return;
    const next = normalize({ ...prev, ...patch });
    if (next) commit(next);
  }, [commit]);

  const toggleSaveArticle = useCallback((id: string) => {
    const prev = loadUser();
    if (!prev) return;
    const has = prev.savedArticleIds.includes(id);
    const savedArticleIds = has
      ? prev.savedArticleIds.filter((item) => item !== id)
      : [id, ...prev.savedArticleIds];
    commit({ ...prev, savedArticleIds });
  }, [commit]);

  const isSaved = useCallback(
    (id: string) => !!user?.savedArticleIds.includes(id),
    [user],
  );

  const toggleFollowTopic = useCallback((slug: string) => {
    const prev = loadUser();
    if (!prev) return;
    const has = prev.followedTopics.includes(slug);
    const followedTopics = has
      ? prev.followedTopics.filter((item) => item !== slug)
      : [...prev.followedTopics, slug];
    commit({ ...prev, followedTopics });
  }, [commit]);

  const isFollowing = useCallback(
    (slug: string) => !!user?.followedTopics.includes(slug),
    [user],
  );

  const setReadingListProgress = useCallback((articleId: string, ids: string[]) => {
    const prev = loadUser();
    if (!prev) return;
    commit({ ...prev, readingListProgress: { ...prev.readingListProgress, [articleId]: ids } });
  }, [commit]);

  const markEmailVerified = useCallback((email?: string) => {
    const prev = loadUser();
    if (email) rememberVerified(email);
    if (!prev) return;
    if (email && prev.email.toLowerCase() !== email.trim().toLowerCase()) return;
    if (!email) rememberVerified(prev.email);
    commit({ ...prev, emailVerified: true });
  }, [commit]);

  const completePasswordReset = useCallback(
    async (emailRaw: string, password: string) => {
      const email = emailRaw.trim().toLowerCase();
      const passwordHash = await hashPassword(password);
      const existing = loadUser();
      const base =
        existing && existing.email.toLowerCase() === email ? existing : defaultUser(email);
      const next: DemoUser = { ...base, email, passwordHash, emailVerified: true };
      rememberVerified(email);
      commit(next);
    },
    [commit],
  );

  const deleteAccount = useCallback(() => {
    const email = loadUser()?.email;
    if (typeof window !== "undefined") {
      const drop: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (key === STORAGE_KEY || key.startsWith("unstructured-rl:") || key.startsWith("reading-list-")) {
          drop.push(key);
        }
      }
      drop.forEach((key) => localStorage.removeItem(key));
    }
    if (email) forgetVerified(email);
    commit(null);
  }, [commit]);

  const value = useMemo(
    () => ({
      user,
      ready,
      notice,
      signIn,
      createAccount,
      signOut,
      updateUser,
      toggleSaveArticle,
      isSaved,
      toggleFollowTopic,
      isFollowing,
      setReadingListProgress,
      markEmailVerified,
      requestPasswordReset,
      completePasswordReset,
      deleteAccount,
    }),
    [
      user,
      ready,
      notice,
      signIn,
      createAccount,
      signOut,
      updateUser,
      toggleSaveArticle,
      isSaved,
      toggleFollowTopic,
      isFollowing,
      setReadingListProgress,
      markEmailVerified,
      completePasswordReset,
      deleteAccount,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {notice ? (
        <div className="bg-[#f4f0e6] text-sm border-b border-[var(--line)]">
          <p className="wrap py-2.5 m-0">{notice}</p>
        </div>
      ) : null}
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
