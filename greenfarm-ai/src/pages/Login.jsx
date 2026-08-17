import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Reveal from "../components/Reveal";
import Button from "../components/ui/Button";
import GoogleButton from "../components/GoogleButton";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useRole } from "../context/RoleContext";
import { useField } from "../context/FieldContext";

export default function Login() {
  const { t } = useLanguage();
  const { login, loginWithGoogle } = useAuth();
  const { role } = useRole();
  const { field } = useField();
  const navigate = useNavigate();
  const a = t.auth;

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const postAuthPath = field ? "/dashboard" : "/add-land";

  async function onSubmit(e) {
    e.preventDefault();
    if (!phone || !password) {
      setError(a.errorRequired);
      return;
    }
    const res = await login({ phone, password });
    if (!res.ok) {
      setError(a.errorNoUser);
      return;
    }
    navigate(res.user.role === "officer" ? "/officer-dashboard" : postAuthPath);
  }

  return (
    <section className="flex min-h-[70vh] items-center justify-center px-6 pt-32 pb-20">
      <Reveal className="w-full max-w-[420px] rounded-2xl border border-black/[0.06] bg-white p-9 shadow-2xl shadow-ink/10 dark:border-white/10 dark:bg-white/[0.04]">
        <span className="mb-2 block font-mono text-xs tracking-[0.14em] text-harvest">{t.nav.login}</span>
        <h1 className="font-display text-[28px] font-semibold text-ink dark:text-white">{a.loginTitle}</h1>
        <p className="mt-2 text-sm text-ink-soft dark:text-mist/70">{a.loginSub}</p>

        <div className="mt-6">
          <GoogleButton onAuth={async () => { const s = await loginWithGoogle(role); if (s) navigate(s.role === "officer" ? "/officer-dashboard" : postAuthPath); }} />
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-ink-soft dark:text-mist/50">
          <span className="h-px flex-1 bg-ink/10 dark:bg-white/10" />
          {a.orDivider}
          <span className="h-px flex-1 bg-ink/10 dark:bg-white/10" />
        </div>

        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.phoneLabel}</span>
            <input
              type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.passwordLabel}</span>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-ink/15 bg-canvas px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-harvest dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
            />
          </label>
          {error && <p className="text-sm text-signal">{error}</p>}
          <Button type="submit" className="mt-1.5 justify-center">{a.submitLogin}</Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft dark:text-mist/70">
          {a.noAccount} <Link to="/signup" className="font-semibold text-harvest hover:underline">{a.switchToSignup}</Link>
        </p>
      </Reveal>
    </section>
  );
}
