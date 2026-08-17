import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, getToken, setToken } from "../lib/api";

const SESSION_KEY = "gf_session";
const AuthContext = createContext(null);

function readSession() {
  try {
    return JSON.parse(window.localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  useEffect(() => {
    if (user) window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(SESSION_KEY);
  }, [user]);

  // Cached session renders instantly (avoids a login-flash on refresh); this
  // then confirms it against the real backend and signs the user out if the
  // token turned out to be invalid/expired.
  useEffect(() => {
    if (!getToken()) return;
    apiFetch("/auth/me")
      .then(setUser)
      .catch(() => {
        setToken(null);
        setUser(null);
      });
  }, []);

  async function signup({ name, phone, region, password, role, organization, farmerCount }) {
    try {
      const data = await apiFetch("/auth/signup", {
        method: "POST",
        auth: false,
        body: { name, phone, password, role, region, organization, farmer_count: farmerCount },
      });
      setToken(data.access_token);
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch (e) {
      return { ok: false, error: e.detail || "signup-failed" };
    }
  }

  async function login({ phone, password }) {
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        auth: false,
        body: { phone, password },
      });
      setToken(data.access_token);
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch (e) {
      return { ok: false, error: e.detail || "login-failed" };
    }
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  /** Demo-only stand-in for real Google OAuth (no client ID configured).
   * Uses two fixed, genuinely persisted backend accounts (one per role) so
   * the demo works end-to-end without a real OAuth flow, and without the
   * old localStorage version's "one shared account, role gets stuck" bug. */
  async function loginWithGoogle(role) {
    const phone = role === "officer" ? "google-demo-officer" : "google-demo-farmer";
    const name = role === "officer" ? "Ahsan Raza" : "Ahsan Khan";
    const loginRes = await login({ phone, password: "google-oauth" });
    if (loginRes.ok) return loginRes.user;
    const signupRes = await signup({ name, phone, region: "—", password: "google-oauth", role });
    return signupRes.ok ? signupRes.user : null;
  }

  /** Finishes the Sign-Up-only "Continue with Google" flow, once the user
   * has filled in the profile fields Google doesn't hand over (phone,
   * region, etc.) on the "Complete your profile" screen. */
  async function completeGoogleSignup({ role, phone, region, organization, farmerCount }) {
    const name = role === "officer" ? "Ahsan Raza" : "Ahsan Khan";
    return signup({ name, phone, region, password: "google-oauth", role, organization, farmerCount });
  }

  return (
    <AuthContext.Provider value={{ user, signup, login, logout, loginWithGoogle, completeGoogleSignup }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
