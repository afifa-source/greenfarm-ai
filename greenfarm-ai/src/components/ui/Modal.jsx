import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

/** Generic centered modal — backdrop click, Escape, and the X all close it. */
export default function Modal({ open, onClose, title, icon, headerExtra, children, maxWidth = "max-w-2xl" }) {
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onClose?.();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm dark:bg-black/60"
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`relative max-h-[88vh] w-full ${maxWidth} overflow-y-auto rounded-3xl border border-black/[0.06] bg-canvas p-6 shadow-2xl dark:border-white/10 dark:bg-abyss-2 sm:p-7`}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {icon && (
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-harvest/10 text-harvest">
                    {icon}
                  </span>
                )}
                {title && <h2 className="font-display text-lg font-semibold text-ink dark:text-white sm:text-xl">{title}</h2>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {headerExtra}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="grid size-8 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink dark:text-mist/60 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
