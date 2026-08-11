// src/styles/motion.js
// Mirrors the --duration-*/--ease-* tokens in index.css so gsap and
// motion (Framer Motion) animate on the same timing scale. Durations
// are exported in both ms (gsap-friendly via /1000) and seconds.

export const DURATION = {
  instant: 0.1,
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  slower: 0.6,
};

export const DURATION_MS = {
  instant: 100,
  fast: 150,
  base: 250,
  slow: 400,
  slower: 600,
};

// Cubic-bezier arrays for gsap's ease: "cubic-bezier(x1,y1,x2,y2)" or
// motion's [x1,y1,x2,y2] array form — same four numbers, two shapes.
export const EASE = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
  spring: [0.34, 1.56, 0.64, 1],
};

export const EASE_CSS = {
  out: `cubic-bezier(${EASE.out.join(',')})`,
  inOut: `cubic-bezier(${EASE.inOut.join(',')})`,
  spring: `cubic-bezier(${EASE.spring.join(',')})`,
};

// gsap wants a named ease string registered once, or the raw bezier
// string inline — export the string form for direct use:
// gsap.to(el, { duration: DURATION.base, ease: EASE_CSS.out })

// motion wants { duration, ease } in its transition prop, seconds:
// <motion.div transition={{ duration: DURATION.base, ease: EASE.out }} />
