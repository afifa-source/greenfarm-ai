import React from "react";

// Lucide doesn't ship brand/logo marks by design, so these three are small
// local SVGs (viewBox 0 0 24 24, single currentColor path) sized to match
// the lucide icons used everywhere else in the footer/nav.

export function FacebookIcon({ size = 18, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" {...props}>
      <path d="M13.5 21v-7.5h2.5l.4-3H13.5V8.5c0-.87.24-1.46 1.5-1.46h1.6V4.35C16.3 4.24 15.4 4.15 14.36 4.15c-2.4 0-4.05 1.47-4.05 4.16V10.5H7.8v3h2.5V21h3.2z" />
    </svg>
  );
}

export function InstagramIcon({ size = 18, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function XIcon({ size = 18, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" {...props}>
      <path d="M14.1 10.6 20.7 3h-2.1l-5.6 6.4L8.6 3H3.3l6.8 9.8-6.8 7.7h2.1l5.9-6.7 4.8 6.7h5.3l-7.1-10.2ZM12 11.9l-.7-1L6 5.1h2.1l4.4 6.2.7 1 5.7 8h-2.1l-4.8-6.4Z" />
    </svg>
  );
}
