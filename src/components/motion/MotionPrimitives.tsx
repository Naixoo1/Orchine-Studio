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
import {
  SECTION_STAGE_VARIANTS,
  ARC_TOAST_VARIANTS,
  TACTILE_PILL_MOTION,
  SPRING_SILK_BOUNCE,
  EASE_ATELIER,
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
          aria-label={`Open Atelier Bag (${totalItems} items, $${subtotal})`}
          className="fixed bottom-6 left-6 z-40 min-h-[44px] px-4 py-2.5 rounded-full bg-white text-[#140E26] shadow-2xl border border-[#BB9AEF]/40 flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-[#221D63]" aria-hidden="true" />
            <motion.span
              key={totalItems}
              initial={{ scale: 0.6 }}
              animate={
                justUpdated
                  ? { scale: [0.6, 1.35, 0.92, 1] }
                  : { scale: 1 }
              }
              transition={SPRING_SILK_BOUNCE}
              className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#221D63] text-[#FFF2B1] text-[10px] font-mono font-bold leading-none"
            >
              {totalItems}
            </motion.span>
          </div>
          <span className="text-xs font-semibold tracking-wide">
            Atelier Bag
          </span>
          <span className="text-xs font-mono text-neutral-600 border-l border-neutral-300 pl-2.5">
            ${subtotal}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
