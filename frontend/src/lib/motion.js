// Shared Framer Motion variants — single source of truth so sections animate consistently.
export const EASE = [0.22, 1, 0.36, 1];

// Landing section reveal (slower, larger offset).
export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease: EASE },
  }),
};

// Compact reveal used inside dense data views (report cards).
export const fadeUpFast = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.05, ease: EASE },
  }),
};
