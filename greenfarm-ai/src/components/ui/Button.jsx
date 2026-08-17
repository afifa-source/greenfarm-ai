import React from "react";
import { Link } from "react-router-dom";

const VARIANTS = {
  primary:
    "bg-gradient-to-b from-harvest-light to-harvest text-white shadow-lg shadow-harvest/25 hover:shadow-xl hover:shadow-harvest/35 hover:-translate-y-0.5 hover:brightness-105",
  ghost:
    "border border-ink/20 text-ink hover:bg-ink hover:text-white dark:border-white/20 dark:text-mist dark:hover:bg-white dark:hover:text-abyss",
  light:
    "bg-white text-horizon hover:bg-canvas-2 shadow-lg shadow-black/10",
  subtle:
    "bg-ink/5 text-ink hover:bg-ink/10 dark:bg-white/10 dark:text-mist dark:hover:bg-white/15",
};

const SIZES = {
  md: "px-6 py-3 text-[15px]",
  sm: "px-4 py-2 text-sm",
};

export default function Button({ to, href, variant = "primary", size = "md", className = "", children, ...props }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 whitespace-nowrap disabled:pointer-events-none disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-lg ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  if (to) return <Link to={to} className={cls} {...props}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{children}</a>;
  return <button type={props.type || "button"} className={cls} {...props}>{children}</button>;
}
