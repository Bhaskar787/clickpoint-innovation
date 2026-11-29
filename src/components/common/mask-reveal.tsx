"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Slides its content up out of a mask when it scrolls into view — used for section headings.
 *
 * The in-view observer sits on the *mask* (always visible), not on the sliding child: the child
 * starts clipped by the mask, and IntersectionObserver treats clipped content as not visible,
 * so observing it directly would never fire. Under reduced motion the reveal is instant.
 */
export function MaskReveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className="-mb-[0.08em] block overflow-hidden pb-[0.08em]"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "-40px" }}
    >
      <motion.span
        className="block"
        variants={{ hidden: { y: "105%" }, shown: { y: "0%" } }}
        // Same markup on server and client; reduced motion only changes timing (instant reveal)
        transition={reduce ? { duration: 0 } : { duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}
