import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sprout, Users } from "lucide-react";
import Reveal from "../components/Reveal";
import Button from "../components/ui/Button";
import GoogleButton from "../components/GoogleButton";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useRole } from "../context/RoleContext";

export default function Signup() {
  const { t } = useLanguage();
  const { signup, completeGoogleSignup } = useAuth();
  const { role, setRole } = useRole();
  const navigate = useNavigate();
  const a = t.auth;
  const g = t.googleProfile;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [region, setRegion] = useState("");
  const [organization, setOrganization] = useState("");
  const [farmerCount, setFarmerCount] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [googleStep, setGoogleStep] = useState(false);
  const [formError, setFormError] = useState("");

  function describeAuthError(err) {
    if (err === "exists" || /already exists/i.test(err || "")) return a.errPhoneExists;
    return a.errServerUnreachable;
  }

  const isOfficer = role === "officer";

  function validateField(field, value) {
    switch (field) {
      case "name":
        return value.trim() ? "" : a.errNameRequired;
      case "phone": {
        const cleaned = value.trim().replace(/[\s\-()]/g, "");
        if (!cleaned || !/^\+?\d+$/.test(cleaned)) return a.errPhoneInvalid;
        const digits = cleaned.replace(/\D/g, "");
        return digits.length >= 10 ? "" : a.errPhoneInvalid;
      }
      case "organization":
        return isOfficer && !value.trim() ? a.errOrganizationRequired : "";
      case "region":
        return value.trim() ? "" : a.errRegionRequired;
      case "farmerCount":
        return value.trim() === "" || !isNaN(Number(value)) ? "" : a.errFarmerCountInvalid;
      case "password":
        return value.length >= 6 ? "" : a.errPasswordShort;
      default:
        return "";
    }
  }

  function handleChange(field, setter) {
    return (e) => {
      const v = e.target.value;
      setter(v);
      setErrors((prev) => (prev[field] ? { ...prev, [field]: validateField(field, v) } : prev));
    };
  }

  function handleBlur(field, value) {
    return () => setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    const fields = ["name", "phone", "region", "farmerCount", "password", ...(isOfficer ? ["organization"] : [])];
    const values = { name, phone, region, organization, farmerCount, password };
    const nextErrors = {};
    fields.forEach((f) => {
      const err = validateField(f, values[f]);
      if (err) nextErrors[f] = err;
    });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    const res = await signup({
      name, phone, region, password, role,
      organization: isOfficer ? organization : undefined,
      farmerCount: isOfficer && farmerCount ? Number(farmerCount) : undefined,
    });
    if (!res.ok) {
      setFormError(describeAuthError(res.error));
      return;
    }
    navigate(isOfficer ? "/officer-dashboard" : "/add-land");
  }

  async function handleFinishGoogle(e) {
    e.preventDefault();
    setFormError("");
    const fields = ["phone", "region", "farmerCount", ...(isOfficer ? ["organization"] : [])];
    const values = { phone, region, organization, farmerCount };
    const nextErrors = {};
    fields.forEach((f) => {
      const err = validateField(f, values[f]);
      if (err) nextErrors[f] = err;
    });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    const res = await completeGoogleSignup({
      role, phone, region,
      organization: isOfficer ? organization : undefined,
      farmerCount: isOfficer && farmerCount ? Number(farmerCount) : undefined,
    });
    if (!res.ok) {
      setFormError(describeAuthError(res.error));
      return;
    }
    navigate(isOfficer ? "/officer-dashboard" : "/add-land");
  }

  const fieldClass = (field) =>
    `rounded-lg border px-3.5 py-2.5 text-[15px] text-ink outline-none dark:bg-white/[0.04] dark:text-white ${
      errors[field]
        ? "border-signal focus:border-signal dark:border-signal"
        : "border-ink/15 bg-canvas focus:border-harvest dark:border-white/15"
    } ${errors[field] ? "bg-signal/5" : "bg-canvas"}`;

  if (googleStep) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center px-6 pt-32 pb-20">
        <Reveal className="w-full max-w-[440px] rounded-2xl border border-black/[0.06] bg-white p-9 shadow-2xl shadow-ink/10 dark:border-white/10 dark:bg-white/[0.04]">
          <span className="mb-2 block font-mono text-xs tracking-[0.14em] text-harvest">{t.nav.signup}</span>
          <h1 className="font-display text-[28px] font-semibold text-ink dark:text-white">{g.title}</h1>
          <p className="mt-2 text-sm text-ink-soft dark:text-mist/70">{g.subtitle}</p>

          <form className="mt-6 flex flex-col gap-4" onSubmit={handleFinishGoogle} noValidate>
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.phoneLabel}</span>
              <input
                type="tel" value={phone} onChange={handleChange("phone", setPhone)} onBlur={handleBlur("phone", phone)}
                className={fieldClass("phone")}
              />
              {errors.phone && <span className="mt-0.5 text-[11px] text-signal">{errors.phone}</span>}
            </label>

            {isOfficer && (
              <label className="flex flex-col gap-1.5 text-left">
                <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.organizationLabel}</span>
                <input
                  type="text" value={organization} onChange={handleChange("organization", setOrganization)} onBlur={handleBlur("organization", organization)}
                  placeholder={a.organizationPlaceholder}
                  className={fieldClass("organization")}
                />
                {errors.organization && <span className="mt-0.5 text-[11px] text-signal">{errors.organization}</span>}
              </label>
            )}

            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.regionLabel}</span>
              <input
                type="text" value={region} onChange={handleChange("region", setRegion)} onBlur={handleBlur("region", region)}
                className={fieldClass("region")}
              />
              {errors.region && <span className="mt-0.5 text-[11px] text-signal">{errors.region}</span>}
            </label>

            {isOfficer && (
              <label className="flex flex-col gap-1.5 text-left">
                <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.farmerCountLabel}</span>
                <input
                  type="number" min="0" value={farmerCount} onChange={handleChange("farmerCount", setFarmerCount)} onBlur={handleBlur("farmerCount", farmerCount)}
                  className={fieldClass("farmerCount")}
                />
                {errors.farmerCount && <span className="mt-0.5 text-[11px] text-signal">{errors.farmerCount}</span>}
              </label>
            )}

            {formError && <p className="text-sm text-signal">{formError}</p>}
            <Button type="submit" className="mt-1.5 justify-center">{g.finishCta}</Button>
          </form>
        </Reveal>
      </section>
    );
  }

  return (
    <section className="flex min-h-[70vh] items-center justify-center px-6 pt-32 pb-20">
      <Reveal className="w-full max-w-[440px] rounded-2xl border border-black/[0.06] bg-white p-9 shadow-2xl shadow-ink/10 dark:border-white/10 dark:bg-white/[0.04]">
        <span className="mb-2 block font-mono text-xs tracking-[0.14em] text-harvest">{t.nav.signup}</span>
        <h1 className="font-display text-[28px] font-semibold text-ink dark:text-white">{a.signupTitle}</h1>
        <p className="mt-2 text-sm text-ink-soft dark:text-mist/70">{a.signupSub}</p>

        <div className="mt-6 flex gap-2">
          {[
            { key: "farmer", label: t.common.roleFarmer, Icon: Sprout },
            { key: "officer", label: t.common.roleOfficer, Icon: Users },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setRole(key)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                role === key
                  ? "border-field bg-field/10 text-field dark:text-field-light"
                  : "border-ink/15 text-ink-soft dark:border-white/15 dark:text-mist/70"
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          <GoogleButton onAuth={() => setGoogleStep(true)} />
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-ink-soft dark:text-mist/50">
          <span className="h-px flex-1 bg-ink/10 dark:bg-white/10" />
          {a.orDivider}
          <span className="h-px flex-1 bg-ink/10 dark:bg-white/10" />
        </div>

        <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.nameLabel}</span>
            <input
              type="text" value={name} onChange={handleChange("name", setName)} onBlur={handleBlur("name", name)}
              className={fieldClass("name")}
            />
            {errors.name && <span className="mt-0.5 text-[11px] text-signal">{errors.name}</span>}
          </label>

          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.phoneLabel}</span>
            <input
              type="tel" value={phone} onChange={handleChange("phone", setPhone)} onBlur={handleBlur("phone", phone)}
              className={fieldClass("phone")}
            />
            {errors.phone && <span className="mt-0.5 text-[11px] text-signal">{errors.phone}</span>}
          </label>

          {isOfficer && (
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.organizationLabel}</span>
              <input
                type="text" value={organization} onChange={handleChange("organization", setOrganization)} onBlur={handleBlur("organization", organization)}
                placeholder={a.organizationPlaceholder}
                className={fieldClass("organization")}
              />
              {errors.organization && <span className="mt-0.5 text-[11px] text-signal">{errors.organization}</span>}
            </label>
          )}

          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.regionLabel}</span>
            <input
              type="text" value={region} onChange={handleChange("region", setRegion)} onBlur={handleBlur("region", region)}
              className={fieldClass("region")}
            />
            {errors.region && <span className="mt-0.5 text-[11px] text-signal">{errors.region}</span>}
          </label>

          {isOfficer && (
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.farmerCountLabel}</span>
              <input
                type="number" min="0" value={farmerCount} onChange={handleChange("farmerCount", setFarmerCount)} onBlur={handleBlur("farmerCount", farmerCount)}
                className={fieldClass("farmerCount")}
              />
              {errors.farmerCount && <span className="mt-0.5 text-[11px] text-signal">{errors.farmerCount}</span>}
            </label>
          )}

          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-ink dark:text-mist">{a.passwordLabel}</span>
            <input
              type="password" value={password} onChange={handleChange("password", setPassword)} onBlur={handleBlur("password", password)}
              className={fieldClass("password")}
            />
            {errors.password && <span className="mt-0.5 text-[11px] text-signal">{errors.password}</span>}
          </label>

          {formError && <p className="text-sm text-signal">{formError}</p>}
          <Button type="submit" className="mt-1.5 justify-center">{a.submitSignup}</Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft dark:text-mist/70">
          {a.haveAccount} <Link to="/login" className="font-semibold text-harvest hover:underline">{a.switchToLogin}</Link>
        </p>
      </Reveal>
    </section>
  );
}
