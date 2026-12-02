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
import { SCARVES, ScarfId, formatPrice } from '@/data/scarves';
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
import {
  splitSpeechWords,
  sanitizeForSpeech,
  computeWordCountFromProgress,
  computeWordCountFromCharIndex,
  estimateSpeechDurationMs,
  selectPreferredEnglishVoice,
} from './voiceSync';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  meta?: string;
}

interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

interface SelectionPillState {
  text: string;
  x: number;
  y: number;
  sectionId?: string;
  surroundingText?: string;
}

interface SelectionExplainContext {
  selectedText?: string;
  selectionSection?: string;
  surroundingText?: string;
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
    highlightText: '4 botanical launch scarves: Floravé, Sylvéa, Floriellé, Naturéa',
    narration:
      `First inside Launch Editions: our four eco-print scarves — Floravé (${formatPrice(SCARVES.florave.price)}), Sylvéa (${formatPrice(SCARVES.sylvea.price)}), Floriellé (${formatPrice(SCARVES.florielle.price)}), and Naturéa (${formatPrice(SCARVES.naturea.price)}), crafted from natural floral and leaf imprints.`,
    durationMs: 6500,
  };

  const craftStep: WalkthroughStep = {
    id: 'studio-craft',
    title: 'Craft Lab & Macro Loupe',
    route: '/studio',
    sectionId: 'craft',
    highlightId: 'craft',
    highlightText: 'Macro Loupe & Botanical Formulation across all 4 designs',
    narration:
      'Moving down to Craft Lab & Natural Formulation. Here the Macro Loupe reveals how Bunga Telang, Bunga Kertas, Daun Pepaya, Daun Jati, and Daun Mania bond into the woven textile.',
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
          `Now inside the 3D Atelier Store looking closely at Naturéa (${formatPrice(SCARVES.naturea.price)}), crafted from Daun Mania, Bunga Asoka, and Daun Jati along the woven tassels.`,
        durationMs: 6500,
      },
    ];
  }

  if (scope === 'collection') {
    return [
      collectionStep,
      {
        id: 'store-florave',
        title: `3D Store — Floravé (${formatPrice(SCARVES.florave.price)})`,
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
        title: `3D Store — Floriellé (${formatPrice(SCARVES.florielle.price)})`,
        route: '/store',
        scarfId: 'florielle',
        storeMedia: 0,
        narration:
          `Switching to Floriellé (${formatPrice(SCARVES.florielle.price)}), composed of Bunga Tapak Dara, Tecomania, Kamboja, Asoka, Kertas, and Bunga Telang, shown in real studio photography alongside the interactive 3D stage.`,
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
        'Welcome aboard our guided walkthrough of Orchiné Studio. We begin on the Studio Showcase with our looping atelier campaign film before exploring every collection, formulation, and 3D room.',
      durationMs: 5500,
    },
    collectionStep,
    craftStep,
    {
      id: 'studio-lookbook',
      title: 'Editorial Lookbook & Komponen Botani',
      route: '/studio',
      sectionId: 'lookbook',
      highlightId: 'lookbook',
      highlightText: '4 scarf designs with lookbook shots 01–03 and Komponen Botani breakdown',
      narration:
        'Next is the Editorial Lookbook, pairing real location photography with the complete Komponen Botani breakdown for Floravé (8 botanicals), Sylvéa (5), Floriellé (6), and Naturéa (3).',
      durationMs: 6500,
    },
    {
      id: 'store-3d',
      title: '3D Store — Unified WebGL Loom',
      route: '/store',
      scarfId: 'florave',
      storeMedia: '3d',
      viewPreset: 'full_spin',
      narration:
        'Arriving inside the dedicated 3D Store. Every scarf shares our unified WebGL cloth physics shader with flat-cloth photography textures, woven normal mapping, cursor ripples, and knotted fringes.',
      durationMs: 6500,
    },
    {
      id: 'store-variant',
      title: 'Floriellé 3D & Lookbook Switcher',
      route: '/store',
      scarfId: 'florielle',
      storeMedia: 0,
      viewPreset: 'drape_detail',
      narration:
        `Switching to Floriellé (${formatPrice(SCARVES.florielle.price)}) and lookbook photography—visitors can freely toggle between real garment views, interactive 3D draping, and simulated checkout.`,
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
        'Our final stop is the 3D Eco-Passport studio, where simulated orders mint sequential Certificate of Authenticity cards tied to Karawang, West Java. Ask me anything about the project!',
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
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Push-to-Talk Mic State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  // Text Selection Blossom Pill State
  const [selectionPill, setSelectionPill] = useState<SelectionPillState | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const speechSessionRef = useRef<number>(0);
  const isVoiceMutedRef = useRef<boolean>(false);
  const openAiTtsUnavailableRef = useRef<boolean>(false);
  const stepSpeechCompletedRef = useRef<boolean>(false);
  const tourAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dockReturnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTourActiveRef = useRef<boolean>(false);
  const isTourPausedRef = useRef<boolean>(false);
  const tourStepsRef = useRef<WalkthroughStep[]>([]);
  const tourStepIndexRef = useRef<number>(0);
  const flightTargetRef = useRef<FlightWaypoint | null>(null);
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

  // Keep mutable refs synchronized for async audio & tour callbacks
  useEffect(() => {
    isTourActiveRef.current = isTourActive;
  }, [isTourActive]);

  useEffect(() => {
    isTourPausedRef.current = isTourPaused;
  }, [isTourPaused]);

  useEffect(() => {
    tourStepsRef.current = tourSteps;
  }, [tourSteps]);

  useEffect(() => {
    tourStepIndexRef.current = tourStepIndex;
  }, [tourStepIndex]);

  useEffect(() => {
    flightTargetRef.current = flightTarget;
  }, [flightTarget]);

  const stopActiveSpeech = useCallback(() => {
    speechSessionRef.current += 1;

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }
    if (tourAdvanceTimerRef.current) {
      clearTimeout(tourAdvanceTimerRef.current);
      tourAdvanceTimerRef.current = null;
    }
    if (dockReturnTimerRef.current) {
      clearTimeout(dockReturnTimerRef.current);
      dockReturnTimerRef.current = null;
    }

    if (audioRef.current) {
      const a = audioRef.current;
      a.onloadedmetadata = null;
      a.onended = null;
      a.onerror = null;
      a.ontimeupdate = null;
      a.pause();
      audioRef.current = null;
    }

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (utteranceRef.current) {
        utteranceRef.current.onstart = null;
        utteranceRef.current.onboundary = null;
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
        utteranceRef.current = null;
      }
      window.speechSynthesis.cancel();
    }

    setIsVoicePlaying(false);
    setIsVoiceLoading(false);
  }, []);

  // Clean up audio, speech synthesis, and timers on unmount
  useEffect(() => {
    return () => {
      stopActiveSpeech();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [stopActiveSpeech]);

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
            const containerNode = range.commonAncestorContainer;
            const containerEl =
              containerNode.nodeType === 1
                ? (containerNode as HTMLElement)
                : containerNode.parentElement;
            if (containerEl?.closest('.orchellia-pet-container')) {
              return;
            }
            const sectionEl = containerEl?.closest('section[id], main, article');
            const surroundingBlock = containerEl?.closest('p, li, article, section');
            const surroundingText = surroundingBlock?.textContent
              ?.trim()
              .replace(/\s+/g, ' ')
              .slice(0, 220);

            setSelectionPill({
              text,
              x: Math.min(Math.max(rect.left + rect.width / 2, 90), window.innerWidth - 120),
              y: Math.max(rect.top - 12, 16),
              sectionId: sectionEl?.id || undefined,
              surroundingText,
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

  // Fetch OpenAI Sol Voice audio blob; remember 401 state so offline/preview sessions jump straight to Web Speech
  const fetchSolAudioUrl = useCallback(async (text: string): Promise<string | null> => {
    if (isVoiceMutedRef.current || openAiTtsUnavailableRef.current) return null;
    const spoken = sanitizeForSpeech(text);
    if (!spoken) return null;

    try {
      setIsVoiceLoading(true);
      const res = await fetch('/api/orchellia/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spoken }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 401 || err.error === 'OPENAI_API_KEY_REQUIRED') {
          openAiTtsUnavailableRef.current = true;
          setVoiceNotice('Atelier Voice: Browser speech active (add OPENAI_API_KEY for Sol Voice).');
        }
        return null;
      }

      const blob = await res.blob();
      return URL.createObjectURL(blob);
    } catch {
      return null;
    } finally {
      setIsVoiceLoading(false);
    }
  }, []);

  // Unified Coordinator: triggers showcase actions, spoken audio, and word-synced chat reveal in ONE move
  const presentCoordinatedResponse = useCallback(
    async (options: {
      text: string;
      meta?: string;
      preFetchedAudioUrl?: string | null;
      skipFetch?: boolean;
      appendMessage?: boolean;
      onStartPresentation?: () => void;
      onSpeechComplete?: () => void;
    }) => {
      const {
        text,
        meta,
        preFetchedAudioUrl,
        skipFetch = false,
        appendMessage = true,
        onStartPresentation,
        onSpeechComplete,
      } = options;

      stopActiveSpeech();
      const sessionId = speechSessionRef.current;
      stepSpeechCompletedRef.current = false;

      const words = splitSpeechWords(text);
      const spokenText = sanitizeForSpeech(text);

      if (words.length === 0) {
        onStartPresentation?.();
        stepSpeechCompletedRef.current = true;
        onSpeechComplete?.();
        return;
      }

      let audioUrl: string | null = preFetchedAudioUrl ?? null;
      if (!audioUrl && !skipFetch && !isVoiceMutedRef.current && !openAiTtsUnavailableRef.current) {
        audioUrl = await fetchSolAudioUrl(text);
        if (speechSessionRef.current !== sessionId) {
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          return;
        }
      }

      let presentationStarted = false;
      const startPresentationOnce = (initialWords = 1) => {
        if (presentationStarted || speechSessionRef.current !== sessionId) return;
        presentationStarted = true;
        onStartPresentation?.();
        if (appendMessage) {
          const seed = words.slice(0, Math.min(words.length, initialWords)).join(' ');
          setMessages((prev) => [...prev, { role: 'assistant', content: seed, meta }]);
        }
      };

      let highestRevealed = 0;
      const revealUpTo = (count: number) => {
        if (!appendMessage || speechSessionRef.current !== sessionId) return;
        const clamped = Math.min(words.length, Math.max(highestRevealed, count));
        if (clamped <= highestRevealed) return;
        highestRevealed = clamped;
        const nextContent = words.slice(0, clamped).join(' ');
        setMessages((prev) => {
          const next = [...prev];
          if (next.length > 0 && next[next.length - 1].role === 'assistant') {
            next[next.length - 1] = { ...next[next.length - 1], content: nextContent };
          }
          return next;
        });
      };

      const finishCoordinatedStep = (keepFullReveal = true) => {
        if (speechSessionRef.current !== sessionId) return;
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        if (streamIntervalRef.current) {
          clearInterval(streamIntervalRef.current);
          streamIntervalRef.current = null;
        }
        if (keepFullReveal && appendMessage) {
          revealUpTo(words.length);
        }
        setIsVoicePlaying(false);
        setPetActionState('idle');
        stepSpeechCompletedRef.current = true;
        onSpeechComplete?.();
      };

      const runTimedTextReveal = (isMutedMode: boolean) => {
        if (speechSessionRef.current !== sessionId) return;
        startPresentationOnce(Math.min(2, words.length));
        setIsVoicePlaying(false);
        setPetActionState(isMutedMode ? 'inspecting' : 'speaking');

        const stepIntervalMs = isTourActiveRef.current
          ? Math.max(55, Math.min(130, Math.round(estimateSpeechDurationMs(text) / Math.max(1, words.length))))
          : 42;
        let currentIdx = Math.min(2, words.length);

        streamIntervalRef.current = setInterval(() => {
          if (speechSessionRef.current !== sessionId) return;
          currentIdx += 1;
          revealUpTo(currentIdx);
          if (currentIdx >= words.length) {
            finishCoordinatedStep(true);
          }
        }, stepIntervalMs);
      };

      // 1. Primary Engine: OpenAI Sol Voice synced frame-by-frame to audio.currentTime
      if (audioUrl && !isVoiceMutedRef.current) {
        audioUrlRef.current = audioUrl;
        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        let loadedDuration = 0;
        await new Promise<void>((resolve) => {
          audio.onloadedmetadata = () => {
            loadedDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
            resolve();
          };
          audio.onerror = () => resolve();
          setTimeout(resolve, 450);
        });

        if (speechSessionRef.current !== sessionId) {
          return;
        }

        try {
          await audio.play();
          if (speechSessionRef.current !== sessionId) return;

          startPresentationOnce(1);
          highestRevealed = 1;
          setPetActionState('speaking');
          setIsVoicePlaying(true);

          const durationSec =
            loadedDuration > 0
              ? loadedDuration
              : Number.isFinite(audio.duration) && audio.duration > 0
              ? audio.duration
              : Math.max(1.6, estimateSpeechDurationMs(text) / 1000);

          const syncAudioFrame = () => {
            if (speechSessionRef.current !== sessionId) return;
            if (!audio.paused && !audio.ended) {
              const activeDuration =
                Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : durationSec;
              const ratio = activeDuration > 0 ? audio.currentTime / activeDuration : 0;
              const nextCount = Math.max(1, computeWordCountFromProgress(ratio, words.length));
              revealUpTo(nextCount);
            }
            if (!audio.ended) {
              rafIdRef.current = requestAnimationFrame(syncAudioFrame);
            }
          };

          audio.ontimeupdate = () => {
            if (speechSessionRef.current !== sessionId || audio.ended) return;
            const activeDuration =
              Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : durationSec;
            if (activeDuration > 0) {
              revealUpTo(computeWordCountFromProgress(audio.currentTime / activeDuration, words.length));
            }
          };

          audio.onended = () => {
            if (speechSessionRef.current !== sessionId) return;
            if (audioUrlRef.current) {
              URL.revokeObjectURL(audioUrlRef.current);
              audioUrlRef.current = null;
            }
            audioRef.current = null;
            finishCoordinatedStep(true);
          };

          audio.onerror = () => {
            if (speechSessionRef.current !== sessionId) return;
            if (audioUrlRef.current) {
              URL.revokeObjectURL(audioUrlRef.current);
              audioUrlRef.current = null;
            }
            audioRef.current = null;
            finishCoordinatedStep(true);
          };

          rafIdRef.current = requestAnimationFrame(syncAudioFrame);
          return;
        } catch {
          if (audioUrlRef.current) {
            URL.revokeObjectURL(audioUrlRef.current);
            audioUrlRef.current = null;
          }
          audioRef.current = null;
          // Fall seamlessly into Browser Web Speech API below
        }
      }

      // 2. Fallback Engine: Browser Web Speech API with native word-boundary + progress pacing
      const canUseWebSpeech =
        !isVoiceMutedRef.current &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined';

      if (canUseWebSpeech && spokenText) {
        const utterance = new SpeechSynthesisUtterance(spokenText);
        utteranceRef.current = utterance;
        const preferredVoice = selectPreferredEnglishVoice(window.speechSynthesis.getVoices());
        if (preferredVoice) {
          utterance.voice = preferredVoice;
          utterance.lang = preferredVoice.lang;
        } else {
          utterance.lang = 'en-US';
        }
        utterance.rate = 0.98;
        utterance.pitch = 1.02;

        let speechStarted = false;
        let receivedBoundary = false;
        let startedAtMs = performance.now();
        const estDurationMs = estimateSpeechDurationMs(spokenText);

        const tickSpeechProgress = () => {
          if (speechSessionRef.current !== sessionId) return;
          if (!receivedBoundary && !isTourPausedRef.current) {
            const elapsed = performance.now() - startedAtMs;
            const ratio = estDurationMs > 0 ? Math.min(0.96, elapsed / estDurationMs) : 1;
            revealUpTo(Math.max(1, computeWordCountFromProgress(ratio, words.length)));
          }
          if (speechStarted && utteranceRef.current === utterance) {
            rafIdRef.current = requestAnimationFrame(tickSpeechProgress);
          }
        };

        const safetyFallbackTimer = setTimeout(() => {
          if (speechSessionRef.current !== sessionId || speechStarted) return;
          if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
            utteranceRef.current = null;
            runTimedTextReveal(false);
          }
        }, 650);

        utterance.onstart = () => {
          clearTimeout(safetyFallbackTimer);
          if (speechSessionRef.current !== sessionId) return;
          speechStarted = true;
          startedAtMs = performance.now();
          startPresentationOnce(1);
          highestRevealed = 1;
          setPetActionState('speaking');
          setIsVoicePlaying(true);
          rafIdRef.current = requestAnimationFrame(tickSpeechProgress);
        };

        utterance.onboundary = (event) => {
          if (speechSessionRef.current !== sessionId) return;
          if (typeof event.charIndex === 'number' && event.charIndex >= 0) {
            receivedBoundary = true;
            if (!speechStarted) {
              speechStarted = true;
              startPresentationOnce(1);
              setPetActionState('speaking');
              setIsVoicePlaying(true);
            }
            const nextCount = computeWordCountFromCharIndex(
              spokenText,
              event.charIndex,
              typeof event.charLength === 'number' ? event.charLength : 0
            );
            revealUpTo(nextCount);
          }
        };

        utterance.onend = () => {
          clearTimeout(safetyFallbackTimer);
          if (speechSessionRef.current !== sessionId) return;
          speechStarted = false;
          utteranceRef.current = null;
          finishCoordinatedStep(true);
        };

        utterance.onerror = (event) => {
          clearTimeout(safetyFallbackTimer);
          if (speechSessionRef.current !== sessionId) return;
          const errCode = (event as SpeechSynthesisErrorEvent).error;
          speechStarted = false;
          utteranceRef.current = null;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            return;
          }
          if (errCode === 'not-allowed') {
            setVoiceNotice('Browser paused auto-audio — click Play voice to hear narration.');
          }
          runTimedTextReveal(false);
        };

        try {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          clearTimeout(safetyFallbackTimer);
          utteranceRef.current = null;
        }
      }

      // 3. Silent / Muted Coordinated Reveal
      runTimedTextReveal(isVoiceMutedRef.current);
    },
    [stopActiveSpeech, fetchSolAudioUrl]
  );

  // Execute a single walkthrough step synchronously (navigation + 3D + highlight + spoken word sync in one move)
  const applyWalkthroughStep = useCallback(
    (step: WalkthroughStep, stepIndex: number, total: number) => {
      const metaLabel = `Tour ${stepIndex + 1}/${total} · ${step.title}`;

      presentCoordinatedResponse({
        text: step.narration,
        meta: metaLabel,
        onStartPresentation: () => {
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

          setTourAnnouncement(`Tour Step ${stepIndex + 1} of ${total}: ${step.title}. ${step.narration}`);
          setFlightTarget({ x: 0, y: 0, label: step.title, targetId: step.id });
          setPetActionState('speaking');
        },
        onSpeechComplete: () => {
          if (!isTourActiveRef.current || isTourPausedRef.current) return;
          const pauseBeforeNextMs = isVoiceMutedRef.current ? 1500 : 950;
          tourAdvanceTimerRef.current = setTimeout(() => {
            if (!isTourActiveRef.current || isTourPausedRef.current) return;
            const steps = tourStepsRef.current;
            const nextIndex = stepIndex + 1;
            if (nextIndex >= steps.length) {
              isTourActiveRef.current = false;
              setIsTourActive(false);
              setIsTourPaused(false);
              clearUIHighlight();
              setFlightTarget(null);
              setPetActionState('delighted');
              setTourAnnouncement('Guided walkthrough complete.');
              presentCoordinatedResponse({
                text: 'That completes our full walkthrough of Orchiné Studio. Ask me anytime if you want to revisit Floravé, Sylvéa, Floriellé, Naturéa, or inspect any section in 3D.',
                meta: 'Walkthrough Complete',
              });
              return;
            }
            setTourStepIndex(nextIndex);
            applyWalkthroughStep(steps[nextIndex], nextIndex, steps.length);
          }, pauseBeforeNextMs);
        },
      });
    },
    [
      presentCoordinatedResponse,
      selectScarf,
      setStoreMedia,
      set3DView,
      clearUIHighlight,
      navigateAndFocus,
    ]
  );

  const startWalkthrough = useCallback(
    (scope: 'full' | 'collection' | 'craft' = 'full') => {
      const steps = buildWalkthroughSteps(scope);
      tourStepsRef.current = steps;
      tourStepIndexRef.current = 0;
      isTourActiveRef.current = true;
      isTourPausedRef.current = false;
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
    stopActiveSpeech();
    isTourActiveRef.current = false;
    isTourPausedRef.current = false;
    tourStepsRef.current = [];
    tourStepIndexRef.current = 0;
    setIsTourActive(false);
    setIsTourPaused(false);
    setTourSteps([]);
    setTourStepIndex(0);
    setTourAnnouncement('Guided walkthrough ended.');
    returnToDock();
  }, [stopActiveSpeech, returnToDock]);

  const jumpToWalkthroughStep = useCallback(
    (nextIndex: number) => {
      const steps = tourStepsRef.current;
      if (steps.length === 0) return;

      if (nextIndex >= steps.length) {
        stopActiveSpeech();
        isTourActiveRef.current = false;
        isTourPausedRef.current = false;
        setIsTourActive(false);
        setIsTourPaused(false);
        clearUIHighlight();
        setFlightTarget(null);
        setPetActionState('delighted');
        setTourAnnouncement('Guided walkthrough complete.');
        presentCoordinatedResponse({
          text: 'That completes our full walkthrough of Orchiné Studio. Ask me anytime if you want to revisit Floravé, Sylvéa, Floriellé, Naturéa, or inspect any section in 3D.',
          meta: 'Walkthrough Complete',
        });
        return;
      }

      const clamped = Math.max(0, nextIndex);
      tourStepIndexRef.current = clamped;
      isTourPausedRef.current = false;
      setIsTourPaused(false);
      setTourStepIndex(clamped);
      applyWalkthroughStep(steps[clamped], clamped, steps.length);
    },
    [stopActiveSpeech, applyWalkthroughStep, clearUIHighlight, presentCoordinatedResponse]
  );

  const toggleTourPause = useCallback(() => {
    const nextPaused = !isTourPausedRef.current;
    isTourPausedRef.current = nextPaused;
    setIsTourPaused(nextPaused);

    if (nextPaused) {
      if (tourAdvanceTimerRef.current) {
        clearTimeout(tourAdvanceTimerRef.current);
        tourAdvanceTimerRef.current = null;
      }
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
      }
      setIsVoicePlaying(false);
      setPetActionState('idle');
    } else {
      if (stepSpeechCompletedRef.current) {
        jumpToWalkthroughStep(tourStepIndexRef.current + 1);
        return;
      }
      if (audioRef.current && audioRef.current.paused && !audioRef.current.ended) {
        audioRef.current.play().catch(() => {});
        setIsVoicePlaying(true);
        setPetActionState('speaking');
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsVoicePlaying(true);
        setPetActionState('speaking');
      }
    }
  }, [jumpToWalkthroughStep]);

  const toggleVoiceMute = useCallback(() => {
    const nextMuted = !isVoiceMutedRef.current;
    isVoiceMutedRef.current = nextMuted;
    setIsVoiceMuted(nextMuted);

    if (nextMuted) {
      // Silence audio immediately; finish revealing active assistant bubble & preserve tour cadence cleanly
      const wasTourRunning = isTourActiveRef.current && !isTourPausedRef.current;
      stopActiveSpeech();
      setMessages((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        if (last.role === 'assistant' && isTourActiveRef.current) {
          const activeStep = tourStepsRef.current[tourStepIndexRef.current];
          if (activeStep && last.content !== activeStep.narration) {
            const next = [...prev];
            next[next.length - 1] = { ...last, content: activeStep.narration };
            return next;
          }
        }
        return prev;
      });
      setPetActionState('idle');

      if (wasTourRunning) {
        stepSpeechCompletedRef.current = true;
        tourAdvanceTimerRef.current = setTimeout(() => {
          if (isTourActiveRef.current && !isTourPausedRef.current) {
            jumpToWalkthroughStep(tourStepIndexRef.current + 1);
          }
        }, 1600);
      }
    } else if (isTourActiveRef.current && !isTourPausedRef.current) {
      // Replay current tour stop aloud immediately when unmuted during tour
      const activeStep = tourStepsRef.current[tourStepIndexRef.current];
      if (activeStep) {
        applyWalkthroughStep(activeStep, tourStepIndexRef.current, tourStepsRef.current.length);
      }
    }
  }, [stopActiveSpeech, jumpToWalkthroughStep, applyWalkthroughStep]);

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
                highlightText: 'Macro Loupe inspection of botanical formulation',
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
    async (text: string, selectionContext?: SelectionExplainContext) => {
      const trimmed = text.trim();
      if (!trimmed || isChatLoading) return;

      stopActiveSpeech();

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
            selectionContext,
          }),
        });

        const data = await res.json();
        const replyMessage =
          data.message || 'I am here with you in the atelier. What shall we explore next?';

        const toolCalls: ToolCall[] = Array.isArray(data.toolCalls) ? data.toolCalls : [];
        const walkthroughTool = toolCalls.find((t) => t.name === 'start_walkthrough');

        if (walkthroughTool) {
          setIsChatLoading(false);
          const rawScope = walkthroughTool.arguments?.scope;
          const scope: 'full' | 'collection' | 'craft' =
            rawScope === 'collection' || rawScope === 'craft' ? rawScope : 'full';
          startWalkthrough(scope);
          return;
        }

        // Pre-fetch OpenAI Sol Voice while still composing so showcase action, voice, and word stream fire together
        const audioBlobUrl = await fetchSolAudioUrl(replyMessage);
        setIsChatLoading(false);

        await presentCoordinatedResponse({
          text: replyMessage,
          preFetchedAudioUrl: audioBlobUrl,
          skipFetch: true,
          onStartPresentation: () => {
            if (toolCalls.length > 0) {
              executeToolCalls(toolCalls);
            }
          },
          onSpeechComplete: () => {
            if (flightTargetRef.current && !isTourActiveRef.current) {
              dockReturnTimerRef.current = setTimeout(returnToDock, 2000);
            }
          },
        });
      } catch (err) {
        console.error('Chat error:', err);
        setIsChatLoading(false);
        setPetActionState('idle');
        await presentCoordinatedResponse({
          text: `The atelier breeze softened for a moment. Floravé (${formatPrice(SCARVES.florave.price)}), Sylvéa (${formatPrice(SCARVES.sylvea.price)}), Floriellé (${formatPrice(SCARVES.florielle.price)}), and Naturéa (${formatPrice(SCARVES.naturea.price)}) remain ready in the 3D Store—or ask for a full walkthrough.`,
          skipFetch: true,
        });
      }
    },
    [
      messages,
      isChatLoading,
      pathname,
      activeScarfId,
      stopActiveSpeech,
      startWalkthrough,
      fetchSolAudioUrl,
      presentCoordinatedResponse,
      executeToolCalls,
      returnToDock,
    ]
  );

  const handlePlayVoiceOnDemand = useCallback(
    async (textToSpeak: string) => {
      if (isVoicePlaying) {
        stopActiveSpeech();
        setPetActionState('idle');
        return;
      }

      if (isVoiceMutedRef.current) {
        isVoiceMutedRef.current = false;
        setIsVoiceMuted(false);
      }

      setVoiceNotice(null);
      await presentCoordinatedResponse({
        text: textToSpeak,
        appendMessage: false,
      });
    },
    [isVoicePlaying, stopActiveSpeech, presentCoordinatedResponse]
  );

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
        label: 'Explain this project',
        action: () => handleSendMessage('Give me a thorough explanation of the Orchiné Studio project and its architecture.'),
      },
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
            label: 'Explore Craft Lab Loupe',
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
      {/* Contextual Selection Pill */}
      {selectionPill && (
        <div
          style={{
            left: `${selectionPill.x}px`,
            top: `${selectionPill.y}px`,
          }}
          className="orchellia-selection-pill fixed -translate-x-1/2 -translate-y-full z-50 pointer-events-auto"
        >
          <button
            onClick={() => {
              const selected = selectionPill;
              const query = `Explain "${selected.text}"`;
              setSelectionPill(null);
              setIsChatOpen(true);
              handleSendMessage(query, {
                selectedText: selected.text,
                selectionSection: selected.sectionId,
                surroundingText: selected.surroundingText,
              });
            }}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-[#18181A] text-white border border-neutral-600 shadow-xl hover:border-white transition-colors text-xs font-medium cursor-pointer"
          >
            <Leaf className="w-3.5 h-3.5 text-neutral-300" />
            <span>Explain with Orchéllia</span>
          </button>
          <div className="w-2.5 h-2.5 bg-[#18181A] border-r border-b border-neutral-600 rotate-45 mx-auto -mt-1.5" />
        </div>
      )}

      {/* Zoom Reset HUD */}
      {zoomState.isZoomed && (
        <div className="fixed top-20 right-6 z-50">
          <button
            onClick={() => {
              resetZoom();
              returnToDock();
            }}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg border border-neutral-700 bg-[#18181A] text-white shadow-xl hover:border-neutral-500 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5 text-neutral-300" />
            <span className="text-xs">
              Zoom Active: {zoomState.target === '3d_scarf' ? '3D Silk Weave' : 'Craft Lab'}
            </span>
            <span className="text-xs text-neutral-400">
              (Reset)
            </span>
          </button>
        </div>
      )}

      {/* Polite Screen Reader Announcement for Tour Transitions */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {tourAnnouncement}
      </div>

      {/* Orchéllia Pet & Dock Container */}
      <div
        style={{ contain: 'layout style' }}
        className="orchellia-pet-container fixed bottom-5 right-5 z-40 flex flex-col items-end pointer-events-auto select-none max-w-[calc(100vw-2rem)]"
      >
        {/* Active Guided Tour Non-Modal Control Bar */}
        {isTourActive && currentTourStep && (
          <div
            role="region"
            aria-label="Autonomous Atelier Walkthrough Controls"
            className="mb-2.5 w-[calc(100vw-2rem)] sm:w-[400px] rounded-xl bg-[#18181A] border border-neutral-700 px-3.5 py-2.5 shadow-2xl flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 text-xs text-neutral-300">
                <Compass className="w-3.5 h-3.5 flex-shrink-0 text-neutral-300" />
                <span>
                  Tour {tourStepIndex + 1}/{tourSteps.length}
                </span>
                <span className="text-neutral-500">·</span>
                <span className="text-neutral-400 truncate">{currentTourStep.route}</span>
              </div>
              <p className="text-xs font-medium text-white truncate mt-0.5">
                {currentTourStep.title}
              </p>
            </div>

            <div className="flex items-center space-x-1 flex-shrink-0">
              <button
                type="button"
                onClick={toggleVoiceMute}
                className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label={isVoiceMuted ? 'Unmute Orchéllia voice' : 'Mute Orchéllia voice'}
                title={isVoiceMuted ? 'Unmute voice' : 'Mute voice'}
              >
                {isVoiceMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => jumpToWalkthroughStep(tourStepIndex - 1)}
                disabled={tourStepIndex === 0}
                className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                aria-label="Previous tour stop"
                title="Previous stop"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={toggleTourPause}
                className="p-1.5 rounded-lg text-white hover:bg-white/10 cursor-pointer"
                aria-label={isTourPaused ? 'Resume walkthrough' : 'Pause walkthrough'}
                title={isTourPaused ? 'Resume' : 'Pause'}
              >
                {isTourPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => jumpToWalkthroughStep(tourStepIndex + 1)}
                className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Next tour stop"
                title="Next stop"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={stopWalkthrough}
                className="p-1.5 rounded-lg text-neutral-300 hover:text-red-300 hover:bg-white/10 cursor-pointer"
                aria-label="Stop walkthrough"
                title="Stop tour"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Waypoint Beacon Indicator */}
        {flightTarget && !isTourActive && (
          <div className="mb-2 px-3 py-1 rounded-lg text-xs text-neutral-200 bg-[#18181A] border border-neutral-700 shadow-xl flex items-center space-x-1.5">
            <Navigation className="w-3 h-3" />
            <span>Guiding: {flightTarget.label}</span>
            <button
              type="button"
              onClick={returnToDock}
              className="ml-1 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Clear focus indicator"
              title="Return to dock"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Non-Modal Concierge Dialogue Panel */}
        {isChatOpen && (
          <div
            role="dialog"
            aria-labelledby="orchellia-dialog-title"
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[68vh] rounded-2xl bg-[#161618] border border-neutral-800 shadow-2xl relative flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800 flex-shrink-0">
              <div className="min-w-0">
                <h2
                  id="orchellia-dialog-title"
                  className="font-serif text-base font-medium text-white leading-tight"
                >
                  Orchéllia
                </h2>
                <p className="text-xs font-sans text-neutral-400 truncate mt-0.5">
                  {activeScarf?.name || 'Floravé'} · {pathname === '/' ? 'Landing' : pathname}
                </p>
              </div>

              <div className="flex items-center space-x-1 flex-shrink-0">
                {!isTourActive && (
                  <button
                    type="button"
                    onClick={() => startWalkthrough('full')}
                    className="px-2.5 py-1 rounded-lg bg-[#242429] hover:bg-[#303036] text-xs font-sans text-white flex items-center space-x-1 transition-colors cursor-pointer"
                    title="Start AI-Led Full Website Walkthrough"
                  >
                    <Compass className="w-3 h-3" />
                    <span>Tour</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleVoiceMute}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    isVoiceMuted
                      ? 'text-neutral-500 hover:text-white hover:bg-white/10'
                      : 'text-neutral-200 hover:text-white hover:bg-white/10'
                  }`}
                  title={isVoiceMuted ? 'Unmute Orchéllia voice' : 'Mute Orchéllia voice'}
                  aria-label={isVoiceMuted ? 'Unmute Orchéllia voice' : 'Mute Orchéllia voice'}
                >
                  {isVoiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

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
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title={zoomState.isZoomed ? 'Zoom Out' : 'Zoom into 3D Weave'}
                  aria-label={zoomState.isZoomed ? 'Reset 3D Weave Zoom' : 'Zoom into 3D Weave'}
                >
                  {zoomState.isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close dialogue"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Editorial Conversation Feed */}
            <div
              ref={chatScrollRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              className="flex-1 overflow-y-auto px-5 py-4 space-y-4"
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="w-full max-w-[94%] border-l border-neutral-700 pl-3.5">
                      <span className="block text-xs font-sans font-medium text-neutral-400 mb-1">
                        {msg.meta ? `Orchéllia · ${msg.meta}` : 'Orchéllia'}
                      </span>
                      <p className="text-[13px] leading-[1.6] font-sans text-neutral-100 select-text">
                        {msg.content}
                      </p>

                      {msg.content && (
                        <button
                          type="button"
                          onClick={() => handlePlayVoiceOnDemand(msg.content)}
                          disabled={isVoiceLoading}
                          className="mt-1.5 inline-flex items-center space-x-1.5 text-xs font-sans text-neutral-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isVoiceLoading ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : isVoicePlaying ? (
                            <VolumeX className="w-3 h-3 text-neutral-300" />
                          ) : (
                            <Volume2 className="w-3 h-3" />
                          )}
                          <span>{isVoicePlaying ? 'Pause voice' : 'Play voice'}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="px-3.5 py-2 rounded-xl max-w-[84%] bg-[#242429] border border-neutral-700 text-[13px] leading-[1.55] font-sans text-white select-text">
                      {msg.content}
                    </div>
                  )}
                </div>
              ))}

              {isChatLoading && (
                <div className="border-l border-neutral-700 pl-3.5 py-0.5 flex items-center space-x-2 text-xs font-sans text-neutral-400">
                  <span>Composing reply…</span>
                </div>
              )}
            </div>

            {/* Voice Notice */}
            {voiceNotice && (
              <div className="mx-4 mb-2 text-xs font-sans text-neutral-200 bg-[#202024] border border-neutral-700 rounded-lg px-3 py-2 flex items-center justify-between">
                <span>{voiceNotice}</span>
                <button
                  type="button"
                  onClick={() => setVoiceNotice(null)}
                  className="ml-2 text-neutral-400 hover:text-white cursor-pointer"
                  aria-label="Dismiss notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Curated Horizontal Prompt Strip */}
            <div className="px-5 py-2.5 border-t border-neutral-800 flex-shrink-0">
              <span className="text-xs font-sans text-neutral-400 block mb-2">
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
                    className="px-3 py-1.5 rounded-lg bg-[#202024] hover:bg-[#2A2A2F] border border-neutral-700 transition-colors text-xs font-sans text-neutral-200 hover:text-white whitespace-nowrap flex-shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {suggestion.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Minimalist Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3.5 border-t border-neutral-800 flex-shrink-0"
            >
              <div className="flex items-center gap-1.5 bg-[#121214] border border-neutral-700 focus-within:border-white rounded-xl px-2.5 py-1.5 transition-colors">
                <input
                  ref={chatInputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask about Floravé, creators, or say 'full tour'…"
                  aria-label="Ask Orchéllia"
                  className="flex-1 bg-transparent px-1.5 py-1 text-[13px] font-sans text-white placeholder:text-neutral-500 focus:outline-none min-w-0"
                />

                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer ${
                    isListening
                      ? 'bg-neutral-700 text-white'
                      : 'text-neutral-400 hover:text-white hover:bg-white/10'
                  }`}
                  title={isListening ? 'Stop listening' : 'Speak to Orchéllia'}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                <button
                  type="submit"
                  disabled={!inputText.trim() || isChatLoading}
                  className="w-8 h-8 rounded-lg bg-white text-[#121214] hover:bg-neutral-200 disabled:bg-neutral-800 disabled:text-neutral-500 transition-colors flex items-center justify-center flex-shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  title="Send message"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Orchid Companion & Persistent Dock */}
        <div className="relative flex flex-col items-end">
          {!isLandingCompact && (
            <div className="relative flex flex-col items-center self-center">
              <button
                type="button"
                onClick={() => setIsChatOpen((o) => !o)}
                aria-label="Open Orchéllia AI Assistant"
                aria-expanded={isChatOpen}
                className="relative cursor-pointer focus:outline-none mb-2"
              >
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center pointer-events-none">
                  <TransparentOrchelliaVideo
                    src="/videos/orchellia-opening.mp4"
                    ariaLabel="Orchéllia Orchid Companion"
                    maxDimension={220}
                    className="w-full h-full object-contain pointer-events-none"
                  />
                </div>
              </button>
            </div>
          )}

          {/* Clean Companion Dock */}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#161618] border border-neutral-700 shadow-lg hover:border-neutral-500 transition-colors">
            <button
              type="button"
              onClick={() => setIsChatOpen((o) => !o)}
              className={`p-1.5 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
                isChatOpen ? 'text-[#121214] bg-white' : 'text-neutral-300 hover:text-white'
              }`}
              title={isChatOpen ? 'Hide Orchéllia Chat' : 'Open Orchéllia Chat'}
              aria-label={isChatOpen ? 'Hide Orchéllia Chat' : 'Open Orchéllia Chat'}
            >
              <SquarePen className="w-3.5 h-3.5" />
            </button>

            <div className="h-3.5 w-px bg-neutral-700" />

            <button
              type="button"
              onClick={() => (isTourActive ? stopWalkthrough() : startWalkthrough('full'))}
              className={`px-2.5 py-1 rounded-full text-xs flex items-center space-x-1 transition-colors cursor-pointer ${
                isTourActive
                  ? 'bg-white text-[#121214] font-semibold'
                  : 'text-neutral-300 hover:text-white hover:bg-white/10'
              }`}
              title={isTourActive ? 'Stop Walkthrough Tour' : 'Start AI Full Walkthrough'}
              aria-label={isTourActive ? 'Stop Walkthrough Tour' : 'Start AI Full Walkthrough'}
            >
              <Compass className="w-3 h-3" />
              <span>{isTourActive ? 'Touring' : 'Tour'}</span>
            </button>

            <div className="h-3.5 w-px bg-neutral-700" />

            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`p-1.5 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
                isListening
                  ? 'bg-white text-[#121214]'
                  : isVoicePlaying
                  ? 'text-white'
                  : 'text-neutral-300 hover:text-white'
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
              <Mic className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Draping Guide Modal */}
      <StylingGuideModal isOpen={showStylingModal} onClose={() => setShowStylingModal(false)} />
    </>
  );
}
