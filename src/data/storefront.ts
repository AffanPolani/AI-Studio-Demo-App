export type TemplateRoute = 'catalog' | 'showcase' | 'editorial' | 'compare';

export type Model3DId = 'headphones' | 'watch' | 'flacon';

export type FinishId = 'obsidian' | 'silver' | 'brass' | 'forest';

export type LightingPresetId = 'warm' | 'gallery' | 'rim';

export type CameraPresetId = 'hero' | 'front' | 'top' | 'detail';

export interface ProductFinish {
  id: FinishId;
  name: string;
  swatchHex: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  metalness: number;
  roughness: number;
  cushionHex: string;
  liquidHex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: 'Lighting' | 'Ceramics' | 'Desk' | 'Audio' | 'Horology' | 'Fragrance';
  price: number;
  tag?: string;
  summary: string;
  story: string;
  image?: string;
  svgPlate?: 'watch' | 'flacon';
  has3D?: Model3DId;
  finishes: FinishId[];
  specs: ProductSpec[];
  inStock: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  sku: string;
  price: number;
  finishId: FinishId;
  finishName: string;
  swatchHex: string;
  quantity: number;
  image?: string;
  svgPlate?: 'watch' | 'flacon';
}

export const HERO_IMAGES = {
  catalogHero: '/src/assets/images/catalog_hero_homeware_1798228080330.jpg',
  editorialHero: '/src/assets/images/editorial_lookbook_hero_1798228079217.jpg',
};

export const FINISHES: Record<FinishId, ProductFinish> = {
  obsidian: {
    id: 'obsidian',
    name: 'Anodized Obsidian',
    swatchHex: '#25272C',
    primaryHex: '#24272D',
    secondaryHex: '#4E535D',
    accentHex: '#C8A366',
    metalness: 0.78,
    roughness: 0.34,
    cushionHex: '#1D1F23',
    liquidHex: '#8C6239',
  },
  silver: {
    id: 'silver',
    name: 'Brushed Aluminum',
    swatchHex: '#C9CDD3',
    primaryHex: '#D0D4DA',
    secondaryHex: '#7A808B',
    accentHex: '#2E343D',
    metalness: 0.92,
    roughness: 0.22,
    cushionHex: '#3A3E46',
    liquidHex: '#9BA8B4',
  },
  brass: {
    id: 'brass',
    name: 'Champagne Brass',
    swatchHex: '#C79F5B',
    primaryHex: '#C8A05B',
    secondaryHex: '#5B4E3B',
    accentHex: '#EDE4D3',
    metalness: 0.9,
    roughness: 0.26,
    cushionHex: '#2E261F',
    liquidHex: '#B87A2B',
  },
  forest: {
    id: 'forest',
    name: 'Slate Forest',
    swatchHex: '#2A4A43',
    primaryHex: '#27463F',
    secondaryHex: '#8B9A94',
    accentHex: '#D4B47C',
    metalness: 0.65,
    roughness: 0.38,
    cushionHex: '#1D2926',
    liquidHex: '#3B665A',
  },
};

export const PRODUCTS: ProductItem[] = [
  {
    id: 'halo-desk-lamp',
    sku: 'HM-104',
    name: 'Halo Arc Desk Lamp',
    category: 'Lighting',
    price: 285,
    tag: 'Best Seller',
    summary: 'Brushed aluminum stem with mouth-blown opal glass diffuser.',
    story:
      'Machined from a single solid cylinder of anodized aluminum and balanced by a hand-bent arc stem. The opal diffuser casts a warm 2700K pool across work surfaces with zero direct glare.',
    image: '/src/assets/images/product_lamp_brushed_1798228080639.jpg',
    finishes: ['silver', 'obsidian', 'brass'],
    specs: [
      { label: 'Height', value: '410 mm' },
      { label: 'Base Diameter', value: '96 mm' },
      { label: 'Color Temp', value: '2700K Warm' },
      { label: 'Cord', value: '2.0 m Braided' },
    ],
    inStock: true,
  },
  {
    id: 'aether-anc-headphones',
    sku: 'AU-001',
    name: 'Aether ANC Headphones',
    category: 'Audio',
    price: 490,
    tag: '3D Ready',
    summary: 'Reference planar-dynamic drivers framed in milled aluminum.',
    story:
      'Engineered around twin 44 mm custom transducers and a dual-arc spring steel headband. Memory-foam cushions wrapped in supple lambskin seal effortlessly for 38 hours of adaptive noise cancellation.',
    image: '/src/assets/images/product_headphones_studio_1798228081150.jpg',
    has3D: 'headphones',
    finishes: ['obsidian', 'silver', 'brass', 'forest'],
    specs: [
      { label: 'Drivers', value: '44 mm Custom' },
      { label: 'Battery Life', value: '38 hrs ANC' },
      { label: 'Weight', value: '286 g' },
      { label: 'Connectivity', value: 'BT 5.4 / USB-C' },
    ],
    inStock: true,
  },
  {
    id: 'monolith-stoneware-vessel',
    sku: 'CR-218',
    name: 'Monolith Ribbed Vessel',
    category: 'Ceramics',
    price: 140,
    summary: 'Wheel-thrown charcoal stoneware with tactile iron fleck.',
    story:
      'Thrown in small studio runs using high-iron stoneware clay and finished with a raw matte wash. Slight ridge variations along the vertical seams make each vessel singular.',
    image: '/src/assets/images/product_ceramic_vessel_1798228082405.jpg',
    finishes: ['obsidian', 'forest'],
    specs: [
      { label: 'Height', value: '265 mm' },
      { label: 'Opening', value: '78 mm' },
      { label: 'Weight', value: '1.4 kg' },
      { label: 'Origin', value: 'Kiln Fired 1260°C' },
    ],
    inStock: true,
  },
  {
    id: 'datum-valet-tray',
    sku: 'DK-082',
    name: 'Datum Milled Valet Tray',
    category: 'Desk',
    price: 95,
    summary: 'CNC-milled 316L stainless steel catchall with matching pen rest.',
    story:
      'Carved from a solid billet of marine-grade stainless steel with radiused interior pockets that ease retrieval of keys, rings, and everyday instruments.',
    image: '/src/assets/images/product_tray_steel_1798228082347.jpg',
    finishes: ['silver', 'obsidian', 'brass'],
    specs: [
      { label: 'Tray Size', value: '210 × 125 mm' },
      { label: 'Material', value: '316L Steel' },
      { label: 'Weight', value: '640 g' },
      { label: 'Underside', value: 'Natural Cork' },
    ],
    inStock: true,
  },
  {
    id: 'chrono-k04-watch',
    sku: 'HR-004',
    name: 'Chrono K-04 Automatic',
    category: 'Horology',
    price: 1280,
    tag: '3D Ready',
    summary: '39 mm mechanical chronograph under domed sapphire crystal.',
    story:
      'Driven by a column-wheel automatic caliber with a 62-hour power reserve. The radial brushed dial balances applied baton indices with twin recessed timing registers.',
    svgPlate: 'watch',
    has3D: 'watch',
    finishes: ['silver', 'brass', 'obsidian', 'forest'],
    specs: [
      { label: 'Case Width', value: '39.0 mm' },
      { label: 'Movement', value: 'Automatic Cal. K4' },
      { label: 'Crystal', value: 'Domed Sapphire' },
      { label: 'Water Resist', value: '100 m / 10 ATM' },
    ],
    inStock: true,
  },
  {
    id: 'nocturne-flacon',
    sku: 'FR-019',
    name: 'Nocturne Botanical Flacon',
    category: 'Fragrance',
    price: 195,
    tag: '3D Ready',
    summary: 'Smoked cedar, bergamot peel, and vetiver in fluted heavy glass.',
    story:
      'Bottled in a custom heavy-base apothecary flacon crowned with a magnetic turned-metal cap. Dry resinous cedar settles slowly into cold mineral iris and green vetiver.',
    svgPlate: 'flacon',
    has3D: 'flacon',
    finishes: ['brass', 'obsidian', 'silver', 'forest'],
    specs: [
      { label: 'Volume', value: '100 ml / 3.4 fl oz' },
      { label: 'Concentration', value: 'Extrait 28%' },
      { label: 'Top Notes', value: 'Bergamot / Cypress' },
      { label: 'Base Notes', value: 'Cedar / Vetiver' },
    ],
    inStock: true,
  },
];

export const SHOWCASE_PRODUCTS: Array<{
  modelId: Model3DId;
  productId: string;
  tagline: string;
  explodedHint: string;
  defaultFinish: FinishId;
}> = [
  {
    modelId: 'headphones',
    productId: 'aether-anc-headphones',
    tagline: 'Precision acoustic architecture built for 360° inspection.',
    explodedHint: 'Outer shell, driver ring, acoustic baffle, cushion & steel arc',
    defaultFinish: 'obsidian',
  },
  {
    modelId: 'watch',
    productId: 'chrono-k04-watch',
    tagline: 'Mechanical depth revealed through sapphire crystal and layered dial.',
    explodedHint: 'Sapphire dome, bezel, hands, guilloché dial, gear train & caseback',
    defaultFinish: 'silver',
  },
  {
    modelId: 'flacon',
    productId: 'nocturne-flacon',
    tagline: 'Sculpted fluted glass paired with weighted machined brass hardware.',
    explodedHint: 'Magnetic cap, atomizer nozzle, collar, glass vessel & essence core',
    defaultFinish: 'brass',
  },
];

export interface ComparisonRow {
  criterion: string;
  catalog: string;
  showcase: string;
  editorial: string;
}

export const TEMPLATE_COMPARISON: ComparisonRow[] = [
  {
    criterion: 'Ideal SKU Count',
    catalog: '25 – 500+ products',
    showcase: '1 – 5 flagship products',
    editorial: '6 – 18 seasonal pieces',
  },
  {
    criterion: 'Primary Goal',
    catalog: 'Fast discovery & filtering',
    showcase: 'Deep craft & material inspection',
    editorial: 'Brand narrative & desire',
  },
  {
    criterion: 'Product Media',
    catalog: 'Consistent 4:3 studio photos',
    showcase: 'Real-time 3D WebGL & exploded views',
    editorial: 'Editorial lookbook diptychs',
  },
  {
    criterion: 'Navigation Style',
    catalog: 'Category tabs, search & price sort',
    showcase: 'Single-stage switcher & bottom dock',
    editorial: 'Scroll-paced chapters & index list',
  },
  {
    criterion: 'Asset Effort',
    catalog: 'Low — standard catalog shoot',
    showcase: 'High — 3D geometry & PBR materials',
    editorial: 'Medium — campaign photography',
  },
  {
    criterion: 'Purchase Path',
    catalog: 'Quick-add from grid or drawer',
    showcase: 'Configure finish in 3D, add to bag',
    editorial: 'Story-to-piece drawer & capsule list',
  },
];

export interface RecommendationAnswers {
  skuCount: 'many' | 'few' | 'capsule';
  priority: 'speed' | 'visual3d' | 'story';
  tone: 'crisp' | 'dramatic' | 'warm';
}

export function recommendTemplate(answers: RecommendationAnswers): {
  route: TemplateRoute;
  title: string;
  reason: string;
} {
  const scores: Record<'catalog' | 'showcase' | 'editorial', number> = {
    catalog: 0,
    showcase: 0,
    editorial: 0,
  };

  if (answers.skuCount === 'many') scores.catalog += 3;
  if (answers.skuCount === 'few') scores.showcase += 3;
  if (answers.skuCount === 'capsule') scores.editorial += 3;

  if (answers.priority === 'speed') scores.catalog += 3;
  if (answers.priority === 'visual3d') scores.showcase += 3;
  if (answers.priority === 'story') scores.editorial += 3;

  if (answers.tone === 'crisp') scores.catalog += 1;
  if (answers.tone === 'dramatic') scores.showcase += 1;
  if (answers.tone === 'warm') scores.editorial += 1;

  if (scores.showcase >= scores.catalog && scores.showcase >= scores.editorial) {
    return {
      route: 'showcase',
      title: '3D Flagship Showcase',
      reason:
        'A focused lineup shines when shoppers can rotate every angle, swap finishes in real time, and inspect internal construction.',
    };
  }
  if (scores.editorial >= scores.catalog) {
    return {
      route: 'editorial',
      title: 'Editorial Boutique',
      reason:
        'A tight seasonal drop converts best through calm narrative pacing, lookbook context, and tactile typography.',
    };
  }
  return {
    route: 'catalog',
    title: 'Multi-SKU Catalog',
    reason:
      'Broader inventories need clean grid rhythm, instant filtering, search, and low-friction quick-add controls.',
  };
}
