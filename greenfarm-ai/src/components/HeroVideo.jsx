import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Phone-sized screens get the lightweight AmbientField (SVG/CSS) background
// instead, to keep data usage down on small/budget devices.
function shouldUseVideo() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerWidth < 640) return false;
  return true;
}

export default function HeroVideo({ className = "" }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(shouldUseVideo());
  }, []);

  if (!enabled) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4, delay: 0.2 }}
      className={`absolute inset-0 -z-20 overflow-hidden ${className}`}
    >
      <video
        className="h-full w-full object-cover"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster="/video/hero-field-poster.jpg"
      >
        <source src="/video/hero-field.webm" type="video/webm" />
        <source src="/video/hero-field.mp4" type="video/mp4" />
      </video>
      {/* Horizontal mask: fully solid over the left text column for 100%
          legibility, fading to fully transparent by mid-frame so the right
          half of the footage renders completely clear/unwashed. */}
      <div className="absolute inset-0 bg-gradient-to-r from-canvas from-0% via-canvas/55 via-38% to-transparent to-62% dark:from-abyss dark:from-0% dark:via-abyss/60 dark:via-38% dark:to-transparent dark:to-62%" />
      {/* Slight top fade so the video doesn't fight the header */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-canvas/70 to-transparent dark:from-abyss/70" />
    </motion.div>
  );
}
