/**
 * ============================================================================
 *  SHOP CONFIG: the ONLY file you need to edit to launch for a real client.
 * ============================================================================
 *
 *  Every business detail on the site (name, phone, address, hours, prices,
 *  barbers, reviews, photos, booking slots, SEO tags) is read from here.
 *  The <title>, meta description and Google "BarberShop" structured data in
 *  index.html are generated from this file at build time too.
 *
 *  5-minute swap checklist:
 *    1. brand / contact / address / hours / rating
 *    2. services (prices are whole rupees, durations are minutes)
 *    3. barbers (photo URL + name + experience)
 *    4. reviews: paste the client's REAL Google reviews before going live
 *    5. images: hero, lookbook, barbers (any https URL or files placed in
 *       /public/images, e.g. 'images/hero.jpg')
 *
 *  Text wrapped in *asterisks* is rendered in italic champagne gold.
 * ============================================================================
 */

// ─── Types ──────────────────────────────────────────────────────────────────

/** 0 = Sunday, 1 = Monday … 6 = Saturday */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type ServiceCategoryId = 'haircuts' | 'beard' | 'combos' | 'grooming';
export type PerkIcon = 'zero-wait' | 'single-use-blade' | 'coffee';

export interface ImageAsset {
  src: string;
  alt: string;
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  label: string;
}

export interface Service {
  id: string;
  category: ServiceCategoryId;
  name: string;
  /** One short line shown under the name. */
  description: string;
  /** Whole rupees. */
  price: number;
  /** Minutes. */
  duration: number;
  /** Small gold badge, e.g. 'MOST BOOKED'. */
  badge?: string;
  /** For combos: what is included, shown as "Fade + Beard + Wash". */
  includes?: string[];
  /** Shows this service as the large 3D signature card. Use on ONE service. */
  featured?: boolean;
}

export interface Barber {
  id: string;
  name: string;
  firstName: string;
  role: string;
  /** Short badge on the portrait card. */
  specialty: string;
  experienceYears: number;
  signatures: string[];
  chair: string;
  image: string;
  /** CSS object-position for the portrait crop, e.g. '50% 30%'. */
  imagePosition?: string;
}

export interface Review {
  id: string;
  name: string;
  service: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;
  text: string;
}

export interface LookbookItem extends ImageAsset {
  id: string;
  tag: string;
  caption: string;
}

export interface Stat {
  id: string;
  label: string;
  /** Animated count-up number. Leave out to show the shield icon instead. */
  value?: number;
  suffix?: string;
}

export interface Perk {
  id: string;
  icon: PerkIcon;
  title: string;
  text: string;
}

export interface ShopConfig {
  brand: {
    name: string;
    descriptor: string;
    tagline: string;
    /** Scrolling ribbon under the stats strip. */
    marquee: string[];
  };
  hero: {
    /** One string per line. Wrap words in *asterisks* for italic gold. */
    headline: string[];
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    image: ImageAsset;
  };
  contact: {
    phoneDisplay: string;
    /** International format used for tel: links. */
    phoneDial: string;
    /** Digits only, with country code, for wa.me links. */
    whatsapp: string;
    whatsappGreeting: string;
    /** Customer mobile prefix shown in the booking form. */
    customerCountryCode: string;
    /** Optional. Leave empty to hide the Instagram icon. */
    instagramUrl: string;
  };
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
    countryCode: string;
    /** Paste the client's Google Maps share link here. */
    mapsUrl: string;
    /** Labels drawn on the stylised map. */
    mapLabels: { mainRoad: string; junction: string; building: string };
  };
  hours: {
    /** IANA time zone used for "Open now" and the slot engine. */
    timezone: string;
    /** 24h "HH:MM". */
    opens: string;
    closes: string;
    closedDays: WeekdayIndex[];
    summary: string;
  };
  rating: {
    score: number;
    count: number;
    platform: string;
    url: string;
  };
  currency: {
    symbol: string;
    locale: string;
  };
  booking: {
    /** 24h "HH:MM" start times shown in the slot picker. */
    slots: { morning: string[]; afternoon: string[]; evening: string[] };
    /** Demo realism: slots pre-marked as taken / fast filling each day. */
    bookedSlotsPerDay: number;
    fastFillingSlotsPerDay: number;
    /** How many open days the date picker offers. */
    bookableDays: number;
    /** Slots starting sooner than this (minutes) are hidden. */
    minLeadMinutes: number;
    bookingIdPrefix: string;
    upiId: string;
    /** Optional real UPI QR image. Empty = decorative preview pattern. */
    upiQrImage: string;
    policyNote: string;
  };
  stats: Stat[];
  categories: ServiceCategory[];
  services: Service[];
  featuredImage: ImageAsset;
  barbers: Barber[];
  lookbook: LookbookItem[];
  perks: Perk[];
  reviews: Review[];
  seo: {
    title: string;
    description: string;
    themeColor: string;
  };
}

// ─── Data ───────────────────────────────────────────────────────────────────

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Heritage Arcade, Court More, G.T. Road, Asansol, West Bengal 713304');

export const shopConfig: ShopConfig = {
  brand: {
    name: 'Crown & Razor',
    descriptor: "Men's Grooming Studio",
    tagline: 'Precision Fades. Sharp Rituals.',
    marquee: ['Skin Fades', 'Hot Towel Shaves', 'Beard Architecture', 'Scalp Rituals', 'Scissor Craft'],
  },

  hero: {
    headline: ['Precision Fades.', 'Sharp *Rituals.*'],
    subheadline:
      "Asansol's appointment-only grooming lounge. Master barbers, single-use blades and zero waiting, right on G.T. Road.",
    primaryCta: 'Book Your Chair',
    secondaryCta: 'Explore Menu',
    image: {
      src: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80',
      alt: 'Warm-lit barbershop interior with a leather barber chair and brick walls',
    },
  },

  contact: {
    phoneDisplay: '+91 98321 00412',
    phoneDial: '+919832100412',
    whatsapp: '919832100412',
    whatsappGreeting: "Hi Crown & Razor! I'd like to book a chair.",
    customerCountryCode: '+91',
    instagramUrl: '',
  },

  address: {
    line1: '2nd Floor, Heritage Arcade',
    line2: 'Near Court More, G.T. Road',
    city: 'Asansol',
    state: 'West Bengal',
    pincode: '713304',
    countryCode: 'IN',
    mapsUrl: MAPS_URL,
    mapLabels: { mainRoad: 'G.T. ROAD', junction: 'COURT MORE', building: '2F · HERITAGE ARCADE' },
  },

  hours: {
    timezone: 'Asia/Kolkata',
    opens: '10:00',
    closes: '21:30',
    closedDays: [2], // Tuesday
    summary: 'Open Daily • 10:00 AM – 9:30 PM (Closed Tuesdays)',
  },

  rating: {
    score: 4.9,
    count: 318,
    platform: 'Google',
    url: MAPS_URL,
  },

  currency: {
    symbol: '₹',
    locale: 'en-IN',
  },

  booking: {
    slots: {
      morning: ['10:00', '10:45', '11:30'],
      afternoon: ['12:30', '13:15', '14:00', '15:00', '15:45'],
      evening: ['16:30', '17:15', '18:00', '18:45', '19:30', '20:15', '21:00'],
    },
    bookedSlotsPerDay: 3,
    fastFillingSlotsPerDay: 1,
    bookableDays: 6,
    minLeadMinutes: 20,
    bookingIdPrefix: 'CR',
    upiId: 'crownrazor.studio@upi', // DEMO placeholder: replace with the client's UPI ID
    upiQrImage: '',
    policyNote: 'Free rescheduling up to 2 hours before your slot. No online payment needed.',
  },

  stats: [
    { id: 'craft', value: 9, suffix: '+', label: 'Yrs Craft' },
    { id: 'cuts', value: 3200, suffix: '+', label: 'Cuts' },
    { id: 'hygiene', label: 'Hospital-Grade Sterilised' },
  ],

  categories: [
    { id: 'haircuts', label: 'Haircuts' },
    { id: 'beard', label: 'Beard & Shave' },
    { id: 'combos', label: 'Combos' },
    { id: 'grooming', label: 'Grooming' },
  ],

  services: [
    // Haircuts
    {
      id: 'signature-skin-fade',
      category: 'haircuts',
      name: 'Signature Skin Fade',
      description: 'Seamless skin-to-length blend, finished with a razor line-up.',
      price: 350,
      duration: 35,
    },
    {
      id: 'executive-scissor-cut',
      category: 'haircuts',
      name: 'Executive Scissor Cut',
      description: 'A boardroom-ready shape, cut entirely by scissor.',
      price: 300,
      duration: 30,
    },
    {
      id: 'textured-crop-taper',
      category: 'haircuts',
      name: 'Textured Crop & Taper',
      description: 'Choppy matte texture up top with a clean tapered nape.',
      price: 400,
      duration: 40,
    },
    // Beard & Shave
    {
      id: 'hot-towel-royal-shave',
      category: 'beard',
      name: 'Hot Towel Royal Shave',
      description: 'Twin hot towels, pre-shave oil and a single-use blade.',
      price: 250,
      duration: 25,
    },
    {
      id: 'sculpted-beard-design',
      category: 'beard',
      name: 'Sculpted Beard Design',
      description: 'Cheek and neck lines mapped precisely to your jaw.',
      price: 200,
      duration: 20,
    },
    {
      id: 'charcoal-steam-detan',
      category: 'beard',
      name: 'Charcoal Steam Detan',
      description: 'Steam-opened pores, charcoal mask and a detan polish.',
      price: 450,
      duration: 35,
    },
    // Combos
    {
      id: 'the-crown-ritual',
      category: 'combos',
      name: 'The Crown Ritual',
      description: 'Our signature three-step ritual, booked more than anything else.',
      price: 550,
      duration: 55,
      badge: 'MOST BOOKED',
      includes: ['Fade', 'Beard', 'Wash'],
      featured: true,
    },
    {
      id: 'weekend-reset',
      category: 'combos',
      name: 'Weekend Reset',
      description: 'A complete reset before the week: cut, beard and a deep facial.',
      price: 899,
      duration: 75,
      includes: ['Cut', 'Beard', 'Charcoal Facial'],
    },
    // Grooming
    {
      id: 'anti-dandruff-scalp-therapy',
      category: 'grooming',
      name: 'Anti-Dandruff Scalp Therapy',
      description: 'Exfoliating scalp treatment with tea-tree serum and steam.',
      price: 400,
      duration: 30,
    },
    {
      id: 'express-head-massage',
      category: 'grooming',
      name: 'Express Head Massage',
      description: 'Fifteen minutes of pressure-point relief with warm oil.',
      price: 200,
      duration: 15,
    },
  ],

  featuredImage: {
    src: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80',
    alt: 'Barber shaping a beard with a straight razor',
  },

  barbers: [
    {
      id: 'arjun-sen',
      name: 'Arjun Sen',
      firstName: 'Arjun',
      role: 'Founder & Fade Specialist',
      specialty: 'Fade Specialist',
      experienceYears: 9,
      signatures: ['Skin Fades', 'Razor Line-ups', 'Textured Crops'],
      chair: '01',
      image: 'https://images.unsplash.com/photo-1545996124-0501ebae84d0?auto=format&fit=crop&q=80',
      imagePosition: '62% 35%',
    },
    {
      id: 'rohan-chatterjee',
      name: 'Rohan Chatterjee',
      firstName: 'Rohan',
      role: 'Beard Architect',
      specialty: 'Beard Architect',
      experienceYears: 6,
      signatures: ['Beard Design', 'Hot Towel Shaves', 'Detan Rituals'],
      chair: '02',
      image: 'https://images.unsplash.com/photo-1607346256330-dee7af15f7c5?auto=format&fit=crop&q=80',
      imagePosition: '58% 30%',
    },
    {
      id: 'kabir-alam',
      name: 'Kabir Alam',
      firstName: 'Kabir',
      role: 'Classic Cuts & Styling',
      specialty: 'Classic Cuts',
      experienceYears: 5,
      signatures: ['Scissor Cuts', 'Side Parts', 'Styling'],
      chair: '03',
      image: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&q=80',
      imagePosition: '50% 30%',
    },
  ],

  lookbook: [
    {
      id: 'mid-skin-fade',
      tag: 'Mid Skin Fade',
      caption: 'Blended from skin to length with zero visible lines.',
      src: 'https://images.unsplash.com/photo-1593702275687-f8b402bf1fb5?auto=format&fit=crop&q=80',
      alt: 'Barber blending a mid skin fade with clippers',
    },
    {
      id: 'hot-towel-ritual',
      tag: 'Hot Towel Ritual',
      caption: 'Straight-razor finish after twin hot towels.',
      src: 'https://images.unsplash.com/photo-1596728325488-58c87691e9af?auto=format&fit=crop&q=80',
      alt: 'Straight-razor shave during a hot towel ritual',
    },
    {
      id: 'textured-crop',
      tag: 'Textured Crop',
      caption: 'Choppy, matte texture over a tight taper.',
      src: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&q=80',
      alt: 'Barber cutting texture into a crop with a taper fade',
    },
    {
      id: 'beard-sculpt',
      tag: 'Beard Sculpt',
      caption: 'Scissor-shaped beard mapped to the jawline.',
      src: 'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&q=80',
      alt: 'Black and white photo of a beard being sculpted with scissors',
    },
    {
      id: 'razor-line-up',
      tag: 'Razor Line-Up',
      caption: 'Crisp hard part and line-up, finished by razor.',
      src: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80',
      alt: 'Barber detailing a razor line-up on a fade',
    },
    {
      id: 'scissor-over-comb',
      tag: 'Scissor Over Comb',
      caption: 'Old-school technique for a softer, natural finish.',
      src: 'https://images.unsplash.com/photo-1647140655214-e4a2d914971f?auto=format&fit=crop&q=80',
      alt: 'Barber using scissors over comb in a dark studio',
    },
    {
      id: 'slick-back',
      tag: 'Slick Back Finish',
      caption: 'High-shine hold, combed through by hand.',
      src: 'https://images.unsplash.com/photo-1590540179852-2110a54f813a?auto=format&fit=crop&q=80',
      alt: 'Comb running through a glossy slick back hairstyle',
    },
    {
      id: 'the-studio',
      tag: 'The Studio',
      caption: 'Vintage chairs, warm light and an espresso bar.',
      src: 'https://images.unsplash.com/photo-1621645582931-d1d3e6564943?auto=format&fit=crop&q=80',
      alt: 'Row of vintage barber chairs inside the studio',
    },
  ],

  perks: [
    {
      id: 'zero-wait',
      icon: 'zero-wait',
      title: 'Zero Wait-Time Slots',
      text: 'Your chair is ready at your time. We stagger every booking, so nobody waits on the sofa.',
    },
    {
      id: 'single-use',
      icon: 'single-use-blade',
      title: 'Single-Use Blades',
      text: 'A fresh blade opened in front of you, and every tool sterilised to hospital grade after each guest.',
    },
    {
      id: 'coffee',
      icon: 'coffee',
      title: 'Espresso or Cold Brew, on Us',
      text: 'A complimentary espresso or cold brew, pulled fresh while your barber preps the station.',
    },
  ],

  // DEMO PLACEHOLDERS: replace with the client's real Google reviews before launch.
  reviews: [
    {
      id: 'sourav',
      name: 'Sourav Mukherjee',
      service: 'Signature Skin Fade',
      rating: 5,
      date: '2 weeks ago',
      text: 'Hands down the cleanest skin fade I have had in Asansol. Arjun took his time on the blend and the line-up was razor sharp. Booked online, walked in at my slot, zero waiting.',
    },
    {
      id: 'anirban',
      name: 'Anirban Das',
      service: 'Hot Towel Royal Shave',
      rating: 5,
      date: '1 month ago',
      text: 'The hot towel shave is a proper ritual. They opened a fresh blade in front of me and everything was sterilised. Feels like a top Kolkata salon, right here near Court More.',
    },
    {
      id: 'rahul',
      name: 'Rahul Agarwal',
      service: 'The Crown Ritual',
      rating: 5,
      date: '3 weeks ago',
      text: "Did the Crown Ritual before my cousin's wedding. Rohan shaped my beard perfectly to my jawline, and the cold brew while I waited was a lovely touch. Worth every rupee.",
    },
    {
      id: 'debashish',
      name: 'Debashish Roy',
      service: 'Executive Scissor Cut',
      rating: 5,
      date: '2 months ago',
      text: 'I am particular about my haircut and Kabir actually listened. Neat classic scissor cut, spotless studio, polite team, and they genuinely keep to time. My regular place now.',
    },
  ],

  seo: {
    title: "Crown & Razor | Men's Grooming Studio in Asansol",
    description:
      "Luxury men's grooming studio near Court More, G.T. Road, Asansol. Skin fades, hot towel shaves, beard design and grooming rituals by master barbers. Book your chair online.",
    themeColor: '#0B0B0D',
  },
};
