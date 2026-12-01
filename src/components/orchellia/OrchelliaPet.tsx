'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  useStudioStore,
  View3DPreset,
  StoreMediaView,
  SectionId,
} from '@/store/useStudioStore';
import { SCARVES, ScarfId } from '@/data/scarves';
import { CLASS_INFO } from '@/data/team';
import {
  X,
  Volume2,
  VolumeX,
  Send,
  Loader2,
  Mic,
  MicOff,
  Leaf,
  SquarePen,
  ZoomIn,
  ZoomOut,
  Compass,
  Navigation,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Square,
} from 'lucide-react';
import { StylingGuideModal } from '@/components/styling/StylingGuideModal';
import { TransparentOrchelliaVideo } from './TransparentOrchelliaVideo';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

interface SelectionPillState {
  text: string;
  x: number;
  y: number;
}

type PetActionState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'flying'
  | 'inspecting'
  | 'speaking'
  | 'delighted';

interface FlightWaypoint {
  x: number;
  y: number;
  label: string;
  targetId: string;
}

interface PendingScrollAction {
  targetRoute: string;
  sectionId?: string;
  highlightId?: string;
  highlightText?: string;
  zoomTarget?: string;
  zoomLevel?: number;
}

interface WalkthroughStep {
  id: string;
  title: string;
  route: '/' | '/lobby' | '/studio' | '/store' | '/about' | '/passport';
  sectionId?: SectionId;
  scarfId?: ScarfId;
  viewPreset?: View3DPreset;
  storeMedia?: StoreMediaView;
  highlightId?: string;
  highlightText?: string;
  narration: string;
  durationMs: number;
}

interface IWindow extends Window {
  SpeechRecognition?: new () => ISpeechRecognition;
  webkitSpeechRecognition?: new () => ISpeechRecognition;
}

interface ISpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}

const VALID_SCARF_IDS = new Set<ScarfId>(['florave', 'sylvea', 'florielle', 'naturea']);
const VALID_ROUTES = new Set<string>(['/', '/lobby', '/studio', '/store', '/about', '/passport']);
const VALID_PRESETS = new Set<View3DPreset>(['front', 'drape_detail', 'full_spin', 'top_down']);

function buildWalkthroughSteps(scope: 'full' | 'collection' | 'craft'): WalkthroughStep[] {
  const collectionStep: WalkthroughStep = {
    id: 'studio-collection',
    title: 'Launch Editions Shelf',
    route: '/studio',
    sectionId: 'collection',
    scarfId: 'florave',
    highlightId: 'collection',
    highlightText: '4 numbered eco-print launch scarves: Floravé, Sylvéa, Floriellé, Naturéa',
    narration:
      'First inside Launch Editions: our four silk releases — Floravé ($285), Sylvéa ($295), Floriellé ($320), and Naturéa ($310). Every piece is pressed with real botanicals in small seasonal batches.',
    durationMs: 6500,
  };

  const craftStep: WalkthroughStep = {
    id: 'studio-craft',
    title: 'Craft Lab & 2.5× Macro Loupe',
    route: '/studio',
    sectionId: 'craft',
    highlightId: 'craft',
    highlightText: '2.5x Macro Loupe & Botanical Formulation across all 4 designs',
    narration:
      'Moving down to Craft Lab & Natural Formulation. Here the 2.5x Macro Loupe reveals how Bunga Telang, Bunga Kertas, Daun Pepaya, Daun Jati, and Daun Mania bond cleanly into silk fibers.',
    durationMs: 6500,
  };

  if (scope === 'craft') {
    return [
      craftStep,
      {
        id: 'store-detail',
        title: '3D Botanical Silk Inspection',
        route: '/store',
        scarfId: 'naturea',
        storeMedia: '3d',
        viewPreset: 'drape_detail',
        narration:
          'Now inside the 3D Atelier Store looking closely at Naturéa ($310), crafted from Daun Mania, Bunga Asoka, and Daun Jati along the woven tassels.',
        durationMs: 6500,
      },
    ];
  }

  if (scope === 'collection') {
    return [
      collectionStep,
      {
        id: 'store-florave',
        title: '3D Store — Floravé ($285)',
        route: '/store',
        scarfId: 'florave',
        storeMedia: '3d',
        viewPreset: 'full_spin',
        narration:
          'Opening the 3D Store with Floravé rotating live. Hover your cursor over the 3D silk cloth to watch realistic GPU wave ripples along its hand-knotted fringes.',
        durationMs: 6500,
      },
      {
        id: 'store-florielle',
        title: '3D Store — Floriellé ($320)',
        route: '/store',
        scarfId: 'florielle',
        storeMedia: 0,
        narration:
          'Switching to Floriellé (14-momme silk with Tapak Dara, Tecomania, Kamboja, Asoka, Kertas & Bunga Telang), shown alongside the interactive 3D stage.',
        durationMs: 6500,
      },
    ];
  }

  return [
    {
      id: 'studio-hero',
      title: 'Atelier Hero Stage',
      route: '/studio',
      sectionId: 'hero',
      scarfId: 'florave',
      narration:
        'Welcome aboard our guided walkthrough of Orchiné Studio. Starting inside the Atelier Lobby with our ambient botanical campaign film before we explore every collection and room.',
      durationMs: 5500,
    },
    collectionStep,
    craftStep,
    {
      id: 'studio-lookbook',
      title: 'Styled in Nature Lookbook',
      route: '/studio',
      sectionId: 'lookbook',
      highlightId: 'lookbook',
      highlightText: 'Editorial portraits across all 4 Launch Editions',
      narration:
        'Next is the Editorial Lookbook ("Styled in Nature"), presenting outdoor lookbook portraits of Floravé, Sylvéa, Floriellé, and Naturéa styled in movement.',
      durationMs: 6000,
    },
    {
      id: 'store-3d',
      title: '3D Store — Interactive Silk Loom',
      route: '/store',
      scarfId: 'florave',
      storeMedia: '3d',
      viewPreset: 'full_spin',
      narration:
        'Now arriving inside the dedicated 3D Interactive Store. Watch Floravé spin gently in real time with woven habotai luster, knotted tassels, and responsive cursor physics.',
      durationMs: 6500,
    },
    {
      id: 'store-variant',
      title: 'Floriellé 3D & Real Lookbook View',
      route: '/store',
      scarfId: 'florielle',
      storeMedia: 0,
      viewPreset: 'drape_detail',
      narration:
        'Switching to Floriellé ($320, Edition III) and displaying lookbook view 01—patrons can toggle freely between interactive 3D draping, model shots, and bag checkout.',
      durationMs: 6000,
    },
    {
      id: 'about-creators',
      title: 'About Us — Cohort 11.2 Creators',
      route: '/about',
      narration: `Stepping into About Us to honor Cohort ${CLASS_INFO.className} (${CLASS_INFO.school}): Alvaro (Lead Developer), Marvell (Web Designer), Cecilia (Ecoprint Maker), and Naomi (Ecoprint Maker).`,
      durationMs: 6500,
    },
    {
      id: 'passport-studio',
      title: '3D Digital Eco-Passport',
      route: '/passport',
      narration:
        'Our final stop is the 3D Eco-Passport Studio, where every simulated acquisition mints a custom digital Certificate of Authenticity card. Feel free to ask me any question from here!',
      durationMs: 6500,
    },
  ];
}

export function OrchelliaPet() {
  const router = useRouter();
  const pathname = usePathname() || '/studio';

  // Companion Pet States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showStylingModal, setShowStylingModal] = useState(false);
  const [petActionState, setPetActionState] = useState<PetActionState>('idle');

  // Autonomous AI Tour State
  const [tourSteps, setTourSteps] = useState<WalkthroughStep[]>([]);
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);
  const [isTourActive, setIsTourActive] = useState(false);
  const [isTourPaused, setIsTourPaused] = useState(false);
  const [tourAnnouncement, setTourAnnouncement] = useState<string>('');

  // Waypoint Flight State
  const [flightTarget, setFlightTarget] = useState<FlightWaypoint | null>(null);

  // Conversational & Audio State
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'I am Orchéllia, your curator across Orchiné Studio. Ask about Floravé, Sylvéa, Floriellé, Naturéa, Cohort 11.2, or ask for a "full walkthrough" and I will navigate the entire site for you.',
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Push-to-Talk Mic State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  // Text Selection Blossom Pill State
  const [selectionPill, setSelectionPill] = useState<SelectionPillState | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const streamIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingScrollRef = useRef<PendingScrollAction | null>(null);

  // Zustand Store Selectors & Actions
  const activeScarf = useStudioStore((state) => state.activeScarf);
  const activeScarfId = useStudioStore((state) => state.activeScarfId);
  const selectScarf = useStudioStore((state) => state.selectScarf);
  const set3DView = useStudioStore((state) => state.set3DView);
  const setStoreMedia = useStudioStore((state) => state.setStoreMedia);
  const setHeroMode = useStudioStore((state) => state.setHeroMode);
  const highlightUI = useStudioStore((state) => state.highlightUI);
  const clearUIHighlight = useStudioStore((state) => state.clearUIHighlight);
  const zoomState = useStudioStore((state) => state.zoomState);
  const setZoom = useStudioStore((state) => state.setZoom);
  const resetZoom = useStudioStore((state) => state.resetZoom);

  // Auto-scroll chat stream
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isChatLoading]);

  // Escape key closes chat dialog cleanly (Modern Web Guidance Dialog pattern)
  useEffect(() => {
    if (!isChatOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsChatOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isChatOpen]);

  // Execute deferred cross-route scroll/highlight/zoom once destination route finishes mounting
  useEffect(() => {
    const pending = pendingScrollRef.current;
    if (!pending || pending.targetRoute !== pathname) return;

    let attempts = 0;
    const maxAttempts = 25;

    const timer = setInterval(() => {
      attempts++;
      const targetId = pending.sectionId || pending.highlightId;

      if (!targetId) {
        if (pending.targetRoute === '/studio' || pending.targetRoute === '/store') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        pendingScrollRef.current = null;
        clearInterval(timer);
        return;
      }

      if (targetId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (pending.highlightId) {
          highlightUI(pending.highlightId, pending.highlightText ?? null);
        }
        pendingScrollRef.current = null;
        clearInterval(timer);
        return;
      }

      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (pending.highlightId) {
          highlightUI(pending.highlightId, pending.highlightText ?? null);
        }
        if (pending.zoomTarget) {
          setZoom(pending.zoomTarget, pending.zoomLevel ?? 1.8);
        }
        pendingScrollRef.current = null;
        clearInterval(timer);
      } else if (attempts >= maxAttempts) {
        pendingScrollRef.current = null;
        clearInterval(timer);
      }
    }, 80);

    return () => clearInterval(timer);
  }, [pathname, highlightUI, setZoom]);

  // Clean up audio and intervals on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
    };
  }, []);

  // Listen for Text Selections anywhere on the page
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;

      const text = selection.toString().trim();
      if (text.length >= 3 && text.length <= 90) {
        try {
          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            setSelectionPill({
              text,
              x: Math.min(Math.max(rect.left + rect.width / 2, 90), window.innerWidth - 120),
              y: Math.max(rect.top - 12, 16),
            });
          }
        } catch {
          // Ignore non-range selections
        }
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.orchellia-selection-pill') || target.closest('.orchellia-pet-container')) {
        return;
      }
      setSelectionPill(null);
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, []);

  // Return Orchéllia gracefully to her home dock
  const returnToDock = useCallback(() => {
    setFlightTarget(null);
    clearUIHighlight();
    setPetActionState('idle');
  }, [clearUIHighlight]);

  // Gentle waypoint beacon indicator (never displaces an open chat dialog off-screen or over controls)
  const flyToTarget = useCallback(
    (targetId: string, label: string) => {
      if (typeof window === 'undefined') return;

      setPetActionState('inspecting');
      if (targetId === 'hero' || targetId === '3d_scarf' || targetId === 'canvas') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (targetId === 'collection' || targetId === 'craft' || targetId === 'lookbook') {
        const el = document.getElementById(targetId === 'craft' ? 'craft' : targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      // Only glide the mascot subtly when dialog/tour isn't expanded so UI controls stay unobstructed
      const offsetX = isChatOpen || isTourActive ? 0 : -28;
      const offsetY = isChatOpen || isTourActive ? 0 : -18;
      setFlightTarget({ x: offsetX, y: offsetY, label, targetId });
    },
    [isChatOpen, isTourActive]
  );

  // Helper to navigate smoothly across Next.js routes and trigger post-navigation scroll/spotlight
  const navigateAndFocus = useCallback(
    (
      targetRoute: string,
      opts?: {
        scarfId?: ScarfId;
        sectionId?: string;
        highlightId?: string;
        highlightText?: string;
        zoomTarget?: string;
        zoomLevel?: number;
      }
    ) => {
      if (opts?.scarfId && VALID_SCARF_IDS.has(opts.scarfId)) {
        selectScarf(opts.scarfId);
      }

      if (targetRoute !== pathname) {
        pendingScrollRef.current = {
          targetRoute,
          sectionId: opts?.sectionId,
          highlightId: opts?.highlightId,
          highlightText: opts?.highlightText,
          zoomTarget: opts?.zoomTarget,
          zoomLevel: opts?.zoomLevel,
        };
        const url =
          targetRoute === '/store' && opts?.scarfId
            ? `/store?scarf=${opts.scarfId}`
            : targetRoute;
        router.push(url);
      } else {
        if (opts?.sectionId === 'hero') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (opts?.sectionId) {
          const el = document.getElementById(opts.sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (opts?.highlightId) {
          highlightUI(opts.highlightId, opts.highlightText ?? null);
        }
        if (opts?.zoomTarget) {
          setZoom(opts.zoomTarget, opts.zoomLevel ?? 1.8);
        }
      }
    },
    [pathname, router, selectScarf, highlightUI, setZoom]
  );

  // Audio-Paced Word Streaming Engine
  const streamWordsSynchronizedWithVoice = useCallback(
    async (fullText: string, audioBlobUrl: string | null) => {
      const words = fullText.split(' ');
      if (words.length === 0) return;

      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      if (audioBlobUrl) {
        if (audioRef.current) {
          audioRef.current.pause();
        }

        const audio = new Audio(audioBlobUrl);
        audioRef.current = audio;

        let audioDuration = 0;
        await new Promise<void>((resolve) => {
          audio.onloadedmetadata = () => {
            audioDuration = audio.duration;
            resolve();
          };
          audio.onerror = () => resolve();
          setTimeout(resolve, 350);
        });

        const totalDurationSec = audioDuration > 0 ? audioDuration : words.length * 0.35;
        const intervalMs = Math.max(35, (totalDurationSec * 1000) / words.length);

        setPetActionState('speaking');
        setIsVoicePlaying(true);
        audio.play().catch(() => {});

        audio.onended = () => {
          setIsVoicePlaying(false);
          setTimeout(() => {
            setPetActionState('idle');
            if (flightTarget) {
              setTimeout(returnToDock, 2000);
            }
          }, 350);
          URL.revokeObjectURL(audioBlobUrl);
        };

        let currentWordIndex = 0;
        streamIntervalRef.current = setInterval(() => {
          currentWordIndex++;
          const currentContent = words.slice(0, currentWordIndex).join(' ');

          setMessages((prev) => {
            const next = [...prev];
            if (next.length > 0 && next[next.length - 1].role === 'assistant') {
              next[next.length - 1] = { role: 'assistant', content: currentContent };
            }
            return next;
          });

          if (currentWordIndex >= words.length && streamIntervalRef.current) {
            clearInterval(streamIntervalRef.current);
          }
        }, intervalMs);
      } else {
        setPetActionState('speaking');
        let currentWordIndex = 0;
        const intervalMs = 35;

        streamIntervalRef.current = setInterval(() => {
          currentWordIndex += 2;
          const currentContent = words.slice(0, currentWordIndex).join(' ');

          setMessages((prev) => {
            const next = [...prev];
            if (next.length > 0 && next[next.length - 1].role === 'assistant') {
              next[next.length - 1] = { role: 'assistant', content: currentContent };
            }
            return next;
          });

          if (currentWordIndex >= words.length) {
            if (streamIntervalRef.current) {
              clearInterval(streamIntervalRef.current);
            }
            setPetActionState('idle');
            if (flightTarget) {
              setTimeout(returnToDock, 2200);
            }
          }
        }, intervalMs);
      }
    },
    [flightTarget, returnToDock]
  );

  // Execute a specific walkthrough step synchronously (navigating + syncing 3D/store + announcing)
  const applyWalkthroughStep = useCallback(
    (step: WalkthroughStep, stepIndex: number, total: number) => {
      if (step.scarfId) selectScarf(step.scarfId);
      if (step.storeMedia !== undefined) setStoreMedia(step.storeMedia);
      if (step.viewPreset) set3DView(step.viewPreset);
      if (!step.highlightId) clearUIHighlight();

      navigateAndFocus(step.route, {
        scarfId: step.scarfId,
        sectionId: step.sectionId,
        highlightId: step.highlightId,
        highlightText: step.highlightText,
      });

      const announcement = `Tour Step ${stepIndex + 1} of ${total}: ${step.title}. ${step.narration}`;
      setTourAnnouncement(announcement);
      setFlightTarget({ x: 0, y: 0, label: step.title, targetId: step.id });
      setPetActionState('inspecting');

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `[${stepIndex + 1}/${total} · ${step.title}] ${step.narration}`,
        },
      ]);
    },
    [selectScarf, setStoreMedia, set3DView, clearUIHighlight, navigateAndFocus]
  );

  const startWalkthrough = useCallback(
    (scope: 'full' | 'collection' | 'craft' = 'full') => {
      const steps = buildWalkthroughSteps(scope);
      setTourSteps(steps);
      setTourStepIndex(0);
      setIsTourActive(true);
      setIsTourPaused(false);
      setIsChatOpen(true);
      applyWalkthroughStep(steps[0], 0, steps.length);
    },
    [applyWalkthroughStep]
  );

  const stopWalkthrough = useCallback(() => {
    setIsTourActive(false);
    setIsTourPaused(false);
    setTourSteps([]);
    setTourStepIndex(0);
    setTourAnnouncement('Guided walkthrough ended.');
    returnToDock();
  }, [returnToDock]);

  const jumpToWalkthroughStep = useCallback(
    (nextIndex: number) => {
      if (tourSteps.length === 0) return;
      if (nextIndex >= tourSteps.length) {
        setIsTourActive(false);
        setIsTourPaused(false);
        clearUIHighlight();
        setFlightTarget(null);
        setPetActionState('delighted');
        setTourAnnouncement('Guided walkthrough complete.');
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              'That completes our full walkthrough of Orchiné Studio. Ask me anytime if you want to revisit Floravé, Sylvéa, Floriellé, Naturéa, or inspect any section in 3D.',
          },
        ]);
        return;
      }
      const clamped = Math.max(0, nextIndex);
      setTourStepIndex(clamped);
      applyWalkthroughStep(tourSteps[clamped], clamped, tourSteps.length);
    },
    [tourSteps, applyWalkthroughStep, clearUIHighlight]
  );

  // Automatic Tour Step Timer when Tour is running & unpaused
  useEffect(() => {
    if (!isTourActive || isTourPaused || tourSteps.length === 0) return;
    const currentStep = tourSteps[tourStepIndex];
    if (!currentStep) return;

    const timer = setTimeout(() => {
      jumpToWalkthroughStep(tourStepIndex + 1);
    }, currentStep.durationMs);

    return () => clearTimeout(timer);
  }, [isTourActive, isTourPaused, tourSteps, tourStepIndex, jumpToWalkthroughStep]);

  // Execute Tool Calls returned from Orchéllia
  const executeToolCalls = useCallback(
    (toolCalls: ToolCall[]) => {
      for (const tool of toolCalls) {
        switch (tool.name) {
          case 'start_walkthrough': {
            const rawScope = tool.arguments.scope;
            const scope: 'full' | 'collection' | 'craft' =
              rawScope === 'collection' || rawScope === 'craft' ? rawScope : 'full';
            startWalkthrough(scope);
            break;
          }
          case 'navigate_page': {
            const rawRoute = String(tool.arguments.route || '/studio');
            const route = VALID_ROUTES.has(rawRoute) ? rawRoute : '/studio';
            const rawScarf = String(tool.arguments.scarfId || '');
            const scarfId = VALID_SCARF_IDS.has(rawScarf as ScarfId)
              ? (rawScarf as ScarfId)
              : undefined;
            const sectionId =
              typeof tool.arguments.sectionId === 'string'
                ? tool.arguments.sectionId
                : undefined;
            navigateAndFocus(route, { scarfId, sectionId });
            flyToTarget(sectionId || route, route === '/' ? 'Landing' : route.replace('/', '').toUpperCase());
            break;
          }
          case 'select_scarf': {
            const rawId = String(tool.arguments.scarfId || '');
            if (VALID_SCARF_IDS.has(rawId as ScarfId)) {
              const scarfId = rawId as ScarfId;
              selectScarf(scarfId);
              setHeroMode('canvas');
              const s = SCARVES[scarfId];
              flyToTarget('canvas', s ? `${s.name} Silk` : scarfId);
            }
            break;
          }
          case 'set_3d_view': {
            const rawPreset = String(tool.arguments.preset || '');
            if (VALID_PRESETS.has(rawPreset as View3DPreset)) {
              set3DView(rawPreset as View3DPreset);
              setHeroMode('canvas');
              setStoreMedia('3d');
              flyToTarget('canvas', '3D Camera View');
            }
            break;
          }
          case 'set_store_media': {
            const rawView = String(tool.arguments.view || '3d');
            if (rawView === '0') setStoreMedia(0);
            else if (rawView === '1') setStoreMedia(1);
            else if (rawView === '2') setStoreMedia(2);
            else setStoreMedia('3d');
            break;
          }
          case 'zoom_ui': {
            const target = String(tool.arguments.target || '');
            const level = Number(tool.arguments.level) || 1.8;
            if (target === 'reset') {
              resetZoom();
              returnToDock();
            } else if (target === '3d_scarf') {
              setHeroMode('canvas');
              setStoreMedia('3d');
              set3DView('drape_detail');
              navigateAndFocus('/store', { zoomTarget: '3d_scarf', zoomLevel: level });
              flyToTarget('canvas', '3D Weave Inspection');
            } else if (target === 'craft_loupe') {
              navigateAndFocus('/studio', {
                sectionId: 'craft',
                highlightId: 'craft',
                highlightText: '2.5× Macro Loupe inspection of botanical formulation',
                zoomTarget: 'craft_loupe',
                zoomLevel: level,
              });
              flyToTarget('craft', 'Craft Lab Alchemy');
            } else if (target === 'collection_tray') {
              navigateAndFocus('/studio', {
                sectionId: 'collection',
                zoomTarget: 'collection_tray',
                zoomLevel: level,
              });
              flyToTarget('collection', 'Collection Tray');
            }
            break;
          }
          case 'focus_section': {
            const sectionId = String(tool.arguments.sectionId || '');
            if (sectionId) {
              navigateAndFocus('/studio', { sectionId });
              flyToTarget(sectionId, sectionId.toUpperCase());
            }
            break;
          }
          case 'highlight_ui': {
            const targetId = String(tool.arguments.targetId || '');
            const explanation =
              typeof tool.arguments.explanation === 'string' ? tool.arguments.explanation : null;
            if (targetId) {
              highlightUI(targetId, explanation);
              flyToTarget(targetId, explanation || 'Focus Target');
            }
            break;
          }
          case 'add_to_bag': {
            const rawId = String(tool.arguments.scarfId || activeScarfId);
            const scarfId: ScarfId = VALID_SCARF_IDS.has(rawId as ScarfId)
              ? (rawId as ScarfId)
              : 'florave';
            const qty = Math.max(1, Number(tool.arguments.quantity) || 1);
            selectScarf(scarfId);
            useStudioStore.getState().addToBag(scarfId, qty);
            if (pathname !== '/store' && pathname !== '/studio') {
              navigateAndFocus('/store', { scarfId });
            } else {
              useStudioStore.getState().openBag();
            }
            setPetActionState('delighted');
            flyToTarget('bag', 'Atelier Bag');
            break;
          }
          case 'open_bag': {
            if (pathname !== '/store' && pathname !== '/studio') {
              navigateAndFocus('/store');
              setTimeout(() => useStudioStore.getState().openBag(), 450);
            } else {
              useStudioStore.getState().openBag();
            }
            setPetActionState('delighted');
            flyToTarget('bag', 'Atelier Bag');
            break;
          }
          case 'open_styling_guide': {
            setShowStylingModal(true);
            setPetActionState('delighted');
            break;
          }
          case 'open_passport': {
            navigateAndFocus('/passport');
            setPetActionState('delighted');
            break;
          }
          default:
            break;
        }
      }
    },
    [
      activeScarfId,
      pathname,
      startWalkthrough,
      navigateAndFocus,
      selectScarf,
      setHeroMode,
      set3DView,
      setStoreMedia,
      highlightUI,
      resetZoom,
      flyToTarget,
      returnToDock,
    ]
  );

  // Send message to Orchéllia with grounded route/scarf context
  const handleSendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isChatLoading) return;

      const newMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
      setMessages(newMessages);
      setInputText('');
      setIsChatLoading(true);
      setVoiceNotice(null);
      setPetActionState('thinking');

      try {
        const res = await fetch('/api/orchellia/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
            currentRoute: pathname,
            activeScarfId,
          }),
        });

        const data = await res.json();
        const replyMessage =
          data.message || 'I am here with you in the atelier. What shall we explore next?';

        const didStartWalkthrough =
          Array.isArray(data.toolCalls) &&
          data.toolCalls.some((t: ToolCall) => t.name === 'start_walkthrough');

        if (data.toolCalls && Array.isArray(data.toolCalls)) {
          executeToolCalls(data.toolCalls);
        }

        // Pre-fetch Voice Audio unless tour immediately emits structured step narrations
        let audioBlobUrl: string | null = null;
        if (!didStartWalkthrough) {
          try {
            setIsVoiceLoading(true);
            const voiceRes = await fetch('/api/orchellia/voice', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: replyMessage }),
            });

            if (voiceRes.ok) {
              const blob = await voiceRes.blob();
              audioBlobUrl = URL.createObjectURL(blob);
            } else {
              const err = await voiceRes.json().catch(() => ({}));
              if (err.error === 'OPENAI_API_KEY_REQUIRED') {
                setVoiceNotice('Atelier Preview: Add OPENAI_API_KEY in .env.local to stream Sol voice.');
              }
            }
          } catch (vErr) {
            console.warn('Voice generation warning:', vErr);
          } finally {
            setIsVoiceLoading(false);
          }
        }

        setIsChatLoading(false);

        if (!didStartWalkthrough) {
          await streamWordsSynchronizedWithVoice(replyMessage, audioBlobUrl);
        }
      } catch (err) {
        console.error('Chat error:', err);
        setIsChatLoading(false);
        setPetActionState('idle');
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              'The atelier breeze softened for a moment. Floravé ($285), Sylvéa ($295), Floriellé ($320), and Naturéa ($310) remain ready in the 3D Store—or ask for a full walkthrough.',
          },
        ]);
      }
    },
    [
      messages,
      isChatLoading,
      pathname,
      activeScarfId,
      executeToolCalls,
      streamWordsSynchronizedWithVoice,
    ]
  );

  const handlePlayVoiceOnDemand = async (textToSpeak: string) => {
    if (isVoicePlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsVoicePlaying(false);
        setPetActionState('idle');
      }
      return;
    }

    try {
      setIsVoiceLoading(true);
      setVoiceNotice(null);
      setPetActionState('speaking');

      const res = await fetch('/api/orchellia/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSpeak }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (err.error === 'OPENAI_API_KEY_REQUIRED') {
          setVoiceNotice('Atelier Preview: Add OPENAI_API_KEY in .env.local for Sol Voice playback.');
        } else {
          setVoiceNotice('Unable to stream voice right now.');
        }
        setIsVoiceLoading(false);
        setPetActionState('idle');
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      if (audioRef.current) {
        audioRef.current.pause();
      }

      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setIsVoicePlaying(false);
        setPetActionState('idle');
        URL.revokeObjectURL(url);
      };

      audio.onerror = () => {
        setIsVoicePlaying(false);
        setPetActionState('idle');
        URL.revokeObjectURL(url);
      };

      setIsVoicePlaying(true);
      await audio.play();
    } catch (err) {
      console.error('Audio playback failed:', err);
      setIsVoicePlaying(false);
      setPetActionState('idle');
    } finally {
      setIsVoiceLoading(false);
    }
  };

  const toggleSpeechRecognition = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      setIsListening(false);
      setPetActionState('idle');
      return;
    }

    const win = window as unknown as IWindow;
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceNotice('Voice recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setPetActionState('listening');
        setVoiceNotice('Listening to your voice...');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          setInputText(transcript);
          setIsChatOpen(true);
          handleSendMessage(transcript);
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition notice:', event.error);
        setIsListening(false);
        setPetActionState('idle');
        if (event.error === 'not-allowed') {
          setVoiceNotice('Microphone permission denied.');
        } else {
          setVoiceNotice(null);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
      setPetActionState('idle');
    }
  };

  // Context-Aware Suggestions synced strictly with live catalog & routes
  const getDynamicContextSuggestions = () => {
    const activeName = activeScarf?.name || 'Floravé';
    const items: { label: string; action: () => void }[] = [
      {
        label: 'Full Studio Walkthrough',
        action: () => handleSendMessage('Give me a full walkthrough of the website'),
      },
      {
        label: `Inspect ${activeName} in 3D`,
        action: () => handleSendMessage(`Show me ${activeName} inside the 3D Store`),
      },
    ];

    switch (activeScarfId) {
      case 'florave':
        items.push(
          {
            label: 'Floravé dye & price',
            action: () =>
              handleSendMessage('Tell me about Floravé botanicals, price, and philosophy.'),
          },
          {
            label: 'Explore Craft Lab 2.5× Loupe',
            action: () => handleSendMessage('Take me to the Craft Lab macro loupe.'),
          }
        );
        break;
      case 'sylvea':
        items.push(
          {
            label: 'Sylvéa daun & tanin',
            action: () =>
              handleSendMessage('Tell me about Sylvéa daun pepaya, pakis, jati, mangga & kembang sepatu.'),
          },
          {
            label: 'Drape Styling Guide',
            action: () => handleSendMessage('Show me how to drape and knot silk scarves.'),
          }
        );
        break;
      case 'florielle':
        items.push(
          {
            label: 'Floriellé 6 komponen bunga',
            action: () =>
              handleSendMessage('Tell me about Floriellé botanical components and price.'),
          },
          {
            label: '360° Spin view',
            action: () => handleSendMessage('Rotate Floriellé with 360 degree spin in the 3D Store.'),
          }
        );
        break;
      case 'naturea':
        items.push(
          {
            label: 'Daun Mania & Daun Jati',
            action: () =>
              handleSendMessage('Explain Naturéa components with Daun Mania, Bunga Asoka, and Daun Jati.'),
          },
          {
            label: 'View About Us (Cohort 11.2)',
            action: () => handleSendMessage('Who created Orchiné Studio?'),
          }
        );
        break;
      default:
        items.push({
          label: 'Compare 4 launch scarves',
          action: () => handleSendMessage('Compare all 4 launch scarves and their prices.'),
        });
        break;
    }

    if (pathname !== '/about') {
      items.push({
        label: 'Meet Cohort 11.2 Creators',
        action: () => handleSendMessage('Show me the About Us page and creators.'),
      });
    }
    items.push({
      label: 'Open 3D Eco-Passport',
      action: () => handleSendMessage('Open the 3D Eco-Passport Signature Card studio.'),
    });

    return items;
  };

  // Hide the ambient pet avatar on /lobby when idle (since /lobby already stars Orchéllia centered),
  // but keep active chat / tours visible across every route including /lobby and /.
  const hideIdlePetOnLobby = pathname === '/lobby' && !isChatOpen && !isTourActive;
  const isLandingCompact = pathname === '/' && !isChatOpen && !isTourActive;

  if (hideIdlePetOnLobby) {
    return null;
  }

  const currentTourStep =
    isTourActive && tourSteps.length > 0 ? tourSteps[tourStepIndex] : null;

  return (
    <>
      {/* 🌿 Floating Contextual Selection Blossom Pill */}
      {selectionPill && (
        <div
          style={{
            left: `${selectionPill.x}px`,
            top: `${selectionPill.y}px`,
          }}
          className="orchellia-selection-pill fixed -translate-x-1/2 -translate-y-full z-50 animate-in zoom-in-95 fade-in duration-150 pointer-events-auto"
        >
          <button
            onClick={() => {
              const query = `Explain this in Orchiné Studio: "${selectionPill.text}"`;
              setSelectionPill(null);
              setIsChatOpen(true);
              handleSendMessage(query);
            }}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-[#1C1438] text-white border border-botanical-marigold/60 shadow-2xl hover:border-botanical-marigold hover:scale-105 transition-all text-xs font-medium cursor-pointer"
          >
            <Leaf className="w-3.5 h-3.5 text-botanical-marigold animate-pulse" />
            <span>Ask Orchéllia</span>
          </button>
          <div className="w-2.5 h-2.5 bg-[#1C1438] border-r border-b border-botanical-marigold/60 rotate-45 mx-auto -mt-1.5" />
        </div>
      )}

      {/* Zoom Reset HUD Pill when magnified */}
      {zoomState.isZoomed && (
        <div className="fixed top-20 right-6 z-50 animate-in fade-in slide-in-from-top-3 duration-300">
          <button
            onClick={() => {
              resetZoom();
              returnToDock();
            }}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full glass-panel border border-botanical-marigold/60 bg-brand-noir/90 text-brand-ecru shadow-xl hover:border-botanical-marigold transition-all group cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5 text-botanical-marigold group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-mono tracking-wider uppercase">
              Zoom Active: {zoomState.target === '3d_scarf' ? '3D Silk Weave' : 'Craft Lab'}
            </span>
            <span className="text-[10px] text-brand-sand/60 group-hover:text-brand-ecru">
              (Reset)
            </span>
          </button>
        </div>
      )}

      {/* Polite Screen Reader Announcement for Tour Transitions */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {tourAnnouncement}
      </div>

      {/* 🌸 Living Orchid Pet Container */}
      <motion.div
        animate={{
          x: flightTarget && !isChatOpen && !isTourActive ? flightTarget.x : 0,
          y: flightTarget && !isChatOpen && !isTourActive ? flightTarget.y : 0,
        }}
        transition={{
          type: 'spring',
          damping: 24,
          stiffness: 90,
          mass: 0.8,
        }}
        style={{ contain: 'layout style' }}
        className="orchellia-pet-container fixed bottom-5 right-5 z-40 flex flex-col items-end pointer-events-auto select-none max-w-[calc(100vw-2rem)]"
      >
        {/* Active Guided Tour Non-Modal Control Bar (Modern Web Guidance Persistent Tour pattern) */}
        {isTourActive && currentTourStep && (
          <div
            role="region"
            aria-label="Autonomous Atelier Walkthrough Controls"
            className="mb-2.5 w-[calc(100vw-2rem)] sm:w-[400px] rounded-xl bg-[#181232]/95 border border-botanical-marigold/45 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 text-[10px] font-mono uppercase tracking-wider text-botanical-marigold">
                <Compass className="w-3 h-3 animate-spin-slow flex-shrink-0" />
                <span>
                  Tour {tourStepIndex + 1}/{tourSteps.length}
                </span>
                <span className="text-white/40">•</span>
                <span className="text-white/75 truncate">{currentTourStep.route}</span>
              </div>
              <p className="text-xs font-medium text-white truncate mt-0.5">
                {currentTourStep.title}
              </p>
            </div>

            <div className="flex items-center space-x-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => jumpToWalkthroughStep(tourStepIndex - 1)}
                disabled={tourStepIndex === 0}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                aria-label="Previous tour stop"
                title="Previous stop"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsTourPaused((p) => !p)}
                className="p-1.5 rounded-lg text-botanical-marigold hover:bg-white/10 cursor-pointer"
                aria-label={isTourPaused ? 'Resume walkthrough' : 'Pause walkthrough'}
                title={isTourPaused ? 'Resume' : 'Pause'}
              >
                {isTourPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => jumpToWalkthroughStep(tourStepIndex + 1)}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Next tour stop"
                title="Next stop"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={stopWalkthrough}
                className="p-1.5 rounded-lg text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/15 cursor-pointer"
                aria-label="Stop walkthrough"
                title="Stop tour"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Floating Waypoint Beacon Indicator when inspecting an element */}
        {flightTarget && !isTourActive && (
          <div className="mb-2 glass-pill px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-botanical-marigold bg-[#141210]/90 border border-botanical-marigold/40 shadow-xl flex items-center space-x-1.5">
            <Navigation className="w-3 h-3 animate-spin-slow" />
            <span>Guiding: {flightTarget.label}</span>
            <button
              type="button"
              onClick={returnToDock}
              className="ml-1 text-brand-sand/60 hover:text-brand-ecru transition-colors cursor-pointer"
              aria-label="Clear focus indicator"
              title="Return to dock"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Refined Non-Modal Atelier Concierge Dialogue Panel */}
        {isChatOpen && (
          <div
            role="dialog"
            aria-labelledby="orchellia-dialog-title"
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[68vh] rounded-2xl bg-[#110D21]/95 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop-blur-2xl animate-in zoom-in-95 slide-in-from-bottom-4 duration-200 relative flex flex-col overflow-hidden"
          >
            {/* Header: Editorial Title + Active Scarf & Route Context + Actions */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 flex-shrink-0">
              <div className="min-w-0">
                <h2
                  id="orchellia-dialog-title"
                  className="font-serif text-base font-medium tracking-wide text-[#FAF7F2] leading-tight"
                >
                  Orchéllia
                </h2>
                <p className="text-[11px] font-sans text-white/55 truncate mt-0.5">
                  {activeScarf?.name || 'Floravé'} · {pathname === '/' ? 'Landing' : pathname}
                </p>
              </div>

              <div className="flex items-center space-x-1 flex-shrink-0">
                {!isTourActive && (
                  <button
                    type="button"
                    onClick={() => startWalkthrough('full')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono uppercase tracking-wider text-[#FFF2B1] flex items-center space-x-1 transition-colors cursor-pointer"
                    title="Start AI-Led Full Website Walkthrough"
                  >
                    <Compass className="w-3 h-3" />
                    <span>Tour</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (zoomState.isZoomed && zoomState.target === '3d_scarf') {
                      resetZoom();
                      returnToDock();
                    } else {
                      executeToolCalls([{ name: 'zoom_ui', arguments: { target: '3d_scarf', level: 1.8 } }]);
                    }
                  }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/55 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title={zoomState.isZoomed ? 'Zoom Out' : 'Zoom into 3D Weave'}
                  aria-label={zoomState.isZoomed ? 'Reset 3D Weave Zoom' : 'Zoom into 3D Weave'}
                >
                  {zoomState.isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/55 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close dialogue"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Editorial Conversation Feed with ARIA live region */}
            <div
              ref={chatScrollRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10"
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  } animate-in fade-in duration-200`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="w-full max-w-[94%] border-l border-[#BB9AEF]/45 pl-3.5">
                      <span className="block text-[10px] font-sans font-medium uppercase tracking-[0.16em] text-[#BB9AEF] mb-1">
                        Orchéllia
                      </span>
                      <p className="text-[13px] leading-[1.6] font-sans text-neutral-100 select-text">
                        {msg.content}
                        {isVoicePlaying && idx === messages.length - 1 && (
                          <span className="inline-block w-1.5 h-3 bg-[#BB9AEF] ml-1.5 align-middle animate-pulse" />
                        )}
                      </p>

                      {msg.content && (
                        <button
                          type="button"
                          onClick={() => handlePlayVoiceOnDemand(msg.content)}
                          disabled={isVoiceLoading}
                          className="mt-1.5 inline-flex items-center space-x-1.5 text-[11px] font-sans text-white/50 hover:text-[#FFF2B1] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isVoiceLoading ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : isVoicePlaying ? (
                            <VolumeX className="w-3 h-3 text-rose-300" />
                          ) : (
                            <Volume2 className="w-3 h-3" />
                          )}
                          <span>{isVoicePlaying ? 'Pause voice' : 'Play voice'}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="px-3.5 py-2 rounded-2xl max-w-[84%] bg-white/[0.08] border border-white/10 text-[13px] leading-[1.55] font-sans text-white select-text">
                      {msg.content}
                    </div>
                  )}
                </div>
              ))}

              {isChatLoading && (
                <div className="border-l border-[#BB9AEF]/35 pl-3.5 py-0.5 flex items-center space-x-2 text-xs font-sans text-white/55">
                  <span className="inline-flex space-x-1" aria-hidden="true">
                    <span className="w-1 h-1 rounded-full bg-white/50 animate-pulse" />
                    <span className="w-1 h-1 rounded-full bg-white/50 animate-pulse [animation-delay:150ms]" />
                    <span className="w-1 h-1 rounded-full bg-white/50 animate-pulse [animation-delay:300ms]" />
                  </span>
                  <span>Guiding atelier response…</span>
                </div>
              )}
            </div>

            {/* Setup / Voice Notice */}
            {voiceNotice && (
              <div className="mx-4 mb-2 text-[11px] font-sans text-[#FFF2B1]/90 bg-white/[0.05] border border-white/12 rounded-xl px-3 py-2 flex items-center justify-between">
                <span>{voiceNotice}</span>
                <button
                  type="button"
                  onClick={() => setVoiceNotice(null)}
                  className="ml-2 text-white/50 hover:text-white cursor-pointer"
                  aria-label="Dismiss notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Curated Horizontal Prompt Strip */}
            <div className="px-5 py-2.5 border-t border-white/[0.08] flex-shrink-0">
              <span className="text-[10px] font-sans uppercase tracking-[0.16em] text-white/45 block mb-2">
                Suggested
              </span>
              <div
                className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {getDynamicContextSuggestions().map((suggestion, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={suggestion.action}
                    disabled={isChatLoading}
                    className="px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/12 hover:border-white/30 transition-colors text-[11px] font-sans text-white/85 hover:text-white whitespace-nowrap flex-shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {suggestion.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Unified Minimalist Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3.5 border-t border-white/10 flex-shrink-0"
            >
              <div className="flex items-center gap-1.5 bg-white/[0.05] border border-white/12 focus-within:border-white/30 rounded-xl px-2.5 py-1.5 transition-colors">
                <input
                  ref={chatInputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask about Floravé, creators, or say 'full tour'…"
                  aria-label="Ask Orchéllia"
                  className="flex-1 bg-transparent px-1.5 py-1 text-[13px] font-sans text-white placeholder:text-white/40 focus:outline-none min-w-0"
                />

                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer ${
                    isListening
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'text-white/50 hover:text-white hover:bg-white/10'
                  }`}
                  title={isListening ? 'Stop listening' : 'Speak to Orchéllia'}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                <button
                  type="submit"
                  disabled={!inputText.trim() || isChatLoading}
                  className="w-8 h-8 rounded-lg bg-white text-[#110D21] hover:bg-[#FFF2B1] disabled:bg-white/10 disabled:text-white/25 transition-colors flex items-center justify-center flex-shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  title="Send message"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 🌸 The Orchid Pet Character + Persistent Companion Dock */}
        <div className="relative flex flex-col items-end">
          {!isLandingCompact && (
            <div className="relative flex flex-col items-center self-center">
              {/* Action State Visual: Inspecting Focal Beam */}
              {petActionState === 'inspecting' && (
                <div className="absolute -left-20 top-1/2 -translate-y-1/2 pointer-events-none flex items-center z-10">
                  <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-botanical-marigold/80 to-botanical-marigold animate-pulse" />
                  <span className="w-3 h-3 rounded-full bg-botanical-marigold animate-ping opacity-75" />
                </div>
              )}

              {/* Action State Visual: Delighted Spore Burst */}
              {petActionState === 'delighted' && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
                  <span className="absolute w-3 h-3 rounded-full bg-[#BB9AEF] animate-ping" />
                  <span className="absolute -top-4 -right-3 w-2.5 h-2.5 rounded-full bg-[#FFC8DD] animate-bounce" />
                  <span className="absolute -bottom-3 -left-4 w-2 h-2 rounded-full bg-[#BB9AEF] animate-pulse" />
                </div>
              )}

              {/* Action State Visual: Thinking Orbit */}
              {petActionState === 'thinking' && (
                <div className="absolute -inset-2 rounded-full border border-dashed border-[#BB9AEF]/60 animate-spin-slow pointer-events-none opacity-80" />
              )}

              {/* Orchid Pet Figure */}
              <motion.button
                type="button"
                onClick={() => setIsChatOpen((o) => !o)}
                animate={{
                  y: petActionState === 'speaking' ? [0, -4, 0] : [0, -8, 0],
                  scale:
                    petActionState === 'speaking'
                      ? 1.08
                      : petActionState === 'delighted'
                      ? 1.15
                      : 1.0,
                  rotate:
                    petActionState === 'inspecting' ? -10 : petActionState === 'flying' ? 8 : 0,
                }}
                transition={{
                  y: { repeat: Infinity, duration: 3.5, ease: 'easeInOut' },
                  scale: { duration: 0.35 },
                  rotate: { duration: 0.4 },
                }}
                aria-label="Open Orchéllia AI Assistant"
                aria-expanded={isChatOpen}
                className="relative cursor-pointer focus:outline-none group mb-2"
              >
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center pointer-events-none">
                  <TransparentOrchelliaVideo
                    src="/videos/orchellia-opening.mp4"
                    ariaLabel="Orchéllia Orchid Companion"
                    maxDimension={220}
                    className="w-full h-full object-contain pointer-events-none"
                  />
                </div>
              </motion.button>
            </div>
          )}

          {/* Minimalist Atelier Companion Dock */}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#110D21]/92 border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-xl hover:border-white/30 transition-colors">
            <button
              type="button"
              onClick={() => setIsChatOpen((o) => !o)}
              className={`p-1.5 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
                isChatOpen ? 'text-[#110D21] bg-white' : 'text-white/75 hover:text-white'
              }`}
              title={isChatOpen ? 'Hide Orchéllia Chat' : 'Open Orchéllia Chat'}
              aria-label={isChatOpen ? 'Hide Orchéllia Chat' : 'Open Orchéllia Chat'}
            >
              <SquarePen className="w-3.5 h-3.5" />
            </button>

            <div className="h-3.5 w-px bg-white/12" />

            <button
              type="button"
              onClick={() => (isTourActive ? stopWalkthrough() : startWalkthrough('full'))}
              className={`px-2 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider flex items-center space-x-1 transition-colors cursor-pointer ${
                isTourActive
                  ? 'bg-botanical-marigold text-[#110D21] font-semibold'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
              }`}
              title={isTourActive ? 'Stop Walkthrough Tour' : 'Start AI Full Walkthrough'}
              aria-label={isTourActive ? 'Stop Walkthrough Tour' : 'Start AI Full Walkthrough'}
            >
              <Compass className="w-3 h-3" />
              <span>{isTourActive ? 'Touring' : 'Tour'}</span>
            </button>

            <div className="h-3.5 w-px bg-white/12" />

            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`p-1.5 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
                isListening
                  ? 'text-rose-300 bg-rose-500/20'
                  : isVoicePlaying
                  ? 'text-[#BB9AEF]'
                  : 'text-white/75 hover:text-white'
              }`}
              title={
                isListening
                  ? 'Listening... click to send'
                  : isVoicePlaying
                  ? 'Orchéllia Speaking'
                  : 'Voice Mode'
              }
              aria-label="Voice Mode"
            >
              <div className="flex items-center space-x-[2px] h-3.5 px-0.5">
                <span
                  className={`w-[2px] rounded-full transition-all duration-300 ${
                    isListening || isVoicePlaying ? 'bg-[#BB9AEF] animate-pulse h-2.5' : 'bg-current h-1.5'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full transition-all duration-300 ${
                    isListening || isVoicePlaying
                      ? 'bg-[#BB9AEF] animate-pulse [animation-delay:120ms] h-3.5'
                      : 'bg-current h-3.5'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full transition-all duration-300 ${
                    isListening || isVoicePlaying
                      ? 'bg-[#BB9AEF] animate-pulse [animation-delay:240ms] h-3'
                      : 'bg-current h-2.5'
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Draping Guide Modal */}
      <StylingGuideModal isOpen={showStylingModal} onClose={() => setShowStylingModal(false)} />
    </>
  );
}
