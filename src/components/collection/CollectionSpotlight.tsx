'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useStudioStore } from '@/store/useStudioStore';
import { SCARF_LIST, ScarfItem, formatPrice } from '@/data/scarves';
import { StylingGuideModal } from '@/components/styling/StylingGuideModal';
import { ShoppingBag, Eye, Image as ImageIcon, Check, ChevronLeft, ChevronRight, Scissors, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AtelierSection, TiltCard, IconCrossfade } from '@/components/motion/MotionPrimitives';
import {
  CARD_POSE_VARIANTS,
  ITEM_FOLLOW_THROUGH_VARIANTS,
  TRANSITION_LAYOUT_PILL,
  TACTILE_PILL_MOTION,
  EASE_ATELIER,
  EASE_SILK,
} from '@/lib/motion';

export function CollectionSpotlight() {
  const activeScarfId = useStudioStore((state) => state.activeScarfId);
  const selectScarf = useStudioStore((state) => state.selectScarf);
  const addToBag = useStudioStore((state) => state.addToBag);

  const scrollTrayRef = useRef<HTMLDivElement>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Track flip view per card ('photo' vs 'details')
  const [cardViews, setCardViews] = useState<Record<string, 'photo' | 'details'>>({
    florave: 'photo',
    sylvea: 'photo',
    florielle: 'photo',
    naturea: 'photo',
  });

  const [addedItem, setAddedItem] = useState<string | null>(null);
  const [cardImageIdx, setCardImageIdx] = useState<Record<string, number>>({});

  const setCardVersion = (id: string, idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCardImageIdx((prev) => ({ ...prev, [id]: idx }));
  };

  const toggleCardView = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCardViews((prev) => ({
      ...prev,
      [id]: prev[id] === 'photo' ? 'details' : 'photo',
    }));
  };

  const handleSelect = (scarfId: ScarfItem['id']) => {
    selectScarf(scarfId);
  };

  const handleAdd = (scarfId: ScarfItem['id'], e: React.MouseEvent) => {
    e.stopPropagation();
    addToBag(scarfId, 1);
    setAddedItem(scarfId);
    setTimeout(() => setAddedItem(null), 1800);
  };

  const scrollTray = (direction: 'left' | 'right') => {
    if (!scrollTrayRef.current) return;
    const scrollAmount = 340;
    scrollTrayRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <AtelierSection id="collection" className="relative w-full max-w-7xl mx-auto px-6 md:px-12 py-16 z-20">
      {/* Editorial Section Header — Left-Aligned, No Tiny Uppercase Pills */}
      <motion.div
        variants={ITEM_FOLLOW_THROUGH_VARIANTS}
        className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-neutral-800 pb-5 gap-4"
      >
        <div>
          <h2 className="text-3xl md:text-4xl font-serif text-white tracking-tight">
            The Launch Editions
          </h2>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsGuideOpen(true)}
            className="min-h-[44px] bg-[#1E1E1E] hover:bg-[#2A2A2A] text-neutral-300 hover:text-white px-4 py-2 rounded-lg text-xs font-sans transition-colors flex items-center space-x-2 border border-neutral-700 cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
            <span>Draping Guide</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => scrollTray('left')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-[#1E1E1E] hover:bg-[#2A2A2A] text-neutral-300 hover:text-white transition-colors border border-neutral-800 cursor-pointer"
              aria-label="Scroll left in collection"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              onClick={() => scrollTray('right')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-[#1E1E1E] hover:bg-[#2A2A2A] text-neutral-300 hover:text-white transition-colors border border-neutral-800 cursor-pointer"
              aria-label="Scroll right in collection"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Swatch Selector Tabs */}
      <motion.div
        variants={ITEM_FOLLOW_THROUGH_VARIANTS}
        className="mb-6 flex items-center space-x-2 overflow-x-auto pb-2"
      >
        {SCARF_LIST.map((s) => {
          const isSelected = s.id === activeScarfId;
          return (
            <motion.button
              key={s.id}
              onClick={() => selectScarf(s.id)}
              whileTap={TACTILE_PILL_MOTION.whileTap}
              className={`relative min-h-[40px] px-4 py-1.5 rounded-full text-xs font-sans flex items-center space-x-2 transition-colors whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'text-black font-semibold'
                  : 'bg-[#181818] text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="collection-active-swatch"
                  transition={TRANSITION_LAYOUT_PILL}
                  className="absolute inset-0 rounded-full bg-white shadow-sm -z-0"
                />
              )}
              <span
                className="relative z-10 w-2.5 h-2.5 rounded-full border border-neutral-600"
                style={{ backgroundColor: s.palette.primary }}
              />
              <span className="relative z-10 text-[11px] uppercase tracking-wider">{s.name}</span>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Horizontal Scroll Snap Tray - Minimalist Nike Dark Neutral Box Layout */}
      <div
        ref={scrollTrayRef}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') scrollTray('left');
          if (e.key === 'ArrowRight') scrollTray('right');
        }}
        tabIndex={0}
        aria-label="Launch Editions collection tray"
        className="flex space-x-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth no-scrollbar focus:outline-none"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {SCARF_LIST.map((scarf) => {
          const isSelected = scarf.id === activeScarfId;
          const currentView = cardViews[scarf.id] || 'photo';
          const isJustAdded = addedItem === scarf.id;
          const activeImgIdx = cardImageIdx[scarf.id] ?? 0;
          const activePhoto = scarf.lookbookImages[activeImgIdx] || scarf.photoUrl;

          return (
            <TiltCard
              key={scarf.id}
              onClick={() => handleSelect(scarf.id)}
              className={`group flex-shrink-0 w-[290px] sm:w-[310px] snap-start rounded-xl p-4 flex flex-col justify-between transition-colors cursor-pointer bg-[#181818] border ${
                isSelected
                  ? 'border-white ring-1 ring-white/20 shadow-[0_12px_36px_rgba(187,154,239,0.12)]'
                  : 'border-neutral-800 hover:border-neutral-600'
              }`}
            >
              {/* Product Media Box - 4. Pose to pose + 11. Solid drawing in 3D */}
              <div
                className="relative w-full aspect-[4/5] rounded-lg overflow-hidden mb-3.5 bg-[#101010] border border-neutral-800 flex items-center justify-center"
                style={{ perspective: 900 }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {currentView === 'photo' ? (
                    <motion.div
                      key="photo"
                      variants={CARD_POSE_VARIANTS}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="relative w-full h-full flex items-center justify-center"
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                          key={activePhoto}
                          initial={{ opacity: 0, scale: 1.02 }}
                          animate={{ opacity: 1, scale: 1, transition: { duration: 0.24, ease: EASE_ATELIER } }}
                          exit={{ opacity: 0, transition: { duration: 0.18, ease: EASE_SILK } }}
                          className="relative w-full h-full"
                        >
                          <Image
                            src={activePhoto}
                            alt={`${scarf.name} view ${activeImgIdx + 1}`}
                            fill
                            sizes="320px"
                            className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </motion.div>
                      </AnimatePresence>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />
                      <div className="absolute top-2.5 left-2.5">
                        <span className="text-[9px] uppercase font-mono tracking-wider text-neutral-200 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded border border-white/15">
                          {scarf.season}
                        </span>
                      </div>

                      {/* Clean 1 / 2 / 3 Photo Version Switcher with shared layoutId */}
                      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center space-x-1 bg-black/65 backdrop-blur-md px-1.5 py-1 rounded-full border border-white/15">
                        {scarf.lookbookImages.slice(0, 3).map((_, vIdx) => (
                          <button
                            key={vIdx}
                            onClick={(e) => setCardVersion(scarf.id, vIdx, e)}
                            className={`relative min-w-[32px] min-h-[28px] px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors duration-150 cursor-pointer active:scale-95 ${
                              activeImgIdx === vIdx
                                ? 'text-black font-semibold'
                                : 'text-neutral-300 hover:text-white'
                            }`}
                            aria-label={`View ${scarf.name} photo ${vIdx + 1}`}
                          >
                            {activeImgIdx === vIdx && (
                              <motion.span
                                layoutId={`card-photo-pill-${scarf.id}`}
                                transition={TRANSITION_LAYOUT_PILL}
                                className="absolute inset-0 rounded-full bg-white shadow-sm -z-0"
                              />
                            )}
                            <span className="relative z-10">0{vIdx + 1}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="details"
                      variants={CARD_POSE_VARIANTS}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="w-full h-full p-5 flex flex-col justify-between bg-[#141414]"
                    >
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-mono block mb-1.5">
                          Filosofi Desain
                        </span>
                        <p className="text-xs text-neutral-200 leading-relaxed text-justify">
                          &quot;{scarf.philosophy}&quot;
                        </p>
                      </div>
                      <div className="text-left mt-auto pt-3 border-t border-neutral-800 text-[10px] text-neutral-400 font-mono">
                        <span>{scarf.dimensions}</span>
                        <span className="block mt-0.5 text-neutral-500">{scarf.material}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Flip View Toggle Button (18. Crossfade icons + blur, 0.97 press) */}
                <motion.button
                  onClick={(e) => toggleCardView(scarf.id, e)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={TACTILE_PILL_MOTION.whileTap}
                  className="absolute top-2 right-2 z-10 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-black/75 hover:bg-black text-neutral-300 hover:text-white transition-colors border border-neutral-700 shadow-sm cursor-pointer before:content-[''] before:absolute before:-inset-1.5"
                  title={currentView === 'photo' ? 'Lihat Filosofi' : 'Lihat Foto'}
                  aria-label="Toggle card view"
                >
                  <IconCrossfade activeKey={currentView}>
                    {currentView === 'photo' ? (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </IconCrossfade>
                </motion.button>
              </div>

              {/* Product Info - Minimalist Nike Hierarchy */}
              <div className="flex flex-col flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-white group-hover:text-neutral-200 transition-colors">
                      {scarf.name}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {scarf.subtitle}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-white ml-2">
                    {formatPrice(scarf.price)}
                  </span>
                </div>

                {/* Brief Philosophy */}
                <p className="text-[11px] text-neutral-400 font-normal mt-2.5 mb-4 line-clamp-2 leading-relaxed text-justify">
                  {scarf.philosophy}
                </p>

                {/* Action Buttons - 1. Squash & stretch + 10. Exaggerated feedback + 14. Bigger hit area */}
                <div className="flex items-center space-x-2 mt-auto pt-3 border-t border-neutral-800">
                  <motion.div
                    className="flex-1"
                    whileHover={TACTILE_PILL_MOTION.whileHover}
                    whileTap={TACTILE_PILL_MOTION.whileTap}
                  >
                    <Link
                      href={`/store?scarf=${scarf.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full min-h-[44px] py-2 px-3 rounded-full text-xs font-semibold bg-white text-black hover:bg-neutral-200 transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>Inspect 3D</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </motion.div>

                  <motion.button
                    onClick={(e) => handleAdd(scarf.id, e)}
                    whileHover={TACTILE_PILL_MOTION.whileHover}
                    whileTap={TACTILE_PILL_MOTION.whileTap}
                    className={`relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg transition-colors border cursor-pointer ${
                      isJustAdded
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-[#222222] hover:bg-[#303030] text-white border-neutral-700'
                    }`}
                    title="Tambah ke Keranjang"
                    aria-label={`Tambah ${scarf.name} ke keranjang`}
                  >
                    <IconCrossfade activeKey={isJustAdded ? 'added' : 'bag'}>
                      {isJustAdded ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      )}
                    </IconCrossfade>
                    {isJustAdded && (
                      <motion.span
                        initial={{ scale: 0.9, opacity: 0.7 }}
                        animate={{ scale: 1.55, opacity: 0 }}
                        transition={{ duration: 0.42, ease: EASE_ATELIER }}
                        className="absolute inset-0 rounded-lg border border-emerald-400 pointer-events-none"
                        aria-hidden="true"
                      />
                    )}
                  </motion.button>
                </div>
              </div>
            </TiltCard>
          );
        })}
      </div>

      {/* Styling Guide Modal */}
      <StylingGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </AtelierSection>
  );
}
