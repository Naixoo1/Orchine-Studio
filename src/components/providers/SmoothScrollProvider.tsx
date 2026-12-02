'use client';

import React from 'react';
import { ReactLenis } from 'lenis/react';
import { MotionConfig } from 'framer-motion';

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis
        root
        options={{
          lerp: 0.1,
          duration: 1.0,
          smoothWheel: true,
          wheelMultiplier: 1.0,
          touchMultiplier: 1.0,
          syncTouch: true,
        }}
      >
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}
