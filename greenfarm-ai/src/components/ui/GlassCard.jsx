import React from "react";

/**
 * Frosted-glass surface used across dashboard/enterprise sections.
 * `tint` adds a faint brand-color wash behind the blur.
 */
export default function GlassCard({ className = "", tint, children, ...props }) {
  const tintCls = tint === "harvest"
    ? "bg-harvest/[0.06] dark:bg-harvest/[0.08]"
    : tint === "field"
    ? "bg-field/[0.06] dark:bg-field/[0.08]"
    : "bg-white/70 dark:bg-white/[0.04]";

  return (
    <div
      className={`rounded-2xl border border-black/[0.06] dark:border-white/10 backdrop-blur-xl shadow-[0_8px_30px_rgba(27,36,64,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] ${tintCls} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
