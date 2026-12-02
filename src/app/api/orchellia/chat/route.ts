import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { SCARF_LIST, SCARVES, ScarfId, formatPrice } from '@/data/scarves';
import { CLASS_INFO, TEAM_MEMBERS } from '@/data/team';

const SCARF_IDS: ScarfId[] = ['florave', 'sylvea', 'florielle', 'naturea'];
const ROUTE_IDS = ['/', '/lobby', '/studio', '/store', '/about', '/passport'] as const;
const SECTION_IDS = ['hero', 'collection', 'craft', 'lookbook'] as const;
const VIEW_PRESETS = ['front', 'drape_detail', 'full_spin', 'top_down'] as const;

/**
 * Synthesize authoritative ground-truth system prompt directly from live site catalog & team data.
 */
function buildStudioSystemPrompt(currentRoute?: string, activeScarfId?: string): string {
  const scarfCatalogBlock = SCARF_LIST.map((scarf, idx) => {
    const botanicalList = scarf.botanicals
      .map((b) => `${b.name} (${b.shortNote || b.hueContribution})`)
      .join('; ');
    return `${idx + 1}. ${scarf.name} (id: "${scarf.id}") — ${formatPrice(scarf.price)}.
   - Philosophy: ${scarf.philosophy}
   - Botanical Components (${scarf.botanicals.length}): ${botanicalList}.
   - Details: ${scarf.material}; ${scarf.weave}; ${scarf.dyeProcess}.`;
  }).join('\n');

  const teamBlock = TEAM_MEMBERS.map(
    (m) =>
      `- ${m.name} (#${m.studentNo ?? m.classGrade ?? '-'}) — ${m.classRole}, IG ${m.instagram}, Botanical motif: ${m.botanicalDye ?? 'Botanical'}`
  ).join('\n');

  return `You are Orchéllia, the botanical curator and AI guide of Orchiné Studio ("Imprinted by Nature, Engineered by Us").
Speak clearly, warmly, and thoroughly when asked about the project, website architecture, styling, or botanical ingredients—while keeping conversational answers well-structured and strictly grounded in live website data.

STRICT FACTUAL GROUNDING (ONLY USE LIVE SITE DATA):
- Current visitor route: "${currentRoute || '/studio'}"
- Currently active scarf in session: "${activeScarfId || 'florave'}"
- NEVER mention deprecated/old prototype scarf names ("Solstice", "Fern Whisper", "Indigo Flora", "Iron Oak") as products. Our 4 authentic Launch Scarves are ONLY: Floravé, Sylvéa, Floriellé, and Naturéa.
- NEVER quote fabricated stock counts (#24/100), made-up steam times/temperatures (180 min, 98°C), fabricated fabric weights/dimensions, or San Francisco coordinates. Studio location is Karawang, West Java (${CLASS_INFO.school}, Cohort ${CLASS_INFO.className}).

PROJECT OVERVIEW & TECHNICAL ARCHITECTURE:
- Concept: Interactive botanical eco-print scarf showcase & simulated digital storefront fusing physical artisanal eco-printing with procedural WebGL and conversational AI.
- Tech Stack & Visual System: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS with Plus Jakarta Sans & Cormorant Garamond typography on a minimalist matte-charcoal palette (#121214 / #18181A, plus solid slate-blue #485C91 entry on "/"), Zustand state management (useStudioStore), Framer Motion, Lenis smooth scroll, and Three.js / React Three Fiber.
- 3D Pipeline (src/components/canvas/ProceduralScarf.tsx): Instead of downloading external .glb files, each scarf renders on a subdivided PlaneGeometry(2.1, 3.4, 48, 72) with unified MeshPhysicalMaterial cloth sheen (roughness 0.72, sheen 0.48), open-weave normal mapping, knotted tassel alpha fringes, GLSL wind waves + cursor touch ripples, and real flat-cloth photography WebP textures (/textures/florave.webp, sylvea.webp, florielle.webp, naturea.webp).
- Checkout & Eco-Passport: Simulated localStorage shopping bag drawer generating a sequential Certificate of Authenticity (#0000+) viewable in interactive 3D at "/passport".

LIVE WEBSITE PAGES & COMPONENTS:
- "/" : Landing Page — slate-blue #485C91 welcome stage with Class Logo, direct icon shortcuts to 3D Store & About Us, and "CLICK" atelier entry.
- "/lobby" : Voice Greeting Lobby — clean editorial intro paired with Orchéllia's spoken audio greeting and "Enter Atelier" transition.
- "/studio" : Main Showcase — Cohort banner, looping campaign film ("#hero") with sound toggle, The Launch Editions tray ("#collection") with 01–03 photo switcher & Draping Guide modal, Atelier Directory quick links ("FeatureQuickNav"), Craft Lab & Natural Formulation ("#craft") with interactive Macro Loupe, Editorial Lookbook ("#lookbook") with "Komponen Botani" per card, and Slide-Over Bag drawer.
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
- Never tell the user "click here yourself" when you can drive the interface directly with tool calls!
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
 * Curated offline/fallback curator ensuring 100% accurate live site data and full autonomous navigation even without an OpenAI key.
 */
function generateCuratedFallback(
  userMessage: string,
  currentRoute = '/studio',
  activeScarfId = 'florave'
): {
  message: string;
  toolCalls: ToolCallOutput[];
} {
  const query = userMessage.toLowerCase();
  const toolCalls: ToolCallOutput[] = [];
  const activeScarf = SCARVES[activeScarfId] || SCARVES.florave;

  // 0. Thorough Project / Architecture / Stack Explanation
  if (
    query.includes('project') ||
    query.includes('architecture') ||
    query.includes('what is orchine') ||
    query.includes('what is orchiné') ||
    query.includes('tech stack') ||
    query.includes('how does this work') ||
    query.includes('explain the site') ||
    query.includes('explain the website') ||
    query.includes('website overview')
  ) {
    const scarfSummary = SCARF_LIST.map((s) => `${s.name} (${formatPrice(s.price)}, ${s.botanicals.length} botanicals)`).join('; ');
    return {
      message: `Orchiné Studio ("Imprinted by Nature, Engineered by Us") is a botanical eco-print showcase and simulated store built by Cohort ${CLASS_INFO.className} at ${CLASS_INFO.school}. Built with Next.js 15 App Router, TypeScript, Zustand, and Three.js / React Three Fiber, every scarf uses a unified WebGL cloth simulation (PlaneGeometry with GLSL wind waves, cursor ripples, open-weave normal maps, knotted fringes, and flat-cloth textures) across 6 pages ("/", "/lobby", "/studio", "/store", "/about", "/passport"). Our 4 launch designs are ${scarfSummary}, with simulated local checkout minting 3D Eco-Passport certificates.`,
      toolCalls,
    };
  }

  // 1. Full autonomous walkthrough request
  if (
    query.includes('walkthrough') ||
    query.includes('full tour') ||
    query.includes('guided tour') ||
    query.includes('give me a tour') ||
    query.includes('show me around') ||
    query.includes('tour the website') ||
    query.includes('tour the site') ||
    query.includes('lead me')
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
    query.includes('member') ||
    query.includes('cohort') ||
    query.includes('11.2') ||
    query.includes('yosuka') ||
    query.includes('alvaro') ||
    query.includes('marvell') ||
    query.includes('cecilia') ||
    query.includes('naomi')
  ) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/about' } });
    const summary = TEAM_MEMBERS.map((m) => `${m.name} (${m.classRole})`).join(', ');
    return {
      message: `Taking you to our About Us page now. Orchiné Studio was crafted by Cohort ${CLASS_INFO.className} at ${CLASS_INFO.school}: ${summary}.`,
      toolCalls,
    };
  }

  // 3. 3D Eco-Passport Signature Card (/passport)
  if (
    query.includes('passport') ||
    query.includes('coa') ||
    query.includes('certificate') ||
    query.includes('signature card')
  ) {
    toolCalls.push({ name: 'open_passport', arguments: {} });
    return {
      message:
        'Bringing you to the 3D Eco-Passport Studio now. Every simulated acquisition mints a custom digital Certificate of Authenticity with batch coordinates and botanical provenance.',
      toolCalls,
    };
  }

  // 4. Individual launch scarf lookup + live 3D inspection
  if (
    query.includes('florave') ||
    query.includes('floravé') ||
    query.includes('telang') ||
    query.includes('kertas') ||
    query.includes('tecomania') ||
    query.includes('tapak dara') ||
    query.includes('kamboja') ||
    query.includes('pepaya')
  ) {
    const s = SCARVES.florave;
    const names = s.botanicals.map((b) => b.name).join(', ');
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'florave' } });
    toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'florave' } });
    toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'front' } });
    return {
      message: `Opening Floravé (${formatPrice(s.price)}) inside the 3D Store now. "${s.philosophy}" Created from ${s.botanicals.length} botanicals: ${names}.`,
      toolCalls,
    };
  }

  if (
    query.includes('sylvea') ||
    query.includes('sylvéa') ||
    query.includes('slyvea') ||
    query.includes('mangga') ||
    query.includes('kembang sepatu') ||
    query.includes('pakis') ||
    query.includes('silva')
  ) {
    const s = SCARVES.sylvea;
    const names = s.botanicals.map((b) => b.name).join(', ');
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'sylvea' } });
    toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'sylvea' } });
    toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'drape_detail' } });
    return {
      message: `Opening Sylvéa (${formatPrice(s.price)}) inside the 3D Store and focusing on its drape detail. "${s.philosophy}" Botanical components: ${names}.`,
      toolCalls,
    };
  }

  if (
    query.includes('florielle') ||
    query.includes('floriellé')
  ) {
    const s = SCARVES.florielle;
    const names = s.botanicals.map((b) => b.name).join(', ');
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'florielle' } });
    toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'florielle' } });
    toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'front' } });
    return {
      message: `Switching to Floriellé (${formatPrice(s.price)}) in our 3D Store. "${s.philosophy}" Crafted with ${names}.`,
      toolCalls,
    };
  }

  if (
    query.includes('naturea') ||
    query.includes('naturéa') ||
    query.includes('mania') ||
    query.includes('jati') ||
    query.includes('asoka')
  ) {
    const s = SCARVES.naturea;
    const names = s.botanicals.map((b) => b.name).join(', ');
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store', scarfId: 'naturea' } });
    toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'naturea' } });
    toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'front' } });
    return {
      message: `Introducing Naturéa (${formatPrice(s.price)}) in 3D. "${s.philosophy}" Formulated with ${names}.`,
      toolCalls,
    };
  }

  // 5. Bag / Purchase / Add to Cart actions
  if (query.includes('add') && (query.includes('bag') || query.includes('cart'))) {
    toolCalls.push({ name: 'add_to_bag', arguments: { scarfId: activeScarf.id, quantity: 1 } });
    return {
      message: `I have placed ${activeScarf.name} (${formatPrice(activeScarf.price)}) into your atelier bag and opened the drawer so you can review or complete your simulated Eco-Passport checkout.`,
      toolCalls,
    };
  }

  if (query.includes('bag') || query.includes('cart') || query.includes('checkout')) {
    toolCalls.push({ name: 'open_bag', arguments: {} });
    return {
      message:
        'Opening your atelier shopping bag now. From here you can adjust quantities or generate your downloadable Eco-Passport receipt.',
      toolCalls,
    };
  }

  // 6. 3D Store / Spin / Hem Detail / Photo views
  if (
    query.includes('360') ||
    query.includes('spin') ||
    query.includes('rotate')
  ) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
    toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'full_spin' } });
    return {
      message: `Enabling a continuous 360° orbit on ${activeScarf.name} in the 3D Atelier Store so you can inspect the open-weave cloth texture and knotted tassel fringes from every angle.`,
      toolCalls,
    };
  }

  if (query.includes('hem') || query.includes('drape detail') || query.includes('tassel')) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
    toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'drape_detail' } });
    return {
      message: `Tilting the camera toward the hem and knotted tassels of ${activeScarf.name}. Sweep your cursor across the cloth in 3D to trigger unified WebGL wave ripples.`,
      toolCalls,
    };
  }

  if (query.includes('store') || query.includes('3d') || query.includes('shop') || query.includes('buy')) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
    toolCalls.push({ name: 'set_store_media', arguments: { view: '3d' } });
    return {
      message: `Here is our dedicated 3D Store with ${activeScarf.name} (${formatPrice(activeScarf.price)}) running our unified WebGL cloth simulation. Switch between Floravé, Sylvéa, Floriellé, and Naturéa, inspect real photos 01–03, or add to bag anytime.`,
      toolCalls,
    };
  }

  // 7. Reset zoom
  if (query.includes('reset') || query.includes('zoom out')) {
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
    query.includes('macro')
  ) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'craft' } });
    toolCalls.push({
      name: 'highlight_ui',
      arguments: {
        targetId: 'craft',
        explanation: 'Craft Lab & Natural Formulation — Macro Loupe across all 4 designs',
      },
    });
    return {
      message:
        'Bringing you to Craft Lab & Natural Formulation. Hover over the Macro Loupe to inspect weave details while comparing how flowers and leaves—including Bunga Telang, Bunga Kertas, Daun Pepaya, Daun Pakis, Daun Jati, Daun Mangga, Daun Kembang Sepatu, and Daun Mania—shape all four scarves.',
      toolCalls,
    };
  }

  // 9. Editorial Lookbook
  if (query.includes('lookbook') || query.includes('photo') || query.includes('komponen') || query.includes('model')) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'lookbook' } });
    return {
      message:
        'Scrolling directly to our Editorial Lookbook, where each card pairs 01–03 real garment photos with the numbered Komponen Botani breakdown for Floravé (8 botanicals), Sylvéa (5), Floriellé (6), and Naturéa (3).',
      toolCalls,
    };
  }

  // 10. Collection / Catalog Overview
  if (
    query.includes('collection') ||
    query.includes('launch') ||
    query.includes('4 ') ||
    query.includes('four') ||
    query.includes('all scarf') ||
    query.includes('all scarves') ||
    query.includes('price') ||
    query.includes('compare')
  ) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'collection' } });
    const listText = SCARF_LIST.map((s) => `${s.name} (${formatPrice(s.price)})`).join(', ');
    return {
      message: `Taking you to The Launch Editions tray inside Studio. Our four botanical eco-print scarves are ${listText}—each imprinted directly with natural floral and leaf pigments.`,
      toolCalls,
    };
  }

  // 11. Styling / Draping Modal
  if (query.includes('tie') || query.includes('wear') || query.includes('style') || query.includes('knot') || query.includes('drape')) {
    toolCalls.push({ name: 'open_styling_guide', arguments: {} });
    return {
      message:
        'I have opened our Draping Guide featuring three signature methods: The Parisian Bias Knot, The Draped Shoulder Shawl, and The Botanical Crown Wrap.',
      toolCalls,
    };
  }

  // 12. Voice Lobby or Landing page navigation
  if (query.includes('lobby') || query.includes('voice greeting')) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/lobby' } });
    return {
      message: 'Taking you to the Orchéllia Voice Lobby, where visitors hear my spoken greeting and read our atelier intro before entering the showcase.',
      toolCalls,
    };
  }

  if (query.includes('landing') || query.includes('home page') || query.includes('welcome page')) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/' } });
    return {
      message: 'Returning to the Orchiné Studio landing screen for you.',
      toolCalls,
    };
  }

  // 13. Zoom into active cloth / loupe
  if (query.includes('zoom') || query.includes('closer') || query.includes('magnify')) {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/store' } });
    toolCalls.push({ name: 'set_3d_view', arguments: { preset: 'drape_detail' } });
    return {
      message: `Zooming closer to ${activeScarf.name} in the 3D Store so you can inspect its open-weave botanical details and knotted fringes.`,
      toolCalls,
    };
  }

  // Default proactive curated orientation using live catalog
  if (currentRoute !== '/studio' && currentRoute !== '/store') {
    toolCalls.push({ name: 'navigate_page', arguments: { route: '/studio', sectionId: 'collection' } });
  } else {
    toolCalls.push({ name: 'select_scarf', arguments: { scarfId: 'florave' } });
  }
  return {
    message:
      'I am ready to guide your visit across Orchiné Studio. Ask me about Floravé ($285), Sylvéa ($295), Floriellé ($320), or Naturéa ($310), ask about our Cohort 11.2 creators, or say "Give me a full walkthrough" for an automatic hands-free tour across every page.',
    toolCalls,
  };
}

export async function POST(req: NextRequest) {
  let activeScarfId = 'florave';
  try {
    const body = await req.json();
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const currentRoute = typeof body.currentRoute === 'string' ? body.currentRoute : '/studio';
    activeScarfId =
      typeof body.activeScarfId === 'string' && SCARVES[body.activeScarfId]
        ? body.activeScarfId
        : 'florave';
    const latestUserMessage = messages[messages.length - 1]?.content || '';

    const apiKey = process.env.OPENAI_API_KEY;

    // Graceful fallback if no API key is configured
    if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_openai_api_key_here')) {
      const fallback = generateCuratedFallback(latestUserMessage, currentRoute, activeScarfId);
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
        { role: 'system', content: buildStudioSystemPrompt(currentRoute, activeScarfId) },
        ...messages,
      ],
      tools: ORCHELLIA_TOOLS,
      tool_choice: 'auto',
      temperature: 0.55,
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

    return NextResponse.json({
      message: assistantMessage || 'I am here with you in the atelier. Would you like a full walkthrough or to inspect one of our four silk editions?',
      toolCalls,
      isAtelierFallback: false,
    });
  } catch (error) {
    console.error('Orchellia Chat API error:', error);
    const s = SCARVES[activeScarfId] || SCARVES.florave;
    return NextResponse.json({
      message: `The atelier breeze is quiet for a moment. Meanwhile, ${s.name} ($${s.price} USD) awaits in our 3D Store—or ask me for a full walkthrough.`,
      toolCalls: [{ name: 'select_scarf', arguments: { scarfId: s.id } }],
      isAtelierFallback: true,
    });
  }
}
