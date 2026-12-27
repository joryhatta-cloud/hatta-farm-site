// Shared property type matching DB schema
export interface Property {
  id: number;
  slug: string;
  category: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  locationEn: string | null;
  locationAr: string | null;
  mapsUrl: string | null;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  hasPool: boolean;
  hasBreakfast: boolean;
  hasKitchen: boolean;
  hasBbq: boolean;
  hasHousekeeping: boolean;
  pricePerNight: string | null;
  whatsappNumber: string;
  amenities: string[];
  images: string[];
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export const BOOKING_CONTACTS = {
  fares: { nameAr: "فارس", nameEn: "Fares", phone: "971501848844", local: "0501848844" },
  nasser: { nameAr: "ناصر", nameEn: "Nasser", phone: "971503366441", local: "0503366441" },
  supportHours: "08:00 AM – 02:00 AM",
  website: "https://www.hattafarm.com",
} as const;

const BLOCKED_WHATSAPP_NUMBERS = new Set([
  "0502421238",
  "971502421238",
  "00971502421238",
]);

export function sanitizeWhatsAppNumber(input?: string | null): string {
  const digits = (input ?? "").replace(/\D/g, "");
  if (!digits || BLOCKED_WHATSAPP_NUMBERS.has(digits)) {
    return BOOKING_CONTACTS.fares.phone;
  }
  if (digits.startsWith("00971")) return digits.slice(2);
  if (digits.startsWith("0")) return `971${digits.slice(1)}`;
  return digits;
}

export const CATEGORY_LABELS: Record<string, { en: string; ar: string; slug: string }> = {
  farm:           { en: 'Farmhouses',        ar: 'الاستراحات',        slug: 'farmhouses' },
  chalet:         { en: 'Chalets',           ar: 'الشاليهات',         slug: 'chalets' },
  villa:          { en: 'Villas',            ar: 'الفلل',             slug: 'villas' },
  'farm-stay':    { en: 'Farm Stays',        ar: 'إقامات المزارع',    slug: 'farm-stays' },
  'holiday-home': { en: 'Holiday Homes',     ar: 'بيوت العطل',        slug: 'holiday-homes' },
};

export const SLUG_TO_CATEGORY: Record<string, string> = {
  farmhouses: 'farm',
  farms: 'farm',
  chalets: 'chalet',
  villas: 'villa',
  'farm-stays': 'farm-stay',
  'holiday-homes': 'holiday-home',
};

// Map slug → stock image slot
export const PROPERTY_IMAGE_SLOTS: Record<string, string> = {
  'hatta-mango-retreat':     '/airo-assets/images/properties/hatta-farm-retreat',
  'jory-villa-farm':         '/airo-assets/images/properties/green-valley-farm-stay',
  'mamoura-farm':            '/airo-assets/images/properties/green-valley-farm-stay',
  'noor-farm':               '/airo-assets/images/properties/green-valley-farm-stay',
  'yasmin-private-chalet':   '/airo-assets/images/properties/al-hajar-chalets',
  'rose-chalet':             '/airo-assets/images/properties/al-hajar-chalets',
  'reem-chalet':             '/airo-assets/images/properties/al-hajar-chalets',
  'sama-chalet':             '/airo-assets/images/properties/al-hajar-chalets',
  'hatta-crystal-villa':     '/airo-assets/images/properties/hatta-highland-villa',
  'hatta-mountain-resort':   '/airo-assets/images/properties/hatta-farm-retreat',
  'al-hajar-chalets':        '/airo-assets/images/properties/al-hajar-chalets',
  'green-valley-farm-stay':  '/airo-assets/images/properties/green-valley-farm-stay',
  'hatta-highland-villa':    '/airo-assets/images/properties/hatta-highland-villa',
  'masfout-mountain-chalet': '/airo-assets/images/properties/masfout-mountain-chalet',
  'hatta-farm-retreat':      '/airo-assets/images/properties/hatta-farm-retreat',
};

export function getPropertyImage(slug: string): string {
  return PROPERTY_IMAGE_SLOTS[slug] ?? '/airo-assets/images/pages/home/hero-2';
}

export function buildWhatsAppUrl(number: string, propertyName: string): string {
  const safeNumber = sanitizeWhatsAppNumber(number);
  const msg = encodeURIComponent(
    `مرحباً، أود الاستفسار عن حجز: ${propertyName} (${BOOKING_CONTACTS.supportHours})\nHello, I'd like to enquire about booking: ${propertyName}`
  );
  return `https://wa.me/${safeNumber}?text=${msg}`;
}
