import React, { useMemo } from "react";
import { motion } from "framer-motion";

// Deterministic pseudo-random positions so particles don't reshuffle on
// every re-render (a plain Math.random() in render would do that).
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/**
 * A small illustrative "living field" scene — sun, drifting clouds, a
 * swaying crop row, and a drifting particle field — standing in for the
 * cinematic background video premium AgTech sites use (no video asset,
 * GPU-cheap, self-contained). Layered under the ambient color glow + grid
 * for depth.
 */
export default function AmbientField({ className = "" }) {
  const particles = useMemo(() => {
    const rand = seededRandom(42);
    return Array.from({ length: 16 }).map((_, i) => ({
      id: i,
      left: 4 + rand() * 92,
      top: 6 + rand() * 88,
      size: 2 + rand() * 3,
      duration: 6 + rand() * 8,
      delay: rand() * 6,
      drift: 14 + rand() * 22,
    }));
  }, []);

  return (
    <div className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      {/* Ambient color glow */}
      <motion.div
        className="absolute -left-16 top-[-10%] size-[420px] rounded-full bg-harvest/40 blur-[70px] dark:bg-harvest/30"
        animate={{ x: [0, 70, -30, 0], y: [0, 40, 80, 0], scale: [1, 1.15, 0.95, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-6%] top-[8%] size-[380px] rounded-full bg-harvest/25 blur-[75px] dark:bg-harvest/18"
        animate={{ x: [0, -60, 40, 0], y: [0, 60, -40, 0], scale: [1, 0.9, 1.15, 1] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-[32%] bottom-[-10%] size-[340px] rounded-full bg-harvest/20 blur-[75px] dark:bg-harvest/14"
        animate={{ x: [0, 50, -50, 0], y: [0, -30, 30, 0], scale: [1, 1.1, 0.92, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(27,36,64,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(27,36,64,0.08) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse 70% 55% at 50% 15%, black 40%, transparent 100%)",
        }}
      />

      {/* Illustrative scene: sun, clouds, swaying crop row */}
      <svg className="absolute inset-0 h-full w-full opacity-70 dark:opacity-40" preserveAspectRatio="xMidYMax slice" viewBox="0 0 1280 640">
        <motion.circle
          cx="1060" cy="90" r="46"
          className="fill-harvest/50 dark:fill-harvest/40"
          style={{ transformOrigin: "1060px 90px" }}
          animate={{ opacity: [0.5, 0.8, 0.5], scale: [1, 1.12, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.g animate={{ x: [0, 40, 0] }} transition={{ duration: 34, repeat: Infinity, ease: "easeInOut" }}>
          <ellipse cx="220" cy="120" rx="70" ry="22" className="fill-ink/[0.05] dark:fill-white/[0.06]" />
          <ellipse cx="270" cy="110" rx="50" ry="18" className="fill-ink/[0.05] dark:fill-white/[0.06]" />
        </motion.g>
        <motion.g animate={{ x: [0, -55, 0] }} transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}>
          <ellipse cx="760" cy="70" rx="60" ry="18" className="fill-ink/[0.04] dark:fill-white/[0.05]" />
        </motion.g>

        {/* Satellite connection network */}
        {(() => {
          const nodes = [
            { x: 180, y: 130 },
            { x: 520, y: 85 },
            { x: 860, y: 175 },
            { x: 1150, y: 110 },
          ];
          return (
            <g className="text-harvest/60 dark:text-harvest-light/45">
              {nodes.slice(0, -1).map((n, i) => {
                const next = nodes[i + 1];
                return (
                  <motion.path
                    key={`link-${i}`}
                    d={`M ${n.x} ${n.y} L ${next.x} ${next.y}`}
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="5 6"
                    fill="none"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: [0, 0.8, 0.8, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}
                  />
                );
              })}
              {nodes.map((n, i) => (
                <motion.circle
                  key={`node-${i}`}
                  cx={n.x} cy={n.y} r="4"
                  fill="currentColor"
                  style={{ transformOrigin: `${n.x}px ${n.y}px` }}
                  animate={{ scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
                />
              ))}
            </g>
          );
        })()}

        {/* Floating satellite glyphs */}
        {[{ x: 150, y: 60, dur: 26 }, { x: 900, y: 100, dur: 32 }].map((s, i) => (
          <motion.g
            key={i}
            animate={{ x: [0, 30, 0], y: [0, -16, 0] }}
            transition={{ duration: s.dur, repeat: Infinity, ease: "easeInOut" }}
            className="text-ink/30 dark:text-white/25"
          >
            <g transform={`translate(${s.x} ${s.y}) rotate(35)`}>
              <rect x="-7" y="-5" width="14" height="10" rx="2" fill="currentColor" />
              <line x1="-7" y1="0" x2="-18" y2="0" stroke="currentColor" strokeWidth="2" />
              <line x1="7" y1="0" x2="18" y2="0" stroke="currentColor" strokeWidth="2" />
              <circle cx="0" cy="-11" r="2.5" fill="currentColor" />
            </g>
          </motion.g>
        ))}

        {/* Drone flying over the crop row */}
        <motion.g
          animate={{ x: [-120, 1400] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          className="text-ink/40 dark:text-white/35"
        >
          <motion.g
            animate={{ y: [0, -10, 0, 10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            transform="translate(0 400)"
          >
            <line x1="-9" y1="-5" x2="-20" y2="-17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="9" y1="-5" x2="20" y2="-17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="-9" y1="5" x2="-20" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="9" y1="5" x2="20" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <motion.circle
              cx="-20" cy="-17" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.4"
              animate={{ scaleX: [1, 0.3, 1] }} transition={{ duration: 0.3, repeat: Infinity, ease: "linear" }}
              style={{ transformOrigin: "-20px -17px" }}
            />
            <motion.circle
              cx="20" cy="-17" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.4"
              animate={{ scaleX: [1, 0.3, 1] }} transition={{ duration: 0.3, repeat: Infinity, ease: "linear", delay: 0.08 }}
              style={{ transformOrigin: "20px -17px" }}
            />
            <motion.circle
              cx="-20" cy="17" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.4"
              animate={{ scaleX: [1, 0.3, 1] }} transition={{ duration: 0.3, repeat: Infinity, ease: "linear", delay: 0.15 }}
              style={{ transformOrigin: "-20px 17px" }}
            />
            <motion.circle
              cx="20" cy="17" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.4"
              animate={{ scaleX: [1, 0.3, 1] }} transition={{ duration: 0.3, repeat: Infinity, ease: "linear", delay: 0.22 }}
              style={{ transformOrigin: "20px 17px" }}
            />
            <rect x="-9" y="-5" width="18" height="10" rx="2.5" fill="currentColor" />
          </motion.g>
        </motion.g>

        {Array.from({ length: 14 }).map((_, i) => {
          const x = 40 + i * 90;
          const delay = (i % 4) * 0.4;
          return (
            <motion.line
              key={i}
              x1={x} y1="640" x2={x} y2="570"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              className="text-field/25 dark:text-field-light/20"
              style={{ transformOrigin: `${x}px 640px` }}
              animate={{ rotate: [-6, 6, -6] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay }}
            />
          );
        })}
      </svg>

      <motion.div
        className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-harvest to-transparent"
        initial={{ top: "8%", opacity: 0 }}
        animate={{ top: ["8%", "70%", "8%"], opacity: [0, 0.8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Drifting particles */}
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-harvest/60 dark:bg-harvest-light/50"
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }}
          animate={{ y: [0, -p.drift, 0], opacity: [0, 0.9, 0] }}
          transition={{ duration: p.duration, repeat: Infinity, ease: "easeInOut", delay: p.delay }}
        />
      ))}
    </div>
  );
}
