'use client';

import dynamic from 'next/dynamic';
import React from 'react';

function ScarfCanvasLoading() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#18181A] rounded-2xl border border-neutral-800">
      <div className="w-8 h-8 rounded-full border-2 border-neutral-600 border-t-white animate-spin" />
      <span className="mt-4 font-serif text-sm text-neutral-300">
        Loading 3D Scarf…
      </span>
    </div>
  );
}

export const ScarfCanvas = dynamic(
  () => import('./ScarfScene').then((mod) => mod.ScarfScene),
  {
    ssr: false,
    loading: () => <ScarfCanvasLoading />,
  }
);
