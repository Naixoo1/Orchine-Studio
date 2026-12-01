export interface BotanicalComponent {
  name: string;
  scientificName: string;
  sourcePart: string;
  mordant: string;
  hueContribution: string;
  shortNote?: string;
}

export interface MaterialPhysicalProps {
  roughness: number;
  metalness: number;
  sheen: number;
  sheenRoughness: number;
  sheenColor: string;
  clearcoat: number;
  clearcoatRoughness: number;
  transmission: number;
  thickness: number;
  ior: number;
}

export interface WavePhysicsParams {
  baseFrequency: number;
  baseSpeed: number;
  amplitude: number;
  damping: number;
  cursorInfluence: number;
}

export type ScarfId = 'florave' | 'sylvea' | 'florielle' | 'naturea';
export type LegacyScarfId = 'solstice' | 'fern-whisper' | 'indigo-flora' | 'iron-oak';

export interface ScarfItem {
  id: ScarfId | LegacyScarfId;
  name: string;
  subtitle: string;
  tagline: string;
  season: string;
  price: number;
  currency: string;
  dimensions: string;
  material: string;
  weave: string;
  weight: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    sheen: string;
    background: string;
  };
  botanicals: BotanicalComponent[];
  dyeProcess: string;
  harvestNotes: string;
  materialProps: MaterialPhysicalProps;
  wavePhysics: WavePhysicsParams;
  texturePath: string;
  photoUrl: string;
  lookbookImages: string[];
  inStock: boolean;
  editionLimit: number;
  currentEdition: number;
  story: string;
  philosophy: string;
}

const UNIFIED_SILK_MATERIAL_PROPS: MaterialPhysicalProps = {
  roughness: 0.72,
  metalness: 0.01,
  sheen: 0.48,
  sheenRoughness: 0.7,
  sheenColor: '#FAF7EE',
  clearcoat: 0.04,
  clearcoatRoughness: 0.5,
  transmission: 0,
  thickness: 0.35,
  ior: 1.45,
};

const UNIFIED_WAVE_PHYSICS: WavePhysicsParams = {
  baseFrequency: 1.2,
  baseSpeed: 0.8,
  amplitude: 0.18,
  damping: 0.94,
  cursorInfluence: 0.35,
};

const BOTANICAL_CATALOG = {
  bungaTelang: {
    name: 'Bunga Telang',
    scientificName: 'Clitoria ternatea',
    sourcePart: 'Kelopak bunga biru segar',
    mordant: 'Pigmen antosianin alami',
    hueContribution: 'Menghasilkan warna biru keunguan atau biru kehijauan (mengandung pigmen antosianin).',
    shortNote: 'Biru keunguan/kehijauan (pigmen antosianin).',
  },
  bungaKertas: {
    name: 'Bunga Kertas',
    scientificName: 'Bougainvillea spectabilis',
    sourcePart: 'Kelopak bract pilihan',
    mordant: 'Tawas (Alum) fiksator',
    hueContribution: 'Bagian kelopak (bract) menghasilkan warna merah muda (pink), magenta, atau ungu muda yang lembut namun jelas.',
    shortNote: 'Pink, magenta, hingga ungu muda lembut.',
  },
  bungaTecomania: {
    name: 'Bunga Tecomania',
    scientificName: 'Tecomaria capensis',
    sourcePart: 'Mahkota bunga terompet',
    mordant: 'Fiksasi kukus uap hangat',
    hueContribution: 'Menghasilkan aksen warna oranye atau kuning kemerahan dengan bentuk bunga terompet memanjang.',
    shortNote: 'Aksen oranye/kuning berbentukan terompet.',
  },
  bungaTapakDara: {
    name: 'Bunga Tapak Dara',
    scientificName: 'Catharanthus roseus',
    sourcePart: 'Kelopak bunga utuh',
    mordant: 'Primer protein alami',
    hueContribution: 'Menghasilkan warna merah muda lembut hingga keunguan sesuai warna kelopak bunganya.',
    shortNote: 'Merah muda lembut hingga keunguan.',
  },
  bungaKamboja: {
    name: 'Bunga Kamboja',
    scientificName: 'Plumeria alba',
    sourcePart: 'Kelopak lebar segar',
    mordant: 'Tawas ringan',
    hueContribution: 'Menghasilkan jejak warna kuning pucat, krem, atau cokelat muda dengan bentuk kelopak yang lebar.',
    shortNote: 'Kuning pucat, krem, cokelat berkelopak lebar.',
  },
  daunPepaya: {
    name: 'Daun Pepaya',
    scientificName: 'Carica papaya',
    sourcePart: 'Lembaran daun menjari besar',
    mordant: 'Ekstraksi kukus langsung',
    hueContribution: 'Berfungsi memberikan motif menjari berukuran besar sebagai pusat perhatian (centerpiece) pada kain.',
    shortNote: 'Motif menjari besar (centerpiece) pada kain.',
  },
  daunPakis: {
    name: 'Daun Pakis',
    scientificName: 'Polystichum / Nephrolepis',
    sourcePart: 'Pelepah daun pakis',
    mordant: 'Mineral uap botani',
    hueContribution: 'Berfungsi sebagai pencetak motif utama yang sangat detail dan estetik bernuansa hijau kecokelatan atau abu-abu kehijauan.',
    shortNote: 'Motif detail hijau kecokelatan/abu kehijauan.',
  },
  bungaAsoka: {
    name: 'Bunga Asoka',
    scientificName: 'Ixora / Saraca asoca',
    sourcePart: 'Gugusan kuntum bunga kecil',
    mordant: 'Fiksasi tawas alami',
    hueContribution: 'Menghasilkan warna kuning, oranye lembut, atau merah bata dengan bentuk gugusan bunga kecil yang cantik.',
    shortNote: 'Gugusan kecil kuning, oranye, & merah bata.',
  },
  daunJati: {
    name: 'Daun Jati',
    scientificName: 'Tectona grandis',
    sourcePart: 'Daun jati muda',
    mordant: 'Tanin alami daun jati',
    hueContribution: 'Menghasilkan warna merah marun, merah kecokelatan, hingga ungu kemerahan.',
    shortNote: 'Merah marun, kecokelatan, & ungu kemerahan.',
  },
  daunMangga: {
    name: 'Daun Mangga',
    scientificName: 'Mangifera indica',
    sourcePart: 'Daun hijau berzat tanin',
    mordant: 'Zat tanin alami',
    hueContribution: 'Menghasilkan warna kuning kehijauan hingga cokelat keemasan berkat kandungan zat taninnya.',
    shortNote: 'Kuning kehijauan–cokelat keemasan (tanin).',
  },
  daunKembangSepatu: {
    name: 'Daun Kembang Sepatu',
    scientificName: 'Hibiscus rosa-sinensis',
    sourcePart: 'Daun bergerigi segar',
    mordant: 'Kukus kontak serat sutra',
    hueContribution: 'Menghasilkan warna hijau lumut hingga cokelat kehijauan serta mencetak bentuk tepi daun yang bergerigi.',
    shortNote: 'Hijau lumut–cokelat dengan tepi bergerigi.',
  },
  daunMania: {
    name: 'Daun Mania',
    scientificName: 'Folium mania',
    sourcePart: 'Daun bertepi gelombang',
    mordant: 'Reaksi mineral & tanin',
    hueContribution: 'Menghasilkan warna ungu gelap, merah kecokelatan, atau kehitaman dengan tepi daun yang bergelombang.',
    shortNote: 'Ungu gelap, cokelat, hitam bertepi gelombang.',
  },
} satisfies Record<string, BotanicalComponent>;

const floraveItem: ScarfItem = {
  id: 'florave',
  name: 'Floravé',
  subtitle: 'Flora + Nuansa Prancis',
  tagline: 'Keindahan alam yang tumbuh menjadi karya seni pada sutra habotai.',
  season: 'Edition I',
  price: 285,
  currency: 'USD',
  dimensions: '110cm × 110cm Square',
  material: '100% Organic Silk Habotai',
  weave: 'Hand-rolled hem, 12 momme silk',
  weight: '48g',
  palette: {
    primary: '#8F6A9A',
    secondary: '#E8E3D5',
    accent: '#758D47',
    sheen: '#FAF7EE',
    background: '#DDD7C5',
  },
  botanicals: [
    BOTANICAL_CATALOG.bungaTelang,
    BOTANICAL_CATALOG.bungaKertas,
    BOTANICAL_CATALOG.bungaTecomania,
    BOTANICAL_CATALOG.bungaTapakDara,
    BOTANICAL_CATALOG.bungaKamboja,
    BOTANICAL_CATALOG.daunPepaya,
    BOTANICAL_CATALOG.daunPakis,
    BOTANICAL_CATALOG.bungaAsoka,
  ],
  dyeProcess: 'Direct leaf bundle contact steaming for 180 minutes in artisanal cedar vats.',
  harvestNotes: 'Foraged from certified biodynamic coastal groves.',
  materialProps: UNIFIED_SILK_MATERIAL_PROPS,
  wavePhysics: UNIFIED_WAVE_PHYSICS,
  texturePath: '/textures/florave.webp',
  photoUrl: '/scarves/florave-1.jpeg',
  lookbookImages: [
    '/scarves/florave-1.jpeg',
    '/scarves/florave-2.jpeg',
    '/scarves/florave-3.jpeg',
  ],
  inStock: true,
  editionLimit: 100,
  currentEdition: 24,
  philosophy: 'Flora + nuansa nama Prancis. Filosofinya adalah keindahan alam yang tumbuh menjadi karya seni.',
  story:
    'Flora + nuansa nama Prancis. Filosofinya adalah keindahan alam yang tumbuh menjadi karya seni. Menampilkan motif daun keemasan dan sulur botani halus yang membekas abadi di atas sutra.',
};

const sylveaItem: ScarfItem = {
  id: 'sylvea',
  name: 'Sylvéa',
  subtitle: 'Terinspirasi Latin Silva (Hutan)',
  tagline: 'Melambangkan keindahan alam yang hidup melalui jejak daun alami.',
  season: 'Edition II',
  price: 295,
  currency: 'USD',
  dimensions: '110cm × 110cm Square',
  material: '100% Organic Silk Habotai',
  weave: 'Hand-rolled hem, 12 momme silk',
  weight: '48g',
  palette: {
    primary: '#6E8946',
    secondary: '#E7E3D6',
    accent: '#9A8458',
    sheen: '#FAF7EE',
    background: '#DAD4C2',
  },
  botanicals: [
    BOTANICAL_CATALOG.daunPepaya,
    BOTANICAL_CATALOG.daunPakis,
    BOTANICAL_CATALOG.daunJati,
    BOTANICAL_CATALOG.daunMangga,
    BOTANICAL_CATALOG.daunKembangSepatu,
  ],
  dyeProcess: 'Cold leaf compression followed by low-temperature mineral steam extraction.',
  harvestNotes: 'Shade-gathered in deep Pacific northwest temperate rainforest understory.',
  materialProps: UNIFIED_SILK_MATERIAL_PROPS,
  wavePhysics: UNIFIED_WAVE_PHYSICS,
  texturePath: '/textures/sylvea.webp',
  photoUrl: '/scarves/sylvea-1.jpeg',
  lookbookImages: [
    '/scarves/sylvea-1.jpeg',
    '/scarves/sylvea-2.jpeg',
    '/scarves/sylvea-3.jpeg',
  ],
  inStock: true,
  editionLimit: 75,
  currentEdition: 18,
  philosophy: 'Terinspirasi dari kata Latin silva (hutan). Melambangkan keindahan alam yang hidup.',
  story:
    'Terinspirasi dari kata Latin silva (hutan). Melambangkan keindahan alam yang hidup. Susunan rapi daun kayu putih dan pakis hutan merekam kesejukan kanopi alami.',
};

const florielleItem: ScarfItem = {
  id: 'florielle',
  name: 'Floriellé',
  subtitle: 'Kreasi Bernuansa Floral',
  tagline: 'Melambangkan kelembutan, keindahan, dan keanggunan kreasi botani.',
  season: 'Edition III',
  price: 320,
  currency: 'USD',
  dimensions: '110cm × 110cm Square',
  material: '100% Organic Silk Habotai',
  weave: 'Hand-rolled hem, 14 momme silk',
  weight: '52g',
  palette: {
    primary: '#D46E66',
    secondary: '#EAE6DA',
    accent: '#8373B8',
    sheen: '#FAF7EE',
    background: '#DDD8C9',
  },
  botanicals: [
    BOTANICAL_CATALOG.bungaTapakDara,
    BOTANICAL_CATALOG.bungaTecomania,
    BOTANICAL_CATALOG.bungaKamboja,
    BOTANICAL_CATALOG.bungaAsoka,
    BOTANICAL_CATALOG.bungaKertas,
    BOTANICAL_CATALOG.bungaTelang,
  ],
  dyeProcess: 'Layered resist leaf clamp immersion in gentle botanical contact baths.',
  harvestNotes: 'Delicate blossom petals picked during early morning dew.',
  materialProps: UNIFIED_SILK_MATERIAL_PROPS,
  wavePhysics: UNIFIED_WAVE_PHYSICS,
  texturePath: '/textures/florielle.webp',
  photoUrl: '/scarves/florielle-1.jpeg',
  lookbookImages: [
    '/scarves/florielle-1.jpeg',
    '/scarves/florielle-2.jpeg',
    '/scarves/florielle-3.jpeg',
  ],
  inStock: true,
  editionLimit: 50,
  currentEdition: 12,
  philosophy: 'Nama kreasi bernuansa floral yang melambangkan kelembutan, keindahan, dan keanggunan.',
  story:
    'Nama kreasi bernuansa floral yang melambangkan kelembutan, keindahan, dan keanggunan. Imprint kuntum bunga lembut dan bingkai sutra halus merefleksikan estetika feminin yang anggun.',
};

const natureaItem: ScarfItem = {
  id: 'naturea',
  name: 'Naturéa',
  subtitle: 'Nature + Sentuhan Elegan',
  tagline: 'Keindahan alami yang dituangkan secara elegan ke dalam setiap helai kain.',
  season: 'Edition IV',
  price: 310,
  currency: 'USD',
  dimensions: '110cm × 110cm Square',
  material: '100% Organic Silk Habotai',
  weave: 'Hand-rolled hem, 12 momme silk',
  weight: '48g',
  palette: {
    primary: '#7A3D4D',
    secondary: '#E8E4D8',
    accent: '#B8744B',
    sheen: '#FAF7EE',
    background: '#DCD7C8',
  },
  botanicals: [
    BOTANICAL_CATALOG.daunMania,
    BOTANICAL_CATALOG.bungaAsoka,
    BOTANICAL_CATALOG.daunJati,
  ],
  dyeProcess: 'High-tannin mineral bath with draped botanical contact steaming.',
  harvestNotes: 'Foraged fallen galls gathered beneath centenarian oak groves.',
  materialProps: UNIFIED_SILK_MATERIAL_PROPS,
  wavePhysics: UNIFIED_WAVE_PHYSICS,
  texturePath: '/textures/naturea.webp',
  photoUrl: '/scarves/naturea-1.jpeg',
  lookbookImages: [
    '/scarves/naturea-1.jpeg',
    '/scarves/naturea-2.jpeg',
    '/scarves/naturea-3.jpeg',
  ],
  inStock: true,
  editionLimit: 60,
  currentEdition: 31,
  philosophy: 'Nature + sentuhan elegan. Menggambarkan keindahan alami yang dituangkan ke dalam setiap helai kain.',
  story:
    'Nature + sentuhan elegan. Menggambarkan keindahan alami yang dituangkan ke dalam setiap helai kain. Gradasi tanah dan mineral hangat menghasilkan selendang megah bercorak organik.',
};

export const SCARVES: Record<string, ScarfItem> = {
  // Primary 4 SKUs from 4ModuleDesignandName.jpeg
  florave: floraveItem,
  sylvea: sylveaItem,
  florielle: florielleItem,
  naturea: natureaItem,

  // Backwards compatibility aliases
  solstice: floraveItem,
  'fern-whisper': sylveaItem,
  'indigo-flora': florielleItem,
  'iron-oak': natureaItem,
};

export const SCARF_LIST: ScarfItem[] = [
  floraveItem,
  sylveaItem,
  florielleItem,
  natureaItem,
];

export const DEFAULT_SCARF_ID: ScarfId = 'florave';
