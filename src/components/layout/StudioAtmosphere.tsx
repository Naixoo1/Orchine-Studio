'use client';

import React from 'react';

/**
 * Clean matte charcoal backdrop — zero purple gradients or blurred orbs.
 */
export function StudioAtmosphere() {
  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 bg-[#121214]"
      aria-hidden="true"
    />
  );
}
