'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStudioStore } from '@/store/useStudioStore';
import { SCARVES, formatPrice } from '@/data/scarves';
import {
  X,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Award,
  CheckCircle2,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BACKDROP_STAGE_VARIANTS,
  DRAWER_POSE_VARIANTS,
  MODAL_POSE_VARIANTS,
  LIST_STAGGER_VARIANTS,
  LIST_ROW_VARIANTS,
  TACTILE_PILL_MOTION,
} from '@/lib/motion';

export function SlideOverBag() {
  const router = useRouter();
  const isBagOpen = useStudioStore((state) => state.isBagOpen);
  const closeBag = useStudioStore((state) => state.closeBag);
  const cart = useStudioStore((state) => state.cart);
  const updateBagQuantity = useStudioStore((state) => state.updateBagQuantity);
  const removeFromBag = useStudioStore((state) => state.removeFromBag);
  const settings = useStudioStore((state) => state.settings);
  const activePassportData = useStudioStore((state) => state.activePassportData);
  const hydratePassports = useStudioStore((state) => state.hydratePassports);
  const mintEcoPassport = useStudioStore((state) => state.mintEcoPassport);

  useEffect(() => {
    hydratePassports();
  }, [hydratePassports]);

  // Checkout modal / step state
  const [isCheckoutFormOpen, setIsCheckoutFormOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Simulated Shipping Form state
  const [shippingForm, setShippingForm] = useState({
    fullName: settings.realName || 'Atelier Guest',
    email: 'guest@orchine.studio',
    address: '42 Orchid Way, Suite 11B',
    city: 'Portland',
    state: 'OR',
    postalCode: '97201',
    country: 'United States',
  });

  const [orderReceipt, setOrderReceipt] = useState<{
    orderId: string;
    date: string;
    batchNumber: string;
    coordinates: string;
    recipientName: string;
    shippingAddress: string;
    items: typeof cart;
    subtotal: number;
    shipping: string;
    total: number;
  } | null>(null);

  // 18. Postel's Law: allow Escape key to close bag/modal gracefully
  useEffect(() => {
    if (!isBagOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCheckoutFormOpen) {
          setIsCheckoutFormOpen(false);
        } else {
          closeBag();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen, isCheckoutFormOpen, closeBag]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleOpenCheckoutForm = () => {
    setIsCheckoutFormOpen(true);
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingOut(true);

    // 18. Postel's Law: normalize/trim user inputs cleanly
    const cleanName = shippingForm.fullName.trim() || 'Atelier Guest';
    const cleanAddress = shippingForm.address.trim() || '42 Orchid Way, Suite 11B';
    const cleanCity = shippingForm.city.trim() || 'Portland';
    const cleanState = shippingForm.state.trim() || 'OR';
    const cleanPostal = shippingForm.postalCode.trim() || '97201';

    setTimeout(() => {
      const orderId = `ORC-${Math.floor(100000 + Math.random() * 900000)}`;
      const formattedDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      const firstScarf = cart[0] ? SCARVES[cart[0].scarfId] : undefined;
      const scarfSummary =
        cart.length > 1
          ? `${firstScarf?.name || 'Botanical Silk'} +${cart.length - 1}`
          : firstScarf?.name || 'Botanical Eco-Print Silk';

      const minted = mintEcoPassport({
        orderId,
        recipientName: cleanName,
        date: formattedDate,
        coordinates: `45°31'12"N 122°40'55"W (Forest Reserve)`,
        scarfName: scarfSummary,
        totalPaidUSD: subtotal,
      });

      setOrderReceipt({
        orderId,
        date: formattedDate,
        batchNumber: minted.batchNumber,
        coordinates: minted.coordinates,
        recipientName: cleanName,
        shippingAddress: `${cleanAddress}, ${cleanCity}, ${cleanState} ${cleanPostal}`,
        items: [...cart],
        subtotal,
        shipping: 'Complimentary Express',
        total: subtotal,
      });

      setIsCheckingOut(false);
      setIsCheckoutFormOpen(false);
      closeBag();
      router.push('/passport');
    }, 900);
  };

  const handleDownloadCertificate = () => {
    if (!orderReceipt) return;

    const certificatePayload = {
      title: 'Orchiné Studio • Certificate of Authenticity',
      orderId: orderReceipt.orderId,
      issueDate: orderReceipt.date,
      editionBatch: orderReceipt.batchNumber,
      harvestCoordinates: orderReceipt.coordinates,
      curator: 'Master Dyer Sign-off #04',
      recipient: orderReceipt.recipientName,
      deliveryDestination: orderReceipt.shippingAddress,
      totalPaidUSD: orderReceipt.total,
      items: orderReceipt.items.map((i) => {
        const s = SCARVES[i.scarfId];
        return {
          id: i.scarfId,
          name: s ? s.name : i.scarfId,
          quantity: i.quantity,
          unitPriceUSD: i.price,
          material: s ? s.material : '100% Organic Silk Habotai',
          dimensions: s ? s.dimensions : '110cm × 110cm',
        };
      }),
      authenticityGuarantee:
        'Each scarf is contact-steamed with 100% organic leaves and living indigo reduction vats. Zero synthetic dyes, chemical mordants, or artificial additives.',
    };

    const blob = new Blob([JSON.stringify(certificatePayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Orchine-EcoPassport-${orderReceipt.orderId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleCopyOrderId = () => {
    if (!orderReceipt) return;
    navigator.clipboard.writeText(orderReceipt.orderId);
    setCopiedOrderId(true);
    setTimeout(() => setCopiedOrderId(false), 2000);
  };

  const handleDismissReceipt = () => {
    setOrderReceipt(null);
    closeBag();
  };

  return (
    <AnimatePresence>
      {isBagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop: 3. Staging the focus */}
          <motion.div
            variants={BACKDROP_STAGE_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={closeBag}
          />

          {/* Slide-over Drawer — Neutral Charcoal Surfaces */}
          <motion.div
            variants={DRAWER_POSE_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-md bg-[#161618] border-l border-neutral-800 h-full p-6 flex flex-col justify-between shadow-2xl z-10 select-none"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-neutral-200" aria-hidden="true" />
                <h2 className="font-serif text-lg text-white">
                  Bag {totalItems > 0 && <span className="text-sm font-sans text-neutral-400">({totalItems})</span>}
                </h2>
              </div>
              <button
                onClick={closeBag}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close Bag"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

        {/* Free Shipping Banner */}
        {cart.length > 0 && (
          <div className="mt-3 py-2 px-3.5 rounded-lg bg-[#1F1F23] border border-neutral-800 flex items-center space-x-2.5 text-xs text-neutral-300">
            <Truck className="w-4 h-4 text-neutral-300 flex-shrink-0" />
            <span>
              Complimentary Botanical Packaging included on this simulated order.
            </span>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1">
          {cart.length === 0 ? (
            <div className="flex flex-col items-start justify-center h-full text-left text-neutral-400">
              <ShoppingBag className="w-10 h-10 mb-3 text-neutral-600" />
              <p className="font-serif text-lg text-white">Your bag is empty.</p>
              <p className="text-xs text-neutral-400 mt-1 max-w-xs">
                Explore the botanical eco-print launch scarves to add an item to your bag.
              </p>
            </div>
          ) : (
            <motion.div
              variants={LIST_STAGGER_VARIANTS}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              <AnimatePresence mode="popLayout">
                {cart.map((item) => {
                  const scarf = SCARVES[item.scarfId];
                  if (!scarf) return null;
                  return (
                    <motion.div
                      layout
                      key={item.scarfId}
                      variants={LIST_ROW_VARIANTS}
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.16 } }}
                      className="bg-[#1D1D21] p-4 rounded-xl flex flex-col justify-between border border-neutral-800 hover:border-neutral-700 transition-colors gap-3"
                    >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3.5">
                      <div
                        className="w-14 h-14 rounded-lg border border-neutral-700 flex items-center justify-center relative overflow-hidden flex-shrink-0"
                        style={{ backgroundColor: scarf.palette.background }}
                      >
                        <span className="font-serif text-lg italic text-[#121214]">
                          {scarf.name.charAt(0)}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <h4 className="font-serif text-base text-white leading-tight">
                          {scarf.name}
                        </h4>
                        <span className="text-xs text-neutral-400 mt-0.5">
                          {scarf.material}
                        </span>
                        <span className="text-xs text-neutral-500">
                          {scarf.weave}
                        </span>
                      </div>
                    </div>

                    <span className="font-sans text-sm text-white font-medium">
                      {formatPrice(scarf.price)}
                    </span>
                  </div>

                  {/* Quantity Stepper & Remove Action */}
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
                    <div className="flex items-center space-x-1 bg-[#141416] rounded-lg text-xs px-1 py-0.5 border border-neutral-800">
                      <button
                        onClick={() => updateBagQuantity(item.scarfId, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center text-neutral-300 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-sans text-white font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateBagQuantity(item.scarfId, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center text-neutral-300 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromBag(item.scarfId)}
                      className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                      title="Remove item"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Drawer Footer Checkout Summary */}
        {cart.length > 0 && (
          <div className="border-t border-neutral-800 pt-4 space-y-3.5">
            <div className="space-y-1.5 text-xs text-neutral-400">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-sans text-white">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Estimated Delivery</span>
                <span className="text-emerald-400 font-medium">Complimentary</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Estimated Taxes</span>
                <span className="font-sans text-white">Rp0</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-base border-t border-neutral-800 pt-2.5">
              <span className="font-serif text-white">Total</span>
              <span className="font-sans text-xl text-white font-semibold">
                {formatPrice(subtotal)}
              </span>
            </div>

            <motion.button
              whileTap={TACTILE_PILL_MOTION.whileTap}
              onClick={handleOpenCheckoutForm}
              className="w-full min-h-[48px] bg-white hover:bg-neutral-200 text-[#121214] transition-colors py-3.5 px-6 rounded-lg font-sans text-xs font-semibold flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Simulated Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </motion.button>

            <Link
              href="/passport"
              onClick={closeBag}
              className="w-full min-h-[44px] mt-2 py-3 px-4 rounded-lg bg-transparent hover:bg-white/5 text-neutral-300 hover:text-white border border-neutral-800 text-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Inspect 3D Signature Card ({activePassportData?.batchNumber || '#0000'})</span>
            </Link>

            <div className="text-left">
              <span className="text-xs text-neutral-500 block">
                Simulation Mode · No real charges applied
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Simulated Shipping Address Form Modal */}
      <AnimatePresence>
        {isCheckoutFormOpen && (
          <motion.div
            variants={BACKDROP_STAGE_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              variants={MODAL_POSE_VARIANTS}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-[#18181A] max-w-md w-full p-6 sm:p-8 rounded-2xl border border-neutral-800 shadow-2xl relative"
            >
              <button
                onClick={() => setIsCheckoutFormOpen(false)}
                className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close Order Details"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

            <div className="mb-5">
              <h3 className="font-serif text-2xl text-white">Order Details</h3>
              <p className="text-xs text-neutral-400 mt-1">
                Provide your details to receive your digital Botanical Eco-Passport Certificate of Authenticity.
              </p>
            </div>

            <form onSubmit={handleConfirmOrder} className="space-y-3.5">
              <div>
                <label className="text-xs text-neutral-300 block mb-1">
                  Recipient Full Name
                </label>
                <input
                  type="text"
                  required
                  value={shippingForm.fullName}
                  onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })}
                  className="w-full bg-[#121214] border border-neutral-700 focus:border-white rounded-lg py-2 px-3 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-300 block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={shippingForm.email}
                  onChange={(e) => setShippingForm({ ...shippingForm, email: e.target.value })}
                  className="w-full bg-[#121214] border border-neutral-700 focus:border-white rounded-lg py-2 px-3 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-300 block mb-1">
                  Delivery Address
                </label>
                <input
                  type="text"
                  required
                  value={shippingForm.address}
                  onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })}
                  className="w-full bg-[#121214] border border-neutral-700 focus:border-white rounded-lg py-2 px-3 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-neutral-300 block mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingForm.city}
                    onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                    className="w-full bg-[#121214] border border-neutral-700 focus:border-white rounded-lg py-2 px-3 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-300 block mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingForm.postalCode}
                    onChange={(e) => setShippingForm({ ...shippingForm, postalCode: e.target.value })}
                    className="w-full bg-[#121214] border border-neutral-700 focus:border-white rounded-lg py-2 px-3 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="pt-3">
                <motion.button
                  whileTap={TACTILE_PILL_MOTION.whileTap}
                  type="submit"
                  disabled={isCheckingOut}
                  className="w-full min-h-[48px] bg-white hover:bg-neutral-200 text-[#121214] transition-colors py-3 rounded-lg font-sans text-xs font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{isCheckingOut ? 'Generating Eco-Passport...' : 'Place Simulated Order'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>

        </div>
      )}
    </AnimatePresence>
  );
}
