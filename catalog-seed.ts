import manifest from '../../data/image-manifest.json';

export interface SeedProduct {
  id: number;
  slug: string;
  name: string;
  category: string;
  collection_slug: string;
  price_inr: number;
  compare_at_inr: number | null;
  description: string;
  material_note: string;
  image_url: string;
  stock: number;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_trending: boolean;
  is_exclusive: boolean;
}

const ADJECTIVES = [
  'Nizam', 'Maharani', 'Aurelia', 'Sovereign', 'Zaveri', 'Chandni', 'Noor', 'Kesar',
  'Rajwada', 'Gulbahar', 'Mehtab', 'Sitara', 'Padmavati', 'Ruhani', 'Virasat', 'Shahi',
  'Tara', 'Ananya', 'Devika', 'Inaya', 'Samira', 'Lavanya', 'Aarohi', 'Niharika',
  'Surya', 'Champa', 'Moti', 'Panna', 'Heera', 'Kundan', 'Meenakari', 'Jadau'
];

const CATEGORY_CONFIG: Record<string, {
  nouns: string[];
  minPrice: number;
  maxPrice: number;
  collection: string;
  material: string;
  descTemplate: (name: string) => string;
}> = {
  'Necklaces': {
    nouns: ['Collar Necklace', 'Rani Haar', 'Layered Necklace', 'Filigree Choker', 'Heritage Necklace', 'Cascade Necklace', 'Royal Strand'],
    minPrice: 3499, maxPrice: 14999,
    collection: 'royal-emerald-heritage',
    material: '22K Gold-Plated Brass Vermeil with Hand-Set Simulated Gemstones',
    descTemplate: (n) => `${n} is a sculpted collar silhouette finished in rich 22K gold-tone vermeil, balanced for regal drape and effortless evening comfort.`
  },
  'Pendant sets': {
    nouns: ['Pendant & Earring Set', 'Medallion Pendant Set', 'Teardrop Pendant Set', 'Artisan Locket Set', 'Halo Pendant Set', 'Crest Pendant Set'],
    minPrice: 2199, maxPrice: 6499,
    collection: 'everyday-vermeil',
    material: '18K Gold-Plated Alloy with Cut-Crystal & Enamel Accents',
    descTemplate: (n) => `${n} pairs a finely detailed pendant with matching stud drops, designed to elevate silk sarees, kurtas, and tailored eveningwear.`
  },
  'Earrings': {
    nouns: ['Drop Earrings', 'Chandbali Earrings', 'Filigree Studs', 'Articulated Drops', 'Chandelier Earrings', 'Kundan Studs', 'Crescent Drops'],
    minPrice: 1499, maxPrice: 5499,
    collection: 'royal-emerald-heritage',
    material: '22K Gold-Tone Finish with Hypoallergenic Posts & Simulated Stones',
    descTemplate: (n) => `${n} features feather-light metalwork with luminous facet highlights, crafted with cushioned backs for all-day celebration wear.`
  },
  'Jhumkas': {
    nouns: ['Temple Jhumkas', 'Meenakari Jhumkas', 'Pearl-Drop Jhumkas', 'Royal Bell Jhumkas', 'Kundan Jhumkas', 'Heritage Jhumkas'],
    minPrice: 1799, maxPrice: 4999,
    collection: 'bridal-maharani',
    material: 'Antique Gold-Plated Craftsmanship with Faux Pearl & Bead Drops',
    descTemplate: (n) => `${n} celebrates classic Indian bell-drop geometry with hand-strung pearl tassels and intricate granulation work.`
  },
  'Rings': {
    nouns: ['Solitaire-Look Ring', 'Cocktail Ring', 'Signet Band', 'Floral Halo Ring', 'Cushion-Cut Ring', 'Eternity Band', 'Royal Crest Ring'],
    minPrice: 1299, maxPrice: 4899,
    collection: 'starlight-solitaire',
    material: 'Rhodium & 18K Gold-Tone Plating with AAA Cubic Zirconia',
    descTemplate: (n) => `${n} showcases precision-faceted stone brilliance in a comfort-fit band, offering refined sparkle for both daily poise and gala nights.`
  },
  'Bracelets': {
    nouns: ['Tennis-Look Bracelet', 'Link Bracelet', 'Cuff Bracelet', 'Beaded Charm Bracelet', 'Chain Bracelet', 'Eternity Cuff'],
    minPrice: 1899, maxPrice: 6299,
    collection: 'everyday-vermeil',
    material: 'Anti-Tarnish 18K Gold-Tone Vermeil with Box Clasp',
    descTemplate: (n) => `${n} wraps the wrist in fluid articulated links with a secure hidden clasp, ideal for solo wear or stacked styling.`
  },
  'Bangles': {
    nouns: ['Kada Bangle Pair', 'Filigree Bangles', 'Elephant-Head Kada', 'Kundan Bangle Set', 'Stone-Studded Bangles', 'Heritage Kadas'],
    minPrice: 2499, maxPrice: 8999,
    collection: 'bridal-maharani',
    material: '22K Gold-Plated Brass with Hinged Screw-Lock Mechanism',
    descTemplate: (n) => `${n} blends traditional carved motifs with a modern hinged clasp for effortless sizing and heirloom presence.`
  },
  'Bridal sets': {
    nouns: ['Bridal Choker Set', 'Maharani Kundan Set', 'Dulhan Haar & Tikka Set', 'Polki-Look Bridal Suite', 'Royal Wedding Set', 'Nizam Bridal Ensemble'],
    minPrice: 9999, maxPrice: 28999,
    collection: 'bridal-maharani',
    material: 'Handcrafted Kundan-Look Setting with Meenakari Reverse & Pearl Drops',
    descTemplate: (n) => `${n} is a complete bridal suite featuring an ornate choker, matching earrings, and maang tikka crafted for unforgettable wedding portraits.`
  },
  'Pearl jewellery': {
    nouns: ['Freshwater Pearl Strand', 'Baroque Pearl Drops', 'Pearl Choker Set', 'Nizam Pearl Bracelet', 'Lustre Pearl Studs', 'Multi-Row Pearl Haar'],
    minPrice: 2299, maxPrice: 7999,
    collection: 'nizam-pearl-atelier',
    material: 'Cultured Freshwater & Shell Pearls with Gold-Plated Clasps',
    descTemplate: (n) => `${n} highlights velvety nacre lustre hand-knotted on silk thread, bringing timeless Hyderabadi grace to every wardrobe.`
  },
  'Emerald jewellery': {
    nouns: ['Emerald-Tone Collar', 'Panna Halo Ring', 'Emerald Drop Earrings', 'Royal Emerald Choker', 'Emerald Cushion Pendant', 'Emerald Cocktail Set'],
    minPrice: 2999, maxPrice: 12499,
    collection: 'royal-emerald-heritage',
    material: 'Deep Emerald-Cut Simulated Zambian Crystal in 22K Gold-Tone Setting',
    descTemplate: (n) => `${n} pairs rich forest-green emerald-cut stones with warm champagne-gold prongs—inspired by Aurelia Luxury's signature palette.`
  },
  'Diamond-look jewellery': {
    nouns: ['Pavé Solitaire Ring', 'Crystal Riviera Necklace', 'Bridal Cubic Zirconia Drops', 'Starlight Tennis Set', 'Marquise Halo Bracelet', 'Radiant Statement Choker'],
    minPrice: 2799, maxPrice: 11999,
    collection: 'starlight-solitaire',
    material: 'Platinum-Tone Rhodium Finish with Hand-Cut AAA+ Cubic Zirconia',
    descTemplate: (n) => `${n} delivers mirror-like fire and crisp geometric brilliance through hand-set AAA+ cubic zirconia in tarnish-resistant rhodium plating.`
  },
  'Daily wear jewellery': {
    nouns: ['Minimalist Band', 'Petite Chain Necklace', 'Everyday Gold-Tone Hoops', 'Sleek Bar Pendant', 'Dainty Stack Ring', 'Whisper Link Bracelet'],
    minPrice: 999, maxPrice: 2799,
    collection: 'everyday-vermeil',
    material: 'Water-Resistant PVD Gold-Plated Stainless Steel & Vermeil',
    descTemplate: (n) => `${n} is engineered for effortless 9-to-9 wear—lightweight, skin-friendly, and finished with durable PVD gold plating.`
  },
  'Party wear jewellery': {
    nouns: ['Cocktail Statement Collar', 'Gemstone Cascade Drops', 'Soirée Choker', 'Velvet-Night Cuff', 'Glamour Pendant Suite'],
    minPrice: 2899, maxPrice: 9499,
    collection: 'starlight-solitaire',
    material: '18K Champagne Gold-Tone Finish with Faceted Austrian-Cut Crystals',
    descTemplate: (n) => `${n} catches candlelight from every angle, designed as the focal centerpiece for cocktail receptions and festive galas.`
  }
};

export const COLLECTIONS_SEED = [
  {
    slug: 'royal-emerald-heritage',
    name: 'Royal Emerald Heritage',
    subtitle: 'Signature Deep Green & 22K Gold-Tone Creations',
    description: 'Inspired by royal treasuries, pairing rich emerald-cut stones with warm gold filigree.',
    image_url: '/images/products/prod-04.jpg',
    sort_order: 1,
  },
  {
    slug: 'bridal-maharani',
    name: 'Bridal Maharani',
    subtitle: 'Regal Kundan, Polki-Look & Wedding Suites',
    description: 'Heirloom-inspired bridal chokers, rani haars, and jhumkas crafted for grand celebrations.',
    image_url: '/images/products/prod-62.jpg',
    sort_order: 2,
  },
  {
    slug: 'nizam-pearl-atelier',
    name: 'Nizam Pearl Atelier',
    subtitle: 'Lustrous Pearl Strands & Chandbalis',
    description: 'Timeless pearl silhouettes echoing the courtly elegance of Hyderabad.',
    image_url: '/images/products/prod-03.jpg',
    sort_order: 3,
  },
  {
    slug: 'starlight-solitaire',
    name: 'Starlight Solitaire',
    subtitle: 'Diamond-Look AAA+ Cubic Zirconia Brilliance',
    description: 'Precision-cut contemporary sparkle for receptions, cocktail evenings, and gifting.',
    image_url: '/images/products/prod-26.jpg',
    sort_order: 4,
  },
  {
    slug: 'everyday-vermeil',
    name: 'Everyday Vermeil',
    subtitle: 'Minimalist Daily-Wear Gold-Tone Essentials',
    description: 'Lightweight, tarnish-resistant modern pieces designed to layer effortlessly.',
    image_url: '/images/products/prod-40.jpg',
    sort_order: 5,
  },
];

export const PRODUCTS_SEED: SeedProduct[] = (manifest as Array<{
  index: number;
  file: string;
  category: string;
  source_title: string;
}>).map((item, i) => {
  const cat = CATEGORY_CONFIG[item.category] ? item.category : 'Necklaces';
  const cfg = CATEGORY_CONFIG[cat];
  const adj = ADJECTIVES[(i * 7 + 3) % ADJECTIVES.length];
  const noun = cfg.nouns[i % cfg.nouns.length];
  const suffixNum = Math.floor(i / cfg.nouns.length) > 0 ? ` Edition ${romanNumeral((i % 4) + 1)}` : '';
  const name = `${adj} ${noun}${suffixNum}`;
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${item.index}`;
  const step = ((i * 53) % 100) / 100;
  const rawPrice = cfg.minPrice + Math.round((cfg.maxPrice - cfg.minPrice) * step);
  const price_inr = Math.round(rawPrice / 50) * 50 - 1; // e.g., 3499, 4949
  const compare_at_inr = i % 3 === 0 ? Math.round((price_inr * 1.2) / 50) * 50 - 1 : null;

  return {
    id: item.index,
    slug,
    name,
    category: cat,
    collection_slug: cfg.collection,
    price_inr,
    compare_at_inr,
    description: cfg.descTemplate(name),
    material_note: cfg.material,
    image_url: item.file,
    stock: 6 + ((i * 3) % 15),
    is_best_seller: i % 5 === 0 || i < 8,
    is_new_arrival: i % 4 === 1 || i >= 68,
    is_trending: i % 6 === 2,
    is_exclusive: i % 7 === 0 || cat === 'Bridal sets' || cat === 'Emerald jewellery',
  };
});

function romanNumeral(n: number): string {
  return ['I', 'II', 'III', 'IV', 'V'][n - 1] || 'I';
}
