import photo1 from '../assets/photos/photo-1.jpeg';
import photo2 from '../assets/photos/photo-2.jpeg';
import photo3 from '../assets/photos/photo-3.jpeg';
import photo4 from '../assets/photos/photo-4.jpeg';
import photo5 from '../assets/photos/photo-5.jpeg';
import photo6 from '../assets/photos/photo-6.jpeg';
import photo7 from '../assets/photos/photo-7.jpeg';
import photo8 from '../assets/photos/photo-8.jpeg';
import photo9 from '../assets/photos/photo-9.jpeg';
import photo10 from '../assets/photos/photo-10.jpeg';
import photo11 from '../assets/photos/photo-11.jpeg';
import photo12 from '../assets/photos/photo-12.jpeg';

export const GALLERY_PHOTOS = [
  { id: 1, src: photo1, alt: 'Zain Pure Coconut Oil & Natural Products' },
  { id: 2, src: photo2, alt: 'Zain Traditional Kitchen Essentials' },
  { id: 3, src: photo3, alt: 'Zain Freshly Packed Spices & Flours' },
  { id: 4, src: photo4, alt: 'Zain Cold-Pressed Oil Collection' },
  { id: 5, src: photo5, alt: 'Zain Authentic Kerala Flavors' },
  { id: 6, src: photo6, alt: 'Zain Hygienic Production & Packaging' },
  { id: 7, src: photo7, alt: 'Zain Farm-Fresh Ingredients' },
  { id: 8, src: photo8, alt: 'Zain Everyday Cooking Essentials' },
  { id: 9, src: photo9, alt: 'Zain Quality Tested Batches' },
  { id: 10, src: photo10, alt: 'Zain Natural Aroma & Purity' },
  { id: 11, src: photo11, alt: 'Zain Family Pack Range' },
  { id: 12, src: photo12, alt: 'Zain Trusted Household Brand' },
];

export const CATEGORIES = [
  'All',
  'Pure Oils',
  'Flours & Powders',
  'Spices & Masalas',
  'Traditional Specials',
];

export const PRODUCTS = [
  {
    id: 'zain-coconut-oil',
    name: 'Zain Pure Coconut Oil',
    category: 'Pure Oils',
    badge: 'Bestseller',
    sizes: ['500 ml', '1 L', '2 L', '5 L'],
    image: photo1,
    shortDesc: '100% pure, cold-pressed coconut oil extracted from sun-dried Kerala coconuts.',
    description:
      'Crafted from handpicked, sun-dried coconuts, Zain Pure Coconut Oil preserves natural aroma, rich nutrients, and authentic taste for everyday cooking and wellness.',
  },
  {
    id: 'zain-gingelly-oil',
    name: 'Zain Pure Gingelly Oil',
    category: 'Pure Oils',
    badge: 'Cold Pressed',
    sizes: ['500 ml', '1 L'],
    image: photo4,
    shortDesc: 'Traditional wood-pressed sesame oil rich in natural antioxidants.',
    description:
      'Extracted using traditional cold-pressing methods to retain the nutty aroma and wholesome goodness of premium sesame seeds.',
  },
  {
    id: 'zain-puttu-podi',
    name: 'Zain Roasted Puttu Podi',
    category: 'Flours & Powders',
    badge: 'Popular',
    sizes: ['500 g', '1 kg'],
    image: photo2,
    shortDesc: 'Perfectly roasted rice flour for soft, fluffy, and aromatic puttu.',
    description:
      'Made from high-grade raw rice, cleaned and roasted at controlled temperatures for consistent texture and effortless steaming.',
  },
  {
    id: 'zain-pathiri-podi',
    name: 'Zain Fine Pathiri Podi',
    category: 'Flours & Powders',
    badge: 'Traditional',
    sizes: ['500 g', '1 kg'],
    image: photo5,
    shortDesc: 'Ultra-fine rice flour crafted for soft, delicate Malabar pathiris.',
    description:
      'Finely milled and hygienically packed to give you smooth dough and paper-thin, soft pathiris every single time.',
  },
  {
    id: 'zain-atta',
    name: 'Zain Whole Wheat Atta',
    category: 'Flours & Powders',
    badge: '100% Whole Grain',
    sizes: ['1 kg', '5 kg'],
    image: photo7,
    shortDesc: 'Stone-ground whole wheat flour for soft, nutritious chapatis.',
    description:
      'Milled from carefully selected golden wheat grains, retaining natural fiber and nutrients for soft rotis that stay fresh longer.',
  },
  {
    id: 'zain-ragi-puttu',
    name: 'Zain Ragi Puttu Podi',
    category: 'Flours & Powders',
    badge: 'Healthy Choice',
    sizes: ['500 g'],
    image: photo8,
    shortDesc: 'Nutrient-rich finger millet flour for a wholesome breakfast.',
    description:
      'Packed with natural calcium and dietary fiber, Zain Ragi Puttu Podi brings traditional nutrition to your modern breakfast table.',
  },
  {
    id: 'zain-chilly-powder',
    name: 'Zain Pure Chilly Powder',
    category: 'Spices & Masalas',
    badge: 'Farm Sourced',
    sizes: ['100 g', '250 g', '500 g'],
    image: photo3,
    shortDesc: 'Vibrant, sun-dried red chillies ground to perfection with zero added color.',
    description:
      'Sourced from the finest chilli farms, stem-cleaned and slow-ground to lock in natural heat, rich color, and authentic aroma.',
  },
  {
    id: 'zain-turmeric-powder',
    name: 'Zain Pure Turmeric Powder',
    category: 'Spices & Masalas',
    badge: 'High Curcumin',
    sizes: ['100 g', '250 g', '500 g'],
    image: photo9,
    shortDesc: 'Golden, aromatic turmeric powder with natural curcumin goodness.',
    description:
      'Carefully selected turmeric fingers, sun-dried and finely milled without any artificial preservatives or fillers.',
  },
  {
    id: 'zain-coriander-powder',
    name: 'Zain Coriander Powder',
    category: 'Spices & Masalas',
    badge: 'Freshly Ground',
    sizes: ['100 g', '250 g', '500 g'],
    image: photo10,
    shortDesc: 'Aromatic roasted coriander seeds ground for rich curries and gravies.',
    description:
      'Adds a warm, citrusy depth to every dish. Roasted and ground in small batches to preserve essential oils.',
  },
  {
    id: 'zain-kadala-mavu',
    name: 'Zain Kadala Mavu (Besan)',
    category: 'Traditional Specials',
    badge: 'Pure Gram',
    sizes: ['500 g', '1 kg'],
    image: photo6,
    shortDesc: '100% pure chana dal flour for crispy snacks and traditional sweets.',
    description:
      'Finely milled from premium Bengal gram, ideal for bhajjis, pakoras, laddoos, and authentic festive delicacies.',
  },
  {
    id: 'zain-avilose-podi',
    name: 'Zain Avilose Podi',
    category: 'Traditional Specials',
    badge: 'Heritage Taste',
    sizes: ['250 g', '500 g'],
    image: photo11,
    shortDesc: 'Traditional roasted rice & coconut blend for classic tea-time snacks.',
    description:
      'Prepared using a time-honored recipe with roasted rice flour, grated coconut, and a hint of cardamom.',
  },
  {
    id: 'zain-avil',
    name: 'Zain Roasted Avil (Poha)',
    category: 'Traditional Specials',
    badge: 'Light & Crispy',
    sizes: ['500 g'],
    image: photo12,
    shortDesc: 'Crisp, clean flattened rice flakes for quick breakfasts and snacks.',
    description:
      'Carefully processed and hygienically packed rice flakes that are light on the stomach and quick to prepare.',
  },
];
