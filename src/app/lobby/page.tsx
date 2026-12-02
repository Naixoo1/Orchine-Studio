'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { StudioHeader } from '@/components/layout/StudioHeader';
import { TransparentOrchelliaVideo } from '@/components/orchellia/TransparentOrchelliaVideo';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { EASE_OUT_CRISP, TACTILE_PILL_MOTION } from '@/lib/motion';

export default function LobbyPage() {
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [, setIsVoicePlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Play Orchéllia voice greeting on arrival
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const playGreeting = async () => {
      try {
        audio.muted = false;
        await audio.play();
        setIsVoicePlaying(true);
        setNeedsGesture(false);
      } catch {
        setNeedsGesture(true);
      }
    };

    const timer = setTimeout(playGreeting, 350);

    return () => {
      clearTimeout(timer);
      audio.pause();
    };
  }, []);

  const handleUserGesture = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.muted = false;
      audio
        .play()
        .then(() => {
          setIsVoicePlaying(true);
          setNeedsGesture(false);
        })
        .catch(() => {});
    }
  };

  const handleEnterStudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsTransitioning(true);
    setTimeout(() => {
      router.push('/studio');
    }, 250);
  };

  return (
    <main
      onClick={needsGesture ? handleUserGesture : undefined}
      className="min-h-dvh w-full flex flex-col justify-between bg-[#121214] text-[#F5F3EF] select-none relative overflow-hidden"
    >
      {/* Audio Player for Orchéllia Voice Greeting */}
      <audio
        ref={audioRef}
        src="/videos/orchellia-in-lobby.mp4"
        playsInline
        onPlay={() => setIsVoicePlaying(true)}
        onEnded={() => setIsVoicePlaying(false)}
        onError={() => setIsVoicePlaying(false)}
      />

      {/* Unified Atelier Top Header */}
      <StudioHeader variant="solid" />

      {/* Main Stage: Split Editorial Intro + Orchéllia Companion */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-6 sm:px-10 flex flex-col md:flex-row items-center justify-between gap-10 relative z-10 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT_CRISP }}
          className="max-w-lg text-left"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-medium text-white tracking-tight leading-tight mb-4">
            Meet Orchéllia
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 font-sans leading-relaxed mb-8">
            Voice guide and botanical curator for Orchiné Studio. Ask about any scarf motif, inspect fabric weaves in 3D, or launch a guided tour across the collection.
          </p>
          <motion.button
            whileHover={TACTILE_PILL_MOTION.whileHover}
            whileTap={TACTILE_PILL_MOTION.whileTap}
            onClick={handleEnterStudio}
            disabled={isTransitioning}
            className="px-8 py-3.5 rounded-full bg-white text-[#121214] font-sans font-semibold text-sm hover:bg-neutral-200 transition-colors inline-flex items-center space-x-2 cursor-pointer"
          >
            <span>{isTransitioning ? 'Entering Atelier…' : 'Enter Atelier'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.div>

        <div className="relative w-[260px] sm:w-[340px] md:w-[400px] aspect-square flex items-center justify-center flex-shrink-0">
          <TransparentOrchelliaVideo
            src="/videos/orchellia-opening.mp4"
            ariaLabel="Orchéllia Orchid Companion"
            maxDimension={400}
            className="w-full h-full object-contain pointer-events-none"
          />
        </div>
      </div>

      <div className="h-6 w-full" />
    </main>
  );
}
