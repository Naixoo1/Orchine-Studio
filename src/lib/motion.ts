import type { Transition, Variants } from 'framer-motion';

/**
 * Orchiné Studio Motion System
 * Grounded in the 20 Principles of UX & Animation:
 * - Slow in & slow out (EASE_ATELIER, EASE_SILK)
 * - Snappy timing (SPRING_SNAPPY, DURATION_SNAPPY)
 * - Squash & stretch (SQUASH_STRETCH_TAP, SQUASH_POP)
 * - Anticipation wind-up & Follow through (STAGGER_FOLLOW_THROUGH)
 * - Staging the focus & Pose-to-pose (MODAL_STAGE, CARD_FLIP_POSE)
 * - Moving in arcs (ARC_FLOAT_KEYFRAMES)
 */

// 6. Slow in & slow out: luxury quintic-out & silk in-out curves
export const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;
export const EASE_SILK = [0.65, 0, 0.35, 1] as const;
export const EASE_ANTICIPATION = [0.36, 0, 0.66, -0.56] as const;

// 9. Snappy timing: immediate <200ms micro-interaction feedback (Doherty Threshold)
export const DURATION_SNAPPY = 0.16;
export const DURATION_STAGED = 0.48;

// Spring presets
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 32,
  mass: 0.8,
};

export const SPRING_SILK_BOUNCE: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 22,
  mass: 0.9,
};

export const SPRING_FOLLOW_THROUGH: Transition = {
  type: 'spring',
  stiffness: 280,
  damping: 24,
  mass: 1.05,
};

// 1. Squash & stretch + 2. Anticipation wind-up for tactile pill CTAs
export const TACTILE_PILL_MOTION = {
  whileHover: {
    scale: 1.03,
    y: -1.5,
    transition: SPRING_SNAPPY,
  },
  whileTap: {
    scaleX: 1.045,
    scaleY: 0.93,
    y: 1,
    transition: { duration: 0.09, ease: EASE_ATELIER },
  },
};

// 10. Exaggerated feedback pop (e.g. Add-to-Bag confirmation, badge updates)
export const EXAGGERATED_POP_VARIANTS: Variants = {
  initial: { scale: 0.65, opacity: 0, y: 6 },
  animate: {
    scale: [0.65, 1.18, 0.95, 1],
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      times: [0, 0.45, 0.75, 1],
      ease: EASE_ATELIER,
    },
  },
  exit: {
    scale: 0.85,
    opacity: 0,
    y: -6,
    transition: { duration: DURATION_SNAPPY, ease: EASE_SILK },
  },
};

// 3. Staging the focus + 5. Follow through for sections
export const SECTION_STAGE_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION_STAGED,
      ease: EASE_ATELIER,
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

export const ITEM_FOLLOW_THROUGH_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_FOLLOW_THROUGH,
  },
};

// 4. Pose to pose: Slide-over drawer & modal staging
export const BACKDROP_STAGE_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.24, ease: EASE_ATELIER },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_SILK },
  },
};

export const DRAWER_POSE_VARIANTS: Variants = {
  hidden: { x: '100%', opacity: 0.85 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 340,
      damping: 34,
      mass: 0.9,
    },
  },
  exit: {
    x: '100%',
    opacity: 0.85,
    transition: { duration: 0.22, ease: EASE_SILK },
  },
};

export const MODAL_POSE_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.94, y: 14 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SPRING_SILK_BOUNCE,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 8,
    transition: { duration: 0.16, ease: EASE_SILK },
  },
};

// 7. Moving in arcs: parabolic curved entrance for floating pills / notifications
export const ARC_TOAST_VARIANTS: Variants = {
  hidden: { opacity: 0, x: 24, y: 28, scale: 0.86, rotate: 3 },
  visible: {
    opacity: 1,
    x: [24, 6, 0],
    y: [28, -6, 0],
    scale: [0.86, 1.05, 1],
    rotate: [3, -1.5, 0],
    transition: {
      duration: 0.45,
      times: [0, 0.6, 1],
      ease: EASE_ATELIER,
    },
  },
  exit: {
    opacity: 0,
    x: 16,
    y: 16,
    scale: 0.92,
    transition: { duration: 0.18, ease: EASE_SILK },
  },
};

// 11. Solid drawing in 3D: Card pose-to-pose flip
export const CARD_POSE_VARIANTS: Variants = {
  initial: { opacity: 0, rotateY: -14, scale: 0.96 },
  animate: {
    opacity: 1,
    rotateY: 0,
    scale: 1,
    transition: { duration: 0.32, ease: EASE_ATELIER },
  },
  exit: {
    opacity: 0,
    rotateY: 14,
    scale: 0.96,
    transition: { duration: 0.16, ease: EASE_SILK },
  },
};
