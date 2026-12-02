import type { Transition, Variants } from 'framer-motion';

/**
 * Orchiné Studio Motion System
 *
 * Synthesizes the 20 Principles of UX & Animation + 20 Ways to Make Beautiful AI Animations:
 * - Ease-out for entrances (EASE_OUT_CRISP), Ease-in-out for moves (EASE_SILK)
 * - No bounce on everyday UI (crisp cubic-bezier curves for drawers, modals, buttons, tabs)
 * - Gentle organic arc/spring reserved only for Orchéllia & hero/brand moments
 * - Scale to 0.97 on press (TACTILE_PRESS_MOTION)
 * - Stretch moving knobs 12% (KNOB_STRETCH_MOTION)
 * - Dropdowns/popovers at 150-250ms, start at 0.95, exits 20% shorter
 * - Stagger list rows by 30ms (LIST_STAGGER_VARIANTS)
 */

// 6. Slow in & slow out + 1. Ease-out for entrances / 9. Ease-in-out for moves
export const EASE_OUT_CRISP = [0.16, 1, 0.3, 1] as const;
export const EASE_ATELIER = EASE_OUT_CRISP;
export const EASE_SILK = [0.65, 0, 0.35, 1] as const;

// 9. Snappy timing + 15. Exits 20% shorter (Doherty Threshold < 200ms)
export const DURATION_SNAPPY = 0.16;
export const DURATION_POPOVER_IN = 0.2; // 200ms (within 150-250ms)
export const DURATION_POPOVER_OUT = 0.16; // 20% shorter exit
export const DURATION_DRAWER_IN = 0.26;
export const DURATION_DRAWER_OUT = 0.21; // ~20% shorter exit
export const DURATION_STAGED = 0.42;

// 13. No bounce on everyday UI — crisp tween transitions
export const TRANSITION_CRISP: Transition = {
  duration: DURATION_POPOVER_IN,
  ease: EASE_OUT_CRISP,
};

export const TRANSITION_MOVE: Transition = {
  duration: 0.24,
  ease: EASE_SILK,
};

// Shared layoutId pill/indicator transition (ease-in-out for moves, zero bounce)
export const TRANSITION_LAYOUT_PILL: Transition = {
  type: 'tween',
  duration: 0.22,
  ease: EASE_SILK,
};

// Organic spring reserved ONLY for Orchéllia & brand/hero moments
export const SPRING_ORCHID_ORGANIC: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 26,
  mass: 0.9,
};

// Backward-compatible aliases tuned to crisp, non-bouncy luxury feel
export const SPRING_SNAPPY: Transition = {
  duration: DURATION_SNAPPY,
  ease: EASE_OUT_CRISP,
};

export const SPRING_SILK_BOUNCE: Transition = SPRING_ORCHID_ORGANIC;

export const SPRING_FOLLOW_THROUGH: Transition = {
  duration: 0.32,
  ease: EASE_OUT_CRISP,
};

// 4. Scale to 0.97 on press + 14. Don't tween while held (instant crisp press)
export const TACTILE_PILL_MOTION = {
  whileHover: {
    scale: 1.02,
    y: -1,
    transition: { duration: 0.15, ease: EASE_OUT_CRISP },
  },
  whileTap: {
    scale: 0.97,
    y: 0,
    transition: { duration: 0.06, ease: EASE_OUT_CRISP },
  },
};

// 5. Stretch moving knobs 12% during active press/drag
export const KNOB_STRETCH_MOTION = {
  whileHover: {
    scale: 1.04,
    transition: { duration: 0.15, ease: EASE_OUT_CRISP },
  },
  whileTap: {
    scaleX: 1.12,
    scaleY: 0.92,
    transition: { duration: 0.08, ease: EASE_OUT_CRISP },
  },
};

// 10. Start popovers at 0.95 + 15. Make exits 20% shorter
export const POPOVER_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: -4 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: DURATION_POPOVER_IN, ease: EASE_OUT_CRISP },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: -2,
    transition: { duration: DURATION_POPOVER_OUT, ease: EASE_SILK },
  },
};

// 10. Exaggerated feedback pop (e.g. Add-to-Bag confirmation, badge updates)
export const EXAGGERATED_POP_VARIANTS: Variants = {
  initial: { scale: 0.92, opacity: 0, y: 4 },
  animate: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: EASE_OUT_CRISP },
  },
  exit: {
    scale: 0.95,
    opacity: 0,
    y: -3,
    transition: { duration: 0.14, ease: EASE_SILK },
  },
};

// 3. Stagger list rows by 30ms + 6. Stagger as details settle
export const LIST_STAGGER_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.04,
    },
  },
};

export const LIST_ROW_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: EASE_OUT_CRISP },
  },
};

// 3. Staging the focus + 5. Follow through for sections
export const SECTION_STAGE_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION_STAGED,
      ease: EASE_OUT_CRISP,
      staggerChildren: 0.05,
      delayChildren: 0.03,
    },
  },
};

export const ITEM_FOLLOW_THROUGH_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: EASE_OUT_CRISP },
  },
};

// 4. Pose to pose: Slide-over drawer & modal staging (No bounce, 20% shorter exit)
export const BACKDROP_STAGE_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.22, ease: EASE_OUT_CRISP },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.17, ease: EASE_SILK },
  },
};

export const DRAWER_POSE_VARIANTS: Variants = {
  hidden: { x: '100%', opacity: 0.92 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: DURATION_DRAWER_IN, ease: EASE_OUT_CRISP },
  },
  exit: {
    x: '100%',
    opacity: 0.92,
    transition: { duration: DURATION_DRAWER_OUT, ease: EASE_SILK },
  },
};

export const DRAWER_LEFT_POSE_VARIANTS: Variants = {
  hidden: { x: '-100%', opacity: 0.92 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: DURATION_DRAWER_IN, ease: EASE_OUT_CRISP },
  },
  exit: {
    x: '-100%',
    opacity: 0.92,
    transition: { duration: DURATION_DRAWER_OUT, ease: EASE_SILK },
  },
};

export const MODAL_POSE_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.22, ease: EASE_OUT_CRISP },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 6,
    transition: { duration: 0.17, ease: EASE_SILK },
  },
};

// 17. Masks for reveals & colour (GPU clip-path reveal)
export const MASK_REVEAL_VARIANTS: Variants = {
  hidden: { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
  visible: {
    clipPath: 'inset(0 0 0% 0)',
    opacity: 1,
    transition: { duration: 0.45, ease: EASE_OUT_CRISP },
  },
};

// 7. Moving in arcs: parabolic curved entrance for floating pills / notifications
export const ARC_TOAST_VARIANTS: Variants = {
  hidden: { opacity: 0, x: 20, y: 24, scale: 0.95 },
  visible: {
    opacity: 1,
    x: [20, 5, 0],
    y: [24, -4, 0],
    scale: 1,
    transition: {
      duration: 0.36,
      times: [0, 0.6, 1],
      ease: EASE_OUT_CRISP,
    },
  },
  exit: {
    opacity: 0,
    x: 12,
    y: 14,
    scale: 0.95,
    transition: { duration: 0.18, ease: EASE_SILK },
  },
};

// 11. Solid drawing in 3D: Card pose-to-pose flip (no bounce, overlapping crossfade)
export const CARD_POSE_VARIANTS: Variants = {
  initial: { opacity: 0, rotateY: -10, scale: 0.97 },
  animate: {
    opacity: 1,
    rotateY: 0,
    scale: 1,
    transition: { duration: 0.26, ease: EASE_OUT_CRISP },
  },
  exit: {
    opacity: 0,
    rotateY: 10,
    scale: 0.97,
    transition: { duration: 0.16, ease: EASE_SILK },
  },
};
