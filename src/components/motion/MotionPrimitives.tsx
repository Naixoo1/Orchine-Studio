'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useStudioStore } from '@/store/useStudioStore';
import { formatPrice } from '@/data/scarves';
import {
  SECTION_STAGE_VARIANTS,
  ARC_TOAST_VARIANTS,
  TACTILE_PILL_MOTION,
  MASK_REVEAL_VARIANTS,
  EASE_ATELIER,
  EASE_SILK,
} from '@/lib/motion';

interface AtelierSectionProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
}

/**
 * 3. Staging the focus + 5. Follow through + 6. Slow in & slow out
 * Reveals sections smoothly as they enter the viewport.
 */
export function AtelierSection({ children, id, className = '' }: AtelierSectionProps) {
  return (
    <motion.section
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={SECTION_STAGE_VARIANTS}
      className={className}
    >
      {children}
    </motion.section>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
}

/**
 * 11. Solid drawing in 3D + 5. Follow through + 9. Snappy timing
 * Subtle perspective-aware 3D tilt on pointer hover without layout shift.
 */
export function TiltCard({
  children,
  className = '',
  onClick,
  maxTilt = 4.5,
}: TiltCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 260,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 260,
    damping: 26,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
        transformStyle: 'preserve-3d',
      }}
      whileHover={{ y: -4, transition: { duration: 0.18, ease: EASE_ATELIER } }}
      className={className}
    >
      {children}
    </motion.article>
  );
}

/**
 * 13. Fitts's Law + 14. Bigger hit areas + 20. Frequency of use + 7. Moving in arcs
 * Persistent quick-access bag pill whenever items are in the cart.
 */
export function FloatingBagPill() {
  const cart = useStudioStore((state) => state.cart);
  const isBagOpen = useStudioStore((state) => state.isBagOpen);
  const openBag = useStudioStore((state) => state.openBag);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const [justUpdated, setJustUpdated] = useState(false);
  const prevCountRef = useRef(totalItems);

  useEffect(() => {
    if (totalItems > prevCountRef.current) {
      setJustUpdated(true);
      const t = setTimeout(() => setJustUpdated(false), 600);
      prevCountRef.current = totalItems;
      return () => clearTimeout(t);
    }
    prevCountRef.current = totalItems;
  }, [totalItems]);

  return (
    <AnimatePresence>
      {totalItems > 0 && !isBagOpen && (
        <motion.button
          key="floating-bag-pill"
          variants={ARC_TOAST_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={openBag}
          whileHover={TACTILE_PILL_MOTION.whileHover}
          whileTap={TACTILE_PILL_MOTION.whileTap}
          aria-label={`Open Atelier Bag (${totalItems} items, ${formatPrice(subtotal)})`}
          className="fixed bottom-6 left-6 z-40 min-h-[44px] px-4 py-2.5 rounded-full bg-white text-[#140E26] shadow-2xl border border-[#BB9AEF]/40 flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-[#221D63]" aria-hidden="true" />
            <motion.span
              key={totalItems}
              initial={{ scale: 0.85, opacity: 0.6 }}
              animate={
                justUpdated
                  ? { scale: [0.85, 1.15, 1], opacity: 1 }
                  : { scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.22, ease: EASE_ATELIER }}
              className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#221D63] text-[#FFF2B1] text-[10px] font-mono font-bold leading-none"
            >
              {totalItems}
            </motion.span>
            {justUpdated && (
              <motion.span
                initial={{ scale: 0.9, opacity: 0.7 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_ATELIER }}
                className="absolute inset-0 rounded-full border border-[#BB9AEF] pointer-events-none"
                aria-hidden="true"
              />
            )}
          </div>
          <span className="text-xs font-semibold tracking-wide">
            Atelier Bag
          </span>
          <span className="text-xs font-mono text-neutral-600 border-l border-neutral-300 pl-2.5">
            {formatPrice(subtotal)}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

interface IconCrossfadeProps {
  activeKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * 16. Overlap old & new states + 18. Crossfade icons + blur
 * Smoothly overlaps and crossfades icons with subtle blur and 20% shorter exit.
 */
export function IconCrossfade({ activeKey, children, className = 'inline-flex items-center justify-center' }: IconCrossfadeProps) {
  return (
    <span className={`relative ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={activeKey}
          initial={{ opacity: 0, scale: 0.82, filter: 'blur(3px)' }}
          animate={{
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            transition: { duration: 0.18, ease: EASE_ATELIER },
          }}
          exit={{
            opacity: 0,
            scale: 0.82,
            filter: 'blur(3px)',
            transition: { duration: 0.14, ease: EASE_SILK },
          }}
          className="inline-flex items-center justify-center"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface MaskRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * 17. Masks for reveals & colour
 * Uses GPU-composited clip-path inset to reveal editorial headings cleanly.
 */
export function MaskReveal({ children, className = '', delay = 0 }: MaskRevealProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: MASK_REVEAL_VARIANTS.hidden,
        visible: {
          ...MASK_REVEAL_VARIANTS.visible,
          transition: {
            duration: 0.45,
            delay,
            ease: EASE_ATELIER,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
