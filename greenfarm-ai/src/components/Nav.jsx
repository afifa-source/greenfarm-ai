import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, Sprout, TrendingUp, Bug, Leaf, MapPin, Droplet, BarChart3,
  ChevronDown, Home as HomeIcon,
} from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import RoleSwitcher from "./RoleSwitcher";
import Button from "./ui/Button";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { FEATURES_MENU_META } from "../data/translations";

const FEATURE_ICONS = { trend: TrendingUp, bug: Bug, leaf: Leaf, sprout: Sprout, drop: Droplet, chart: BarChart3 };

const NAV_LINK_CLASS = ({ isActive }) =>
  `relative whitespace-nowrap text-sm font-medium transition-colors ${
    isActive ? "text-harvest" : "text-ink-soft hover:text-harvest dark:text-mist/80 dark:hover:text-harvest-light"
  }`;

const MOBILE_LINK_CLASS = "rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink hover:bg-canvas-2 dark:text-mist dark:hover:bg-white/10";

// "Features" nav item — desktop hover/click dropdown or a mobile accordion.
// Unauthenticated clicks always go to /signup instead of the real page.
function FeaturesMenu({ variant = "desktop", onNavigate, label }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (variant !== "desktop" || !open) return;
    function onOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    }
    function onEscape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [variant, open]);

  function handleSelect(item) {
    setOpen(false);
    onNavigate?.();
    navigate(user ? item.to : "/signup");
  }

  if (variant === "mobile") {
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`flex w-full items-center justify-between ${MOBILE_LINK_CLASS}`}
        >
          {label}
          <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden pl-2"
            >
              {FEATURES_MENU_META.map((item) => {
                const Icon = FEATURE_ICONS[item.icon];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2.5 text-left text-sm text-ink-soft hover:bg-canvas-2 dark:text-mist/80 dark:hover:bg-white/10"
                  >
                    <Icon size={15} className="mt-0.5 shrink-0 text-harvest" />
                    <span>{t.featuresMenu[item.key].title}</span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className={`flex items-center gap-1 whitespace-nowrap text-sm font-medium transition-colors ${
          open ? "text-harvest" : "text-ink-soft hover:text-harvest dark:text-mist/80 dark:hover:text-harvest-light"
        }`}
      >
        {label}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-1/2 top-full z-50 mt-3 w-[360px] -translate-x-1/2 rounded-2xl border border-black/[0.06] bg-white p-2 shadow-2xl shadow-ink/10 dark:border-white/10 dark:bg-abyss-2"
          >
            {FEATURES_MENU_META.map((item) => {
              const Icon = FEATURE_ICONS[item.icon];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-canvas-2 dark:hover:bg-white/[0.06]"
                >
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-harvest/10 text-harvest">
                    <Icon size={15} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink dark:text-white">{t.featuresMenu[item.key].title}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-ink-soft dark:text-mist/60">{t.featuresMenu[item.key].desc}</span>
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Nav() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const APP_LINKS = [
    { to: "/", label: t.nav.home, Icon: HomeIcon },
    { to: "/crop-planner", label: t.nav.cropPlanner, Icon: MapPin },
    { to: "/mandi-rates", label: t.nav.mandiRates, Icon: TrendingUp },
    { to: "/pest-ai", label: t.nav.pestAI, Icon: Bug },
    { to: "/carbon-credits", label: t.nav.carbonCredits, Icon: Leaf },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-black/5 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-abyss/75"
          : "border-black/[0.04] bg-transparent dark:border-white/[0.06]"
      }`}
    >
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-6 py-4">
        <Link to="/" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-2 font-display text-2xl font-semibold text-ink dark:text-white">
          <span className="grid size-8 place-items-center rounded-full bg-harvest text-white">
            <Sprout size={17} />
          </span>
          GreenFarm<span className="text-harvest">AI</span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-6 lg:flex">
          {user ? (
            APP_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={NAV_LINK_CLASS}>
                {l.label}
              </NavLink>
            ))
          ) : (
            <>
              <NavLink to="/why-it-matters" className={NAV_LINK_CLASS}>{t.nav.whyItMatters}</NavLink>
              <NavLink to="/how-it-works" className={NAV_LINK_CLASS}>{t.nav.howItWorks}</NavLink>
              <FeaturesMenu variant="desktop" label={t.nav.features} />
              <NavLink to="/#testimonials" className={NAV_LINK_CLASS}>{t.nav.reviews}</NavLink>
              <NavLink to="/contact" className={NAV_LINK_CLASS}>{t.nav.contact}</NavLink>
            </>
          )}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {isHomePage && <RoleSwitcher />}
          <ThemeToggle />
          <LanguageSwitcher />
          {user ? (
            <button type="button" onClick={logout} className="text-sm font-medium text-ink-soft hover:text-harvest dark:text-mist/80">
              {t.nav.logout}
            </button>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-ink-soft hover:text-harvest dark:text-mist/80">
                {t.nav.login}
              </Link>
              <Button to="/signup" size="sm">{t.nav.signup}</Button>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
          className="grid size-9 place-items-center rounded-full border border-ink/15 text-ink lg:hidden dark:border-white/15 dark:text-mist"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-black/5 bg-white/95 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-abyss/95"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {user ? (
                APP_LINKS.map((l) => (
                  <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className={MOBILE_LINK_CLASS}>
                    {l.label}
                  </Link>
                ))
              ) : (
                <>
                  <Link to="/why-it-matters" onClick={() => setOpen(false)} className={MOBILE_LINK_CLASS}>{t.nav.whyItMatters}</Link>
                  <Link to="/how-it-works" onClick={() => setOpen(false)} className={MOBILE_LINK_CLASS}>{t.nav.howItWorks}</Link>
                  <FeaturesMenu variant="mobile" label={t.nav.features} onNavigate={() => setOpen(false)} />
                  <Link to="/#testimonials" onClick={() => setOpen(false)} className={MOBILE_LINK_CLASS}>{t.nav.reviews}</Link>
                  <Link to="/contact" onClick={() => setOpen(false)} className={MOBILE_LINK_CLASS}>{t.nav.contact}</Link>
                </>
              )}
              <div className="my-2 flex items-center gap-3 border-t border-black/5 pt-4 dark:border-white/10">
                {isHomePage && <RoleSwitcher />}
                <ThemeToggle />
                <LanguageSwitcher />
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={() => { logout(); setOpen(false); }}
                  className="mt-1 rounded-lg px-2 py-2.5 text-left text-[15px] font-medium text-ink hover:bg-canvas-2 dark:text-mist dark:hover:bg-white/10"
                >
                  {t.nav.logout}
                </button>
              ) : (
                <div className="mt-2 flex flex-col gap-2">
                  <Link to="/login" onClick={() => setOpen(false)} className="rounded-lg px-2 py-2.5 text-[15px] font-medium text-ink hover:bg-canvas-2 dark:text-mist dark:hover:bg-white/10">
                    {t.nav.login}
                  </Link>
                  <Button to="/signup" onClick={() => setOpen(false)} className="justify-center">{t.nav.signup}</Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
