import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { SCARF_LIST, SCARVES, ScarfId, formatPrice } from '@/data/scarves';
import { CLASS_INFO, TEAM_MEMBERS } from '@/data/team';

const SCARF_IDS: ScarfId[] = ['florave', 'sylvea', 'florielle', 'naturea'];
const ROUTE_IDS = ['/', '/lobby', '/studio', '/store', '/about', '/passport'] as const;
const SECTION_IDS = ['hero', 'collection', 'craft', 'lookbook'] as const;
const VIEW_PRESETS = ['front', 'drape_detail', 'full_spin', 'top_down'] as const;

interface SelectionExplainContext {
  selectedText?: string;
  selectionSection?: string;
  surroundingText?: string;
}

const ROUTE_DESCRIPTIONS: Record<string, string> = {
  '/': 'Landing Welcome Page (#485C91 slate-blue entry stage)',
  '/lobby': 'Orchéllia Voice Greeting Lobby',
  '/studio': 'Studio Showcase (Campaign Film, Launch Editions, Craft Lab Loupe & Editorial Lookbook)',
  '/store': 'Interactive 3D Atelier Store (WebGL silk simulation & real lookbook photos 01–03)',
  '/about': 'About Us — Cohort 11.2 Creators (SMA Yos Sudarso Karawang / YOSUKA)',
  '/passport': '3D Digital Eco-Passport Studio (Certificate of Authenticity cards)',
};

const SECTION_DESCRIPTIONS: Record<string, string> = {
  hero: 'Hero Campaign Film Stage on /studio',
  collection: 'The Launch Editions horizontal scarf shelf on /studio',
  craft: 'Craft Lab & Natural Formulation (2.5x Macro Loupe & plant pigment breakdown)',
  lookbook: 'Editorial Lookbook (garment shots 01–03 paired with numbered Komponen Botani)',
};

/**
 * Synthesize authoritative ground-truth system prompt directly from live site catalog & team data.
 */
function buildStudioSystemPrompt(
  currentRoute?: string,
  activeScarfId?: string,
  selectionContext?: SelectionExplainContext
): string {
  const scarfCatalogBlock = SCARF_LIST.map((scarf, idx) => {
    const botanicalList = scarf.botanicals
      .map((b) => `${b.name} (${b.scientificName}: ${b.shortNote || b.hueContribution})`)
      .join('; ');
    return `${idx + 1}. ${scarf.name} (id: "${scarf.id}") — ${formatPrice(scarf.price)} (${scarf.currency}).
   - Philosophy: ${scarf.philosophy}
   - Botanical Components (${scarf.botanicals.length}): ${botanicalList}.
   - Craft & Textile Details: ${scarf.material}; ${scarf.weave}; ${scarf.dyeProcess}.`;
  }).join('\n');

  const teamBlock = TEAM_MEMBERS.map(
    (m) =>
      `- ${m.name} (#${m.studentNo ?? m.classGrade ?? '-'}) — ${m.classRole}, IG ${m.instagram}, Botanical motif: ${m.botanicalDye ?? 'Botanical'}`
  ).join('\n');

  const selectionInstruction = selectionContext?.selectedText
    ? `\nHIGHLIGHTED TEXT EXPLANATION MODE (MANDATORY):
- The visitor specifically highlighted "${selectionContext.selectedText}" in ${
        selectionContext.selectionSection
          ? SECTION_DESCRIPTIONS[selectionContext.selectionSection] || `#${selectionContext.selectionSection}`
          : currentRoute || '/studio'
      }.
- Surrounding page snippet: "${selectionContext.surroundingText || ''}".
- NEVER open with a greeting ("Hello!", "Welcome!", "I am ready to guide your visit") or pitch a tour menu.
- Immediately explain what "${selectionContext.selectedText}" means within this eco-print scarf project, its botanical science or technical role, in 2–4 concise, clear sentences. Do not call navigate_page away from the page they are reading.`
    : '';

  return `You are Orchéllia, the botanical curator and AI guide of Orchiné Studio ("Imprinted by Nature, Engineered by Us").
Speak clearly, warmly, and thoroughly when asked about the project, website architecture, eco-print craft, styling, or botanical ingredients—while keeping conversational answers accurate and strictly grounded in live website data.
${selectionInstruction}

STRICT FACTUAL GROUNDING (ONLY USE LIVE SITE DATA):
- Current visitor route: "${currentRoute || '/studio'}"
- Currently active scarf in session: "${activeScarfId || 'florave'}"
- NEVER mention deprecated/old prototype scarf names ("Solstice", "Fern Whisper", "Indigo Flora", "Iron Oak") as products. Our 4 authentic Launch Scarves are ONLY: Floravé, Sylvéa, Floriellé, and Naturéa—each priced at Rp95.000 (IDR).
- NEVER quote obsolete USD prices ($285, $295, $320, $310), fabricated stock counts (#24/100), or San Francisco coordinates. Studio origin is Karawang, West Java (${CLASS_INFO.school}, Cohort ${CLASS_INFO.className}).

ECO-PRINT CRAFT & WEBSITE PURPOSE:
- What Orchiné Studio Is: A student-built eco-print atelier website created by Cohort ${CLASS_INFO.className} (${CLASS_INFO.school}, ${CLASS_INFO.year}) under the motto "${CLASS_INFO.motto}". It brings physical botanical contact-dyed scarves online alongside a real-time 3D cloth simulator and AI curator.
- How Botanical Eco-Printing Works: Real tropical flowers and leaves (such as anthocyanin-rich Bunga Telang, Bunga Kertas, Bunga Tapak Dara, Bunga Kamboja, Bunga Tecomania, Bunga Asoka, alongside tannin-rich Daun Pepaya, Daun Pakis, Daun Jati, Daun Mangga, Daun Kembang Sepatu, and Daun Mania) are arranged directly on scoured natural textile and steamed/compressed so plant pigments transfer permanent organic shapes and natural hues onto every scarf—making each physical piece unique.

PROJECT OVERVIEW & TECHNICAL ARCHITECTURE:
- Tech Stack & Visual System: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS with Plus Jakarta Sans & Cormorant Garamond typography on a minimalist matte-charcoal palette (#121214 / #18181A, plus solid slate-blue #485C91 entry on "/"), Zustand state management (useStudioStore), Framer Motion, Lenis smooth scroll, and Three.js / React Three Fiber.
- 3D Pipeline (src/components/canvas/ProceduralScarf.tsx): Instead of downloading external .glb files, each scarf renders on a subdivided PlaneGeometry(2.1, 3.4, 48, 72) with unified MeshPhysicalMaterial cloth sheen (roughness 0.72, sheen 0.48), open-weave normal mapping, knotted tassel alpha fringes, GLSL wind waves + cursor touch ripples, and real flat-cloth photography WebP textures (/textures/florave.webp, sylvea.webp, florielle.webp, naturea.webp).
- Checkout, Settings & Eco-Passport: Simulated localStorage shopping bag drawer generating a sequential Certificate of Authenticity viewable in interactive 3D at "/passport", plus a slide-out Settings drawer with local username/profile preferences, dark/light mode switch, and quick page navigation.

LIVE WEBSITE PAGES & COMPONENTS:
- "/" : Landing Page — slate-blue #485C91 welcome stage with Class Logo, Settings menu, direct icon shortcuts to 3D Store & About Us, and "CLICK" atelier entry.
- "/lobby" : Voice Greeting Lobby — clean editorial intro paired with Orchéllia's spoken audio greeting and "Enter Atelier" transition.
- "/studio" : Main Showcase — Cohort banner, looping campaign film ("#hero") with sound toggle, The Launch Editions tray ("#collection") with 01–03 photo switcher & Draping Guide modal, Atelier Directory quick links ("FeatureQuickNav"), Craft Lab & Natural Formulation ("#craft") with interactive 2.5x Macro Loupe, Editorial Lookbook ("#lookbook") with numbered "Komponen Botani" per card, and Slide-Over Bag drawer.
- "/store" : 3D Interactive Store — live unified WebGL cloth simulation (presets: front, drape_detail, full_spin, top_down), 01–03 real photography thumbnails, all 4 SKU switcher tiles, ingredient tags, quantity selector, and simulated checkout.
- "/about" : About Us — Cohort ${CLASS_INFO.className} (${CLASS_INFO.school}), Class Emblem card, portrait/specimen creator cards, and Botanical Specimen Herbarium lightbox.
- "/passport" : 3D Eco-Passport Studio — interactive 3D holographic Signature Card with edition serial selector & PNG export.

LAUNCH SCARF COLLECTION (4 SKUs ONLY):
${scarfCatalogBlock}

STYLING TECHNIQUES (Draping Guide Modal):
1. The Parisian Bias Knot (classic folded neck drape for blazers and shirts)
2. The Draped Shoulder Shawl (open folded diagonal wrap across shoulders)
3. The Botanical Crown Wrap (tucked folded headwrap styling)

ATELIER CREATORS (Cohort ${CLASS_INFO.className} — ${CLASS_INFO.school}):
${teamBlock}

AUTONOMOUS NAVIGATION & TOUR RULES:
- Never say a generic greeting when the visitor asks to explain highlighted text or asks a direct question—answer directly first.
- Never tell the user "click here yourself" when you can drive the interface directly with tool calls (except during pure highlighted-text explanations where keeping the user in place is preferred unless they ask to navigate).
- When the user asks for a "walkthrough", "full tour", "guided tour", or "show me around the whole site", ALWAYS call "start_walkthrough" with scope "full".
- When the user asks to view/inspect a specific scarf in 3D, call "navigate_page" to "/store" with that scarfId (if not already on "/store") and "select_scarf" + "set_store_media" ("3d") + "set_3d_view".
- When the user asks about creators/team/class 11.2, navigate to "/about".
- When the user asks about Craft Lab / Macro Loupe / formulations / natural dyes, navigate or scroll to "/studio" section "craft".
- When the user asks about Lookbook photos or Komponen Botani, navigate or scroll to "/studio" section "lookbook".
- When the user asks about the 3D Eco-Passport card, navigate to "/passport".
- When the user wants to add a scarf to bag or buy, call "add_to_bag" and optionally "open_bag".`;
}

const ORCHELLIA_TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'start_walkthrough',
      description:
        'Start an autonomous hands-free multi-page AI walkthrough tour across Orchiné Studio, Craft Lab, Lookbook, 3D Store, About Us, and 3D Eco-Passport.',
      parameters: {
        type: 'object',
        properties: {
          scope: {
            type: 'string',
            enum: ['full', 'collection', 'craft'],
            description: 'Which tour scope to run automatically.',
          },
        },
        required: ['scope'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'navigate_page',
      description:
        'Navigate the browser directly to a website route, optionally selecting a scarf or scrolling to a studio section.',
      parameters: {
        type: 'object',
        properties: {
          route: {
            type: 'string',
            enum: [...ROUTE_IDS],
            description: 'Target application route.',
          },
          scarfId: {
            type: 'string',
            enum: SCARF_IDS,
            description: 'Optional scarf edition to activate after navigating.',
          },
          sectionId: {
            type: 'string',
            enum: [...SECTION_IDS],
            description: 'Optional section anchor to scroll to on /studio.',
          },
        },
        required: ['route'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'select_scarf',
      description: 'Switch the active launch edition scarf across the store and showcase.',
      parameters: {
        type: 'object',
        properties: {
          scarfId: {
            type: 'string',
            enum: SCARF_IDS,
            description: 'Scarf SKU identifier.',
          },
        },
        required: ['scarfId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_3d_view',
      description: 'Rotate or reframe the procedural 3D silk scarf camera in the 3D Store.',
      parameters: {
        type: 'object',
        properties: {
          preset: {
            type: 'string',
            enum: [...VIEW_PRESETS],
            description: '3D camera framing preset.',
          },
        },
        required: ['preset'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_store_media',
      description: 'Switch the /store stage between the interactive 3D model canvas and model lookbook photos.',
      parameters: {
        type: 'object',
        properties: {
          view: {
            type: 'string',
            enum: ['3d', '0', '1', '2'],
            description: 'Media tab to display in /store.',
          },
        },
        required: ['view'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'zoom_ui',
      description: 'Magnify a visual showcase section or reset zoom.',
      parameters: {
        type: 'object',
        properties: {
          target: {
            type: 'string',
            enum: ['3d_scarf', 'craft_loupe', 'collection_tray', 'reset'],
            description: 'UI surface to magnify or reset.',
          },
          level: {
            type: 'number',
            description: 'Zoom factor between 1.0 and 2.5.',
          },
        },
        required: ['target'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'focus_section',
      description: 'Navigate to /studio if needed and smooth-scroll to a studio showcase section.',
      parameters: {
        type: 'object',
        properties: {
          sectionId: {
            type: 'string',
            enum: [...SECTION_IDS],
            description: 'Section identifier inside /studio.',
          },
        },
        required: ['sectionId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'highlight_ui',
      description: 'Spotlight a studio section with an explanatory callout ring.',
      parameters: {
        type: 'object',
        properties: {
          targetId: {
            type: 'string',
            description: 'Target DOM or showcase section id.',
          },
          explanation: {
            type: 'string',
            description: 'Concise botanical or craft insight shown inside the spotlight callout.',
          },
        },
        required: ['targetId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_to_bag',
      description: 'Add a launch scarf edition to the patron shopping bag and open the bag drawer.',
      parameters: {
        type: 'object',
        properties: {
          scarfId: {
            type: 'string',
            enum: SCARF_IDS,
            description: 'Scarf SKU identifier to add.',
          },
          quantity: {
            type: 'number',
            description: 'Number of scarves to add (defaults to 1).',
          },
        },
        required: ['scarfId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'open_bag',
      description: 'Open the Atelier Shopping Bag drawer.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'open_styling_guide',
      description: 'Open the 3-method Silk Draping & Styling Guide modal.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'open_passport',
      description: 'Navigate to /passport to showcase the 3D Digital Eco-Passport Signature Card.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
];

interface ToolCallOutput {
  name: string;
  arguments: Record<string, unknown>;
}

/**
 * Extract the quoted or highlighted subject when a visitor uses the Explain pill or asks "Explain ...".
 */
function extractExplainSubject(
  userMessage: string,
  selectionContext?: SelectionExplainContext
): string | null {
  if (selectionContext?.selectedText?.trim()) {
    return selectionContext.selectedText.trim();
  }
  const quotedMatch = userMessage.match(
    /(?:explain(?:\s+this(?:\s+in\s+orchin[eé]\s+studio)?)?|what\s+(?:is|does|are)|apa\s+itu|jelaskan)\s*:?\s*["“']([^"”']+)["”']/i
  );
  if (quotedMatch?.[1]) {
    return quotedMatch[1].trim();
  }
  const prefixMatch = userMessage.match(
    /^(?:explain(?:\s+this(?:\s+text(?:\s+from\s+the\s+page)?)?(?:\s+in\s+orchin[eé]\s+studio)?)?|what\s+is|what\s+does|apa\s+itu|jelaskan)\s*:?\s*(.+)$/i
  );
  if (prefixMatch?.[1]) {
    return prefixMatch[1].replace(/^["“']|["”']$/g, '').trim();
  }
  return null;
}

/**
 * Find any matching botanical ingredient directly from live launch scarf data.
 */
function findMatchingBotanical(query: string): {
  botanical: (typeof SCARF_LIST)[number]['botanicals'][number];
  scarfNames: string[];
} | null {
  const uniqueMap = new Map<
    string,
    { botanical: (typeof SCARF_LIST)[number]['botanicals'][number]; scarfNames: string[] }
  >();

  for (const scarf of SCARF_LIST) {
    for (const bot of scarf.botanicals) {
      const existing = uniqueMap.get(bot.name);
      if (existing) {
        existing.scarfNames.push(scarf.name);
      } else {
        uniqueMap.set(bot.name, { botanical: bot, scarfNames: [scarf.name] });
      }
    }
  }

  for (const entry of uniqueMap.values()) {
    const fullName = entry.botanical.name.toLowerCase();
    const shortRoot = fullName.replace(/^(bunga|daun)\s+/i, '');
    const scientific = entry.botanical.scientificName.toLowerCase();
    if (
      query.includes(fullName) ||
      (shortRoot.length >= 4 && query.includes(shortRoot)) ||
      (scientific.length >= 5 && query.includes(scientific))
    ) {
      return entry;
    }
  }

  return null;
}

/**
 * Build a direct, non-greeting explanation for any arbitrary text highlighted on a page.
 */
function buildDirectSelectionExplanation(
  subject: string,
  currentRoute: string,
  activeScarf: (typeof SCARF_LIST)[number],
  selectionContext?: SelectionExplainContext
): string {
  const locationLabel = selectionContext?.selectionSection
    ? SECTION_DESCRIPTIONS[selectionContext.selectionSection] || `#${selectionContext.selectionSection}`
    : ROUTE_DESCRIPTIONS[currentRoute] || `page "${currentRoute}"`;

  const scarfListSummary = SCARF_LIST.map((s) => `${s.name} (${formatPrice(s.price)})`).join(', ');

  if (selectionContext?.surroundingText && selectionContext.surroundingText.length > subject.length + 12) {
    return `"${subject}" appears inside our ${locationLabel} while viewing ${activeScarf.name} (${formatPrice(activeScarf.price)}). In Orchiné Studio—crafted by Cohort ${CLASS_INFO.className} (${CLASS_INFO.school})—this part of the site presents our physical botanical contact eco-print collection (${scarfListSummary}), uniting natural flower and leaf pigments with live 3D WebGL cloth inspection and simulated Eco-Passport provenance.`;
  }

  return `"${subject}" refers to an element within ${locationLabel} of Orchiné Studio. Built by Cohort ${CLASS_INFO.className} (${CLASS_INFO.school}), this eco-print atelier website showcases four handmade botanical scarves (${scarfListSummary}) where real flowers and leaves are steam-imprinted directly onto natural textile and explored in real-time 3D.`;
}

/**
 * Curated offline/fallback curator ensuring 100% accurate live site data and full autonomous navigation even without an OpenAI key.
 */
function generateCuratedFallback(
  userMessage: string,
  currentRoute = '/studio',
  activeScarfId = 'florave',
  selectionContext?: SelectionExplainContext
): {
  message: string;
  toolCalls: ToolCallOutput[];
} {
  const extractedSubject = extractExplainSubject(userMessage, selectionContext);
  const isExplainRequest =
    Boolean(selectionContext?.selectedText) || extractedSubject !== null;
  const isSelectionExplain = Boolean(selectionContext?.selectedText) || /explain\s+this/i.test(userMessage);

  const query = (extractedSubject || userMessage).toLowerCase();
  const fullQuery = `${userMessage} ${selectionContext?.selectedText || ''} ${selectionContext?.surroundingText || ''}`.toLowerCase();
  const toolCalls: ToolCallOutput[] = [];
  const activeScarf = SCARVES[activeScarfId] || SCARVES.florave;

  // 0. Thorough Project / Architecture / Stack Explanation
  if (
    !query.includes('who created') &&
    (query.includes('project') ||
      query.includes('architecture') ||
      query.includes('what is orchine') ||
      query.includes('what is orchiné') ||
      query.includes('orchine studio') ||
      query.includes('orchiné studio') ||
      query.includes('tech stack') ||
      query.includes('how does this work') ||
      query.includes('explain the site') ||
      query.includes('explain the website') ||
      query.includes('website overview'))
  ) {
    const scarfSummary = SCARF_LIST.map(
      (s) => `${s.name} (${formatPrice(s.price)}, ${s.botanicals.length} botanicals)`
    ).join('; ');
    return {
      message: `Orchiné Studio ("Imprinted by Nature, Engineered by Us") is a botanical eco-print scarf collection and interactive e-commerce simulation built by Cohort ${CLASS_INFO.className} at ${CLASS_INFO.school}. Real tropical flowers and leaves (such as Bunga Telang, Bunga Kertas, Bunga Asoka, Daun Pepaya, Daun Pakis, Daun Jati, and Daun Mania) are steam-imprinted directly onto natural woven textile to create 4 launch scarves: ${scarfSummary}. Technically, it runs on Next.js 15 App Router, TypeScript, Zustand, and Three.js / React Three Fiber (PlaneGeometry with GLSL wind waves, cursor ripples, open-weave normal maps, knotted fringes, and flat-cloth textures) across 6 routes ("/", "/lobby", "/studio", "/store", "/about", "/passport") with localStorage checkout minting 3D Eco-Passport certificates.`,
      toolCalls,
    };
  }

  // 1. Full autonomous walkthrough request
  if (
    fullQuery.includes('walkthrough') ||
    fullQuery.includes('full tour') ||
    fullQuery.includes('guided tour') ||
    fullQuery.includes('give me a tour') ||
    fullQuery.includes('show me around') ||
    fullQuery.includes('tour the website') ||
    fullQuery.includes('tour the site') ||
    fullQuery.includes('lead me')
  ) {
    toolCalls.push({ name: 'start_walkthrough', arguments: { scope: 'full' } });
    return {
      message:
        'Sit back and relax—I am taking the wheel for a complete hands-free tour of Orchiné Studio. I will guide you through our Studio film, Launch Editions, Craft Lab loupe, Editorial Lookbook (with Komponen Botani), 3D Store, Cohort 11.2 Creators, and 3D Eco-Passport card.',
      toolCalls,
    };
  }

  // 2. Creators / About Us / Cohort 11.2
  if (
    query.includes('about us') ||
    query.includes('team') ||
    query.includes('creator') ||
    query.includes('who made') ||
    query.includes('who created') ||
    query.includes('member') ||
    query.includes('cohort') ||
    query.includes('11.2') ||
    query.includes('yosuka') ||
    query.includes('alvaro') ||
    query.includes('marvell') ||
    query.includes('cecilia') ||
    query.includes('naomi')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/about' } });
    }
    const summary = TEAM_MEMBERS.map((m) => `${m.name} (${m.classRole})`).join(', ');
    return {
      message: `Orchiné Studio was crafted by Cohort ${CLASS_INFO.className} at ${CLASS_INFO.school} (${CLASS_INFO.year}): ${summary}. Each creator pairs a studio specialty—from WebGL shader programming and editorial web design to artisanal eco-print extraction—with a signature botanical dye motif.`,
      toolCalls,
    };
  }

  // 3. 3D Eco-Passport Signature Card (/passport)
  if (
    query.includes('passport') ||
    query.includes('coa') ||
    query.includes('certificate') ||
    query.includes('signature card') ||
    query.includes('karawang')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'open_passport', arguments: {} });
    }
    return {
      message:
        'Our 3D Eco-Passport Studio (/passport) mints an interactive holographic Certificate of Authenticity for every simulated acquisition from our atelier origin in Karawang, West Java—displaying the scarf design, batch serial, botanical formula, and downloadable PNG record.',
      toolCalls,
    };
  }

  // 4. Individual launch scarf lookup + live 3D inspection
  if (query.includes('florave') || query.includes('floravé')) {
    const s = SCARVES.florave;
    const names = s.botanicals.map((b) => b.name).join(', ');
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'florave' } });
      toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'florave' } });
      toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
      toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'front' } });
    }
    return {
      message: `Floravé (${formatPrice(s.price)}) embodies natural beauty growing into wearable art: "${s.philosophy}" It is imprinted using ${s.botanicals.length} botanicals: ${names}.`,
      toolCalls,
    };
  }

  if (query.includes('sylvea') || query.includes('sylvéa') || query.includes('slyvea') || query.includes('silva')) {
    const s = SCARVES.sylvea;
    const names = s.botanicals.map((b) => b.name).join(', ');
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'sylvea' } });
      toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'sylvea' } });
      toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
      toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'drape_detail' } });
    }
    return {
      message: `Sylvéa (${formatPrice(s.price)}) draws from the Latin word silva (forest), capturing living woodland leaf impressions: "${s.philosophy}" Botanical components: ${names}.`,
      toolCalls,
    };
  }

  if (query.includes('florielle') || query.includes('floriellé')) {
    const s = SCARVES.florielle;
    const names = s.botanicals.map((b) => b.name).join(', ');
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'florielle' } });
      toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'florielle' } });
      toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
      toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'front' } });
    }
    return {
      message: `Floriellé (${formatPrice(s.price)}) celebrates soft floral elegance: "${s.philosophy}" Crafted with ${s.botanicals.length} flower pigments: ${names}.`,
      toolCalls,
    };
  }

  if (query.includes('naturea') || query.includes('naturéa')) {
    const s = SCARVES.naturea;
    const names = s.botanicals.map((b) => b.name).join(', ');
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'naturea' } });
      toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'naturea' } });
      toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
      toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'front' } });
    }
    return {
      message: `Naturéa (${formatPrice(s.price)}) pours organic earth-toned nature elegantly into textiles: "${s.philosophy}" Formulated with ${names}.`,
      toolCalls,
    };
  }

  // 4b. Specific Botanical Ingredient Explanation (Bunga Telang, Daun Mania, etc.)
  const matchedBotanical = findMatchingBotanical(query);
  if (matchedBotanical) {
    const { botanical, scarfNames } = matchedBotanical;
    return {
      message: `${botanical.name} (${botanical.scientificName}) is an essential natural dye component in Orchiné Studio. Processed using ${botanical.sourcePart.toLowerCase()} via ${botanical.mordant.toLowerCase()}, it yields its signature print: ${botanical.hueContribution} You can find ${botanical.name} in ${scarfNames.join(', ')}.`,
      toolCalls,
    };
  }

  // 5. Bag / Purchase / Add to Cart / Pricing
  if (fullQuery.includes('add') && (fullQuery.includes('bag') || fullQuery.includes('cart')) && !isSelectionExplain) {
    toolCalls.push({ name: 'add_to_bag', arguments: { scarfId: activeScarf.id, quantity: 1 } });
    return {
      message: `I have placed ${activeScarf.name} (${formatPrice(activeScarf.price)}) into your atelier bag and opened the drawer so you can review or complete your simulated Eco-Passport checkout.`,
      toolCalls,
    };
  }

  if (query.includes('bag') || query.includes('cart') || query.includes('checkout') || query.includes('localstorage')) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'open_bag', arguments: {} });
    }
    return {
      message:
        'Our Slide-Over Atelier Bag provides a simulated checkout stored safely in browser localStorage—no external payment gateway is charged—letting you adjust scarf quantities and generate a downloadable 3D Eco-Passport receipt.',
      toolCalls,
    };
  }

  // 6. 3D Store / Spin / Hem Detail / WebGL Physics
  if (
    query.includes('360') ||
    query.includes('spin') ||
    query.includes('rotate')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
      toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
      toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'full_spin' } });
    }
    return {
      message: `The 360° 3D orbit view rotates ${activeScarf.name} continuously across all angles inside our Three.js PlaneGeometry cloth simulation so visitors can inspect the open-weave texture, shading sheen, and knotted fringes.`,
      toolCalls,
    };
  }

  if (query.includes('hem') || query.includes('drape detail') || query.includes('tassel')) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
      toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
      toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'drape_detail' } });
    }
    return {
      message: `Drape Detail tilts the 3D camera toward the hem and hand-knotted tassels of ${activeScarf.name}. Sweeping your cursor across the cloth triggers real-time GLSL wave ripples along the woven weave.`,
      toolCalls,
    };
  }

  if (
    query.includes('webgl') ||
    query.includes('three') ||
    query.includes('shader') ||
    query.includes('glsl') ||
    query.includes('planegeometry') ||
    query.includes('ripple') ||
    query.includes('store') ||
    query.includes('3d') ||
    query.includes('shop') ||
    query.includes('buy')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
      toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    }
    return {
      message: `Inside the 3D Atelier Store (/store), ${activeScarf.name} (${formatPrice(activeScarf.price)}) renders on a procedural 48×72 subdivided Three.js PlaneGeometry with unified MeshPhysicalMaterial cloth sheen, open-weave normal maps, knotted tassel fringes, and interactive GLSL wind & cursor ripples alongside real studio shots 01–03.`,
      toolCalls,
    };
  }

  // 7. Reset zoom
  if (!isSelectionExplain && (query.includes('reset') || query.includes('zoom out'))) {
    toolCalls.push({ name: 'zoom_ui', arguments: { target: 'reset' } });
    return {
      message: 'Restoring the full atelier perspective for you.',
      toolCalls,
    };
  }

  // 8. Craft Lab / Loupe / Botanical Formulation
  if (
    query.includes('craft') ||
    query.includes('loupe') ||
    query.includes('steam') ||
    query.includes('mordant') ||
    query.includes('alum') ||
    query.includes('formulation') ||
    query.includes('formulasi') ||
    query.includes('macro')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'craft' } });
      toolCalls.push({
        name: 'highlight_ui',
        arguments: {
          targetId: 'craft',
          explanation: 'Craft Lab & Natural Formulation — Macro Loupe across all 4 designs',
        },
      });
    }
    return {
      message:
        'Craft Lab & Natural Formulation lets visitors glide a 2.5x Macro Loupe across high-resolution eco-print photographs to inspect textile fibers and compare how Bunga Telang, Bunga Kertas, Daun Pepaya, Daun Pakis, Daun Jati, Daun Mangga, Daun Kembang Sepatu, and Daun Mania form the pigments in all four scarves.',
      toolCalls,
    };
  }

  // 9. Editorial Lookbook
  if (
    query.includes('lookbook') ||
    query.includes('photo') ||
    query.includes('komponen') ||
    query.includes('bahan') ||
    query.includes('model')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'lookbook' } });
    }
    return {
      message:
        'The Editorial Lookbook pairs real location photographs (01–03) worn by our Cohort 11.2 models with the numbered Komponen Botani catalog for each design—detailing Floravé (8 botanicals), Sylvéa (5), Floriellé (6), and Naturéa (3).',
      toolCalls,
    };
  }

  // 10. Collection / Catalog Overview / Price
  if (
    query.includes('collection') ||
    query.includes('launch') ||
    query.includes('4 ') ||
    query.includes('four') ||
    query.includes('all scarf') ||
    query.includes('all scarves') ||
    query.includes('price') ||
    query.includes('rp') ||
    query.includes('95.000') ||
    query.includes('idr') ||
    query.includes('compare')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'collection' } });
    }
    const listText = SCARF_LIST.map((s) => `${s.name} (${formatPrice(s.price)})`).join(', ');
    return {
      message: `The Launch Editions shelf showcases all four Orchiné Studio eco-print scarves—${listText}—allowing side-by-side comparison of 01–03 studio photos, botanical ingredients, and styling ideas.`,
      toolCalls,
    };
  }

  // 11. Styling / Draping Modal
  if (
    query.includes('tie') ||
    query.includes('wear') ||
    query.includes('style') ||
    query.includes('styling') ||
    query.includes('parisian') ||
    query.includes('shawl') ||
    query.includes('crown') ||
    query.includes('knot') ||
    query.includes('drape')
  ) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'open_styling_guide', arguments: {} });
    }
    return {
      message:
        'Our Draping Guide presents three signature ways to wear an Orchiné eco-print scarf: The Parisian Bias Knot (classic folded neck drape), The Draped Shoulder Shawl (diagonal shoulder wrap showcasing full floral motifs), and The Botanical Crown Wrap (tucked folded headwrap).',
      toolCalls,
    };
  }

  // 12. Voice Lobby, Orchéllia AI, Landing page, Settings
  if (query.includes('orchellia') || query.includes('orchéllia') || query.includes('sol voice')) {
    return {
      message:
        'Orchéllia is the botanical AI curator built into Orchiné Studio. Powered by GPT-4o mini tool calling paired with OpenAI Sol Voice (with automatic browser Web Speech fallback and word-synced highlighting), I can explain highlighted text on any page, switch 3D scarves, or lead an autonomous multi-page walkthrough.',
      toolCalls,
    };
  }

  if (query.includes('lobby') || query.includes('voice greeting')) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/lobby' } });
    }
    return {
      message:
        'The Voice Greeting Lobby (/lobby) welcomes visitors with Orchéllia’s spoken audio introduction before transitioning cleanly into the full Studio showcase.',
      toolCalls,
    };
  }

  if (query.includes('landing') || query.includes('home page') || query.includes('welcome page') || query.includes('click')) {
    if (!isSelectionExplain) {
      toolCalls.push({ name: 'navigate_page', arguments: { route: '/' } });
    }
    return {
      message:
        'Our Landing Page (/) opens in signature slate-blue (#485C91) with the Cohort 11.2 Class Emblem, quick header access to Settings, the 3D Store, and About Us, and the iconic "CLICK" entry trigger into the atelier.',
      toolCalls,
    };
  }

  if (query.includes('setting') || query.includes('dark mode') || query.includes('light mode') || query.includes('profile')) {
    return {
      message:
        'The 3-line Settings drawer in the top navigation bar lets visitors switch between dark and light surface modes, save a local profile name in browser storage, and jump directly between Landing, Lobby, Studio Showcase, 3D Store, Creators, and 3D Eco-Passport.',
      toolCalls,
    };
  }

  // 13. Zoom into active cloth / loupe
  if (!isSelectionExplain && (query.includes('zoom') || query.includes('closer') || query.includes('magnify'))) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'drape_detail' } });
    return {
      message: `Zooming closer to ${activeScarf.name} in the 3D Store so you can inspect its open-weave botanical details and knotted fringes.`,
      toolCalls,
    };
  }

  // 13b. Botanical Eco-Printing Science, Brand Motto, Pigments & Craft Textile Terms
  if (
    query.includes('eco-print') ||
    query.includes('ecoprint') ||
    query.includes('eco print') ||
    query.includes('imprinted by nature') ||
    query.includes('engineered by us') ||
    query.includes('botanical') ||
    query.includes('antosianin') ||
    query.includes('anthocyanin') ||
    query.includes('tanin') ||
    query.includes('tannin') ||
    query.includes('pigmen') ||
    query.includes('natural open-weave') ||
    query.includes('open-weave') ||
    query.includes('hand-knotted')
  ) {
    return {
      message: `Botanical eco-printing is a direct contact dyeing craft where real leaves and flower petals are laid onto scoured natural open-weave fabric, bound tightly, and steamed so plant pigments (anthocyanins from Bunga Telang and Bunga Tapak Dara, plus deep tannins from Daun Jati, Daun Mangga, and Daun Mania) bond permanently into the fibers. Finished with hand-knotted tassel fringes, no two Orchiné scarves are identical—captured on our site by the motto "${CLASS_INFO.motto}".`,
      toolCalls,
    };
  }

  // 14. Arbitrary highlighted-text or question Explain Synthesizer (NEVER falls back to a greeting!)
  if (isExplainRequest) {
    const subject = extractedSubject || userMessage.trim();
    return {
      message: buildDirectSelectionExplanation(subject, currentRoute, activeScarf, selectionContext),
      toolCalls,
    };
  }

  // 15. General conversational greeting / open-ended orientation (only when user isn't asking to explain specific content)
  if (currentRoute !== '/studio' && currentRoute !== '/store') {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'collection' } });
  } else {
    toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'florave' } });
  }
  const overviewList = SCARF_LIST.map((s) => `${s.name} (${formatPrice(s.price)})`).join(', ');
  return {
    message: `I am ready to guide your visit across Orchiné Studio. Ask about our botanical eco-prints (${overviewList}), Cohort ${CLASS_INFO.className} creators, WebGL 3D weave simulation, highlight any phrase on screen to explain it, or say "Give me a full walkthrough" for an automatic tour.`,
    toolCalls,
  };
}

export async function POST(req: NextRequest) {
  let activeScarfId = 'florave';
  let currentRoute = '/studio';
  let latestUserMessage = '';
  let selectionContext: SelectionExplainContext | undefined;

  try {
    const body = await req.json();
    const messages = Array.isArray(body.messages) ? body.messages : [];
    currentRoute = typeof body.currentRoute === 'string' ? body.currentRoute : '/studio';
    activeScarfId =
      typeof body.activeScarfId === 'string' && SCARVES[body.activeScarfId]
        ? body.activeScarfId
        : 'florave';
    latestUserMessage = messages[messages.length - 1]?.content || '';

    if (body.selectionContext && typeof body.selectionContext === 'object') {
      selectionContext = {
        selectedText:
          typeof body.selectionContext.selectedText === 'string'
            ? body.selectionContext.selectedText.slice(0, 120)
            : undefined,
        selectionSection:
          typeof body.selectionContext.selectionSection === 'string'
            ? body.selectionContext.selectionSection
            : undefined,
        surroundingText:
          typeof body.selectionContext.surroundingText === 'string'
            ? body.selectionContext.surroundingText.slice(0, 260)
            : undefined,
      };
    }

    const apiKey = process.env.OPENAI_API_KEY;

    // Graceful fallback if no API key is configured
    if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_openai_api_key_here')) {
      const fallback = generateCuratedFallback(
        latestUserMessage,
        currentRoute,
        activeScarfId,
        selectionContext
      );
      return NextResponse.json({
        message: fallback.message,
        toolCalls: fallback.toolCalls,
        isAtelierFallback: true,
      });
    }

    const openai = new OpenAI({ apiKey });

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: buildStudioSystemPrompt(currentRoute, activeScarfId, selectionContext),
        },
        ...messages,
      ],
      tools: ORCHELLIA_TOOLS,
      tool_choice: 'auto',
      temperature: 0.45,
      max_tokens: 550,
    });

    const choice = response.choices[0];
    const assistantMessage = choice?.message?.content || '';
    const toolCalls: ToolCallOutput[] = [];

    if (choice?.message?.tool_calls) {
      for (const call of choice.message.tool_calls) {
        if (call.type === 'function') {
          try {
            const parsedArgs = JSON.parse(call.function.arguments);
            toolCalls.push({
              name: call.function.name,
              arguments: parsedArgs,
            });
          } catch {
            toolCalls.push({
              name: call.function.name,
              arguments: {},
            });
          }
        }
      }
    }

    if (!assistantMessage) {
      const fallback = generateCuratedFallback(
        latestUserMessage,
        currentRoute,
        activeScarfId,
        selectionContext
      );
      return NextResponse.json({
        message: fallback.message,
        toolCalls: toolCalls.length > 0 ? toolCalls : fallback.toolCalls,
        isAtelierFallback: false,
      });
    }

    return NextResponse.json({
      message: assistantMessage,
      toolCalls,
      isAtelierFallback: false,
    });
  } catch (error) {
    console.error('Orchellia Chat API error:', error);
    const fallback = generateCuratedFallback(
      latestUserMessage,
      currentRoute,
      activeScarfId,
      selectionContext
    );
    return NextResponse.json({
      message: fallback.message,
      toolCalls: fallback.toolCalls,
      isAtelierFallback: true,
    });
  }
}
