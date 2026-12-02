'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { IconCrossfade } from '@/components/motion/MotionPrimitives';
import { TACTILE_PILL_MOTION } from '@/lib/motion';

export function HeroStage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = 0.85;
    video.muted = false;
    const playPromise = video.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsMuted(false);
        })
        .catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});

          const enableAudioOnGesture = () => {
            if (videoRef.current) {
              videoRef.current.muted = false;
              videoRef.current.volume = 0.85;
              videoRef.current.play().catch(() => {});
              setIsMuted(false);
            }
            window.removeEventListener('click', enableAudioOnGesture);
            window.removeEventListener('keydown', enableAudioOnGesture);
            window.removeEventListener('touchstart', enableAudioOnGesture);
          };

          window.addEventListener('click', enableAudioOnGesture, { once: true });
          window.addEventListener('keydown', enableAudioOnGesture, { once: true });
          window.addEventListener('touchstart', enableAudioOnGesture, { once: true });
        });
    }
  }, []);

  const toggleSound = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    if (video.muted) {
      video.muted = false;
      video.volume = 0.85;
      video.play().catch(() => {});
      setIsMuted(false);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
  }, []);

  const scrollToCollection = () => {
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full h-[90svh] md:h-[100svh] flex items-center justify-center overflow-hidden bg-[#121214]">
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <video
          ref={videoRef}
          src="/videos/hero-loop.mp4"
          width={1920}
          height={1080}
          autoPlay
          loop
          playsInline
          className="block w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-transparent to-black/45 pointer-events-none" />
      </div>

      <motion.button
        whileTap={TACTILE_PILL_MOTION.whileTap}
        onClick={scrollToCollection}
        className="absolute bottom-8 z-20 flex flex-col items-center text-neutral-200 hover:text-white transition-colors cursor-pointer"
        aria-label="Scroll to collection"
      >
        <span className="text-xs font-sans mb-1">Explore Collection</span>
        <ChevronDown className="w-4 h-4" />
      </motion.button>

      <motion.button
        whileTap={TACTILE_PILL_MOTION.whileTap}
        onClick={toggleSound}
        className="absolute bottom-8 right-6 md:right-12 z-20 flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-[#18181A]/90 hover:bg-[#222226] text-white border border-neutral-700 transition-colors cursor-pointer"
        aria-label={isMuted ? 'Turn on video sound' : 'Mute video sound'}
        title={isMuted ? 'Enable video audio' : 'Mute video audio'}
      >
        <IconCrossfade activeKey={isMuted ? 'muted' : 'unmuted'}>
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-neutral-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-white" />
          )}
        </IconCrossfade>
        <span className={`text-xs ${isMuted ? 'text-neutral-300' : 'text-white'}`}>
          {isMuted ? 'Sound Off' : 'Sound On'}
        </span>
      </motion.button>
    </section>
  );
}
