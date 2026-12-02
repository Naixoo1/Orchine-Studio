'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { EASE_OUT_CRISP, TACTILE_PILL_MOTION } from '@/lib/motion';

export default function LandingPage() {
  const router = useRouter();
  const [isEntering, setIsEntering] = useState(false);

  const handleClickEnter = () => {
    if (isEntering) return;
    setIsEntering(true);
    setTimeout(() => {
      router.push('/lobby');
    }, 180);
  };

  return (
    <main className="relative min-h-dvh w-full flex flex-col justify-between bg-[#485C91] select-none overflow-hidden">
      {/* Top Header Bar (Anchored to reference/LandingPage.png) */}
      <header className="w-full z-20 px-6 sm:px-12 pt-6 sm:pt-8 flex items-center justify-between">
        <div className="flex items-center">
          <Image
            src="/brand/class-logo.png"
            alt="Class Logo"
            width={80}
            height={80}
            loading="eager"
            className="block w-14 h-14 sm:w-20 sm:h-20 object-contain flex-shrink-0"
          />
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/store"
            className="min-w-[44px] min-h-[44px] p-1.5 rounded-lg hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer flex items-center justify-center"
            aria-label="3D Interactive Store"
            title="3D Interactive Store"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center">
              <Image
                src="/brand/3d-store-icon.png"
                alt="3D Store"
                width={48}
                height={48}
                loading="eager"
                className="block object-contain w-full h-full"
              />
            </div>
          </Link>

          <Link
            href="/about"
            className="min-w-[44px] min-h-[44px] p-1.5 rounded-lg hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer flex items-center justify-center"
            aria-label="About Us"
            title="About Us"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center">
              <Image
                src="/brand/orchid-flower-transparent.png"
                alt="About Us"
                width={56}
                height={50}
                loading="eager"
                className="block object-contain w-full h-full"
              />
            </div>
          </Link>
        </div>
      </header>

      {/* Center Stage */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-10 max-h-full z-10">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: EASE_OUT_CRISP }}
          className="relative w-full max-w-[320px] sm:max-w-[500px] md:max-w-[640px] lg:max-w-[740px] aspect-[950/445] max-h-[40svh] flex items-center justify-center mb-8 sm:mb-12"
        >
          <Image
            src="/brand/orchine-studio-title.png"
            alt="Orchiné Studio"
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 640px) 320px, (max-width: 768px) 500px, (max-width: 1024px) 640px, 740px"
            className="block object-contain"
          />
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.12, ease: EASE_OUT_CRISP }}
          whileHover={TACTILE_PILL_MOTION.whileHover}
          whileTap={TACTILE_PILL_MOTION.whileTap}
          onClick={handleClickEnter}
          disabled={isEntering}
          className="min-w-[160px] min-h-[52px] px-10 sm:px-14 py-3.5 sm:py-4 rounded-full bg-white text-[#2B3B68] font-bold text-lg sm:text-2xl tracking-wider shadow-lg hover:bg-neutral-100 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white font-sans"
        >
          {isEntering ? 'Entering…' : 'CLICK'}
        </motion.button>
      </div>

      <div className="h-6 sm:h-10 w-full" />
    </main>
  );
}
