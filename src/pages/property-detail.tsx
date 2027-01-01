import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import {
  MapPin, Users, BedDouble, Bath, Waves, Coffee, Flame,
  CheckCircle, Phone, ArrowLeft, ExternalLink, Star
} from 'lucide-react';
import type { Property } from '@/lib/property-types';
import { useLang } from '@/lib/lang-context';
import { getPropertyImage, buildWhatsAppUrl, CATEGORY_LABELS } from '@/lib/property-types';
import { property_detail as lbl } from 'virtual:content';

interface LocalUnitMeta {
  slug: string;
  nameEn: string;
  nameAr: string;
  category: keyof typeof CATEGORY_LABELS;
  heatedPool: boolean;
  maxGuests: number;
  descriptionEn: string;
  descriptionAr: string;
  locationEn: string;
  locationAr: string;
}

const LOCAL_UNITS: LocalUnitMeta[] = [
  {
    slug: 'crystal-villa',
    nameEn: 'Crystal Villa',
    nameAr: 'فيلا كريستال – حتا',
    category: 'holiday-homes',
    heatedPool: true,
    maxGuests: 100,
    descriptionEn: 'Flagship mountain villa in Hatta with full privacy and the only heated swimming pool in our portfolio.',
    descriptionAr: 'فيلا جبلية مميزة في حتا بخصوصية كاملة، وتنفرد بوجود نظام تدفئة للمسبح.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
  {
    slug: 'jory-farmhouse',
    nameEn: 'Jory Farmhouse',
    nameAr: 'مزرعة واستراحة جوري حتا',
    category: 'farm-stays',
    heatedPool: false,
    maxGuests: 100,
    descriptionEn: 'Spacious family farm retreat in Hatta ideal for gatherings, BBQ nights, and private celebrations.',
    descriptionAr: 'استراحة ومزرعة عائلية واسعة في حتا مناسبة للتجمعات والمناسبات وجلسات الشواء.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
  {
    slug: 'mamoura-farmhouse',
    nameEn: 'Mamoura Farmhouse',
    nameAr: 'مزرعة معمورة',
    category: 'farm-stays',
    heatedPool: false,
    maxGuests: 100,
    descriptionEn: 'Farmhouse escape with open courtyard living, modern kitchen, and mountain calm.',
    descriptionAr: 'مزرعة مريحة بمساحات مفتوحة ومطبخ حديث وأجواء جبلية هادئة.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
  {
    slug: 'noor-farmhouse',
    nameEn: 'Noor Farmhouse',
    nameAr: 'مزرعة فيلا نور حتا',
    category: 'farm-stays',
    heatedPool: false,
    maxGuests: 100,
    descriptionEn: 'Bright family villa-farm in Hatta featuring comfortable bedrooms, lounge areas, and private outdoor space.',
    descriptionAr: 'مزرعة وفيلا نور حتا بغرف مريحة وصالات واسعة ومساحة خارجية خاصة للعائلات.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
  {
    slug: 'reem-chalet',
    nameEn: 'Reem Chalet',
    nameAr: 'شاليه ريم',
    category: 'chalets',
    heatedPool: false,
    maxGuests: 100,
    descriptionEn: 'Modern chalet in Hatta designed for weekend getaways and private gatherings.',
    descriptionAr: 'شاليه عصري في حتا مناسب لعطلات نهاية الأسبوع والتجمعات الخاصة.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
  {
    slug: 'rose-chalet',
    nameEn: 'Rose Chalet',
    nameAr: 'شاليه روز حتا',
    category: 'chalets',
    heatedPool: false,
    maxGuests: 100,
    descriptionEn: 'Stylish Hatta chalet offering warm interiors, outdoor seating, and full privacy.',
    descriptionAr: 'شاليه روز حتا بتصميم أنيق وجلسات خارجية وخصوصية تامة.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
  {
    slug: 'jasmine-chalet',
    nameEn: 'Jasmine Chalet',
    nameAr: 'شاليه ياسمين حتا',
    category: 'chalets',
    heatedPool: false,
    maxGuests: 100,
    descriptionEn: 'Relaxing Hatta chalet with bright living spaces and flexible group hosting.',
    descriptionAr: 'شاليه ياسمين حتا بإضاءة مريحة ومساحات مرنة لاستضافة العائلات والمجموعات.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
  {
    slug: 'sama-chalet',
    nameEn: 'Sama Chalet',
    nameAr: 'شاليه سما',
    category: 'chalets',
    heatedPool: false,
    maxGuests: 100,
    descriptionEn: 'Contemporary Hatta chalet suited for families, small events, and peaceful stays.',
    descriptionAr: 'شاليه سما بتشطيب عصري مناسب للعائلات والفعاليات الصغيرة والإقامة الهادئة.',
    locationEn: 'Hatta, Dubai',
    locationAr: 'حتا، دبي',
  },
];

const FALLBACK_IMG = '/airo-assets/uploads/uploads-hero-img-20261105-wa0039-ce8c0649.jpg';
const FARES_PHONES = ['0501848844', '0562421238'] as const;
const NASSER_PHONES = ['0503366441'] as const;
const CONTACT_EMAIL = 'juri.hatta@gmail.com';

function toIntlPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('971')) return digits;
  if (digits.startsWith('0')) return '971' + digits.slice(1);
  return '971' + digits;
}

function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function AmenityBadge({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-sm bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] px-3 py-1.5 rounded-full border border-[hsl(var(--border))]">
      <CheckCircle className="w-3.5 h-3.5 text-[hsl(var(--accent))]" />
      {label}
    </span>
  );
}

export default function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLang();

  const localUnit = useMemo(() => {
    if (!slug) return undefined;
    const s = slug.toLowerCase();
    return (
      LOCAL_UNITS.find((u) => u.slug === s) ||
      LOCAL_UNITS.find((u) => s.includes(u.slug.split('-')[0]))
    );
  }, [slug]);

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(!localUnit);
  const [notFound, setNotFound] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(() => getPropertyImage(slug ?? ''));

  useEffect(() => {
    setImgSrc(getPropertyImage(slug ?? ''));
    if (!slug) return;
    let cancelled = false;
    setLoading(!localUnit);
    setNotFound(false);

    fetch('/api/properties/' + encodeURIComponent(slug))
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Property | null) => {
        if (cancelled) return;
        if (data && data.nameEn) {
          setProperty(data);
          setNotFound(false);
        } else if (!localUnit) {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!cancelled && !localUnit) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, localUnit]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[hsl(var(--primary))]/20 border-t-[hsl(var(--primary))] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[hsl(var(--muted-foreground))]">Loading property...</p>
        </div>
      </main>
    );
  }

  if (notFound || (!property && !localUnit)) {
    return (
      <main className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-3xl font-light text-[hsl(var(--primary))] mb-3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            {lbl.labels.notFoundTitle}
          </h1>
          <p className="text-[hsl(var(--muted-foreground))] mb-6">{lbl.labels.notFoundDesc}</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-[hsl(var(--primary))] text-white px-6 py-3 rounded-full text-sm font-medium">
            <ArrowLeft className="w-4 h-4" /> {lbl.labels.backHome}
          </Link>
        </div>
      </main>
    );
  }

  const isCrystalVilla = localUnit?.slug === 'crystal-villa' || property?.slug === 'crystal-villa';
  const catKey = property?.category ?? localUnit?.category ?? 'holiday-homes';
  const cat = CATEGORY_LABELS[catKey];

  const nameEn = property?.nameEn ?? localUnit!.nameEn;
  const nameAr = property?.nameAr ?? localUnit!.nameAr;
  const descriptionEn = property?.descriptionEn ?? localUnit!.descriptionEn;
  const descriptionAr = property?.descriptionAr ?? localUnit!.descriptionAr;
  const locationEn = property?.locationEn ?? localUnit!.locationEn;
  const locationAr = property?.locationAr ?? localUnit!.locationAr;
  const bedrooms = property?.bedrooms ?? 4;
  const bathrooms = property?.bathrooms ?? 4;
  const maxGuests = property?.maxGuests ?? localUnit!.maxGuests;
  const hasPool = property?.hasPool ?? true;
  const hasBreakfast = property?.hasBreakfast ?? false;
  const hasKitchen = property?.hasKitchen ?? true;
  const hasBbq = property?.hasBbq ?? true;
  const hasHousekeeping = property?.hasHousekeeping ?? true;
  const amenities = Array.isArray(property?.amenities) ? (property!.amenities as string[]) : [];

  const waPhone = property?.whatsappNumber ? toIntlPhone(property.whatsappNumber) : toIntlPhone(FARES_PHONES[0]);
  const waUrl = property?.whatsappNumber
    ? buildWhatsAppUrl(property.whatsappNumber, nameEn)
    : `https://wa.me/${waPhone}?text=${encodeURIComponent(`مرحباً، أرغب بالاستفسار عن ${nameAr}`)}`;

  const poolBadgeLabel = isCrystalVilla
    ? 'Heated Pool · مسبح مدفأ (حصري لفيلا كريستال)'
    : 'Standard Pool · مسبح بدون تدفئة';

  return (
    <>
      <Helmet>
        <title>{nameEn} — Hatta Farm</title>
        <meta
          name="description"
          content={descriptionEn ?? `${nameEn} in ${locationEn}. ${bedrooms} bedrooms, up to ${maxGuests} guests.`}
        />
        <meta property="og:title" content={`${nameEn} — Hatta Farm`} />
        <meta property="og:description" content={descriptionEn ?? ''} />
        <meta property="og:image" content={imgSrc} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <main>
        <section className="relative h-72 sm:h-[480px] overflow-hidden">
          <img
            src={imgSrc}
            alt={nameEn}
            className="w-full h-full object-cover"
            fetchPriority="high"
            loading="eager"
            width={1920}
            height={600}
            onError={() => {
              if (imgSrc !== FALLBACK_IMG) setImgSrc(FALLBACK_IMG);
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

          <div className="absolute top-4 left-4 z-10">
            <Link
              to={cat ? '/' + cat.slug : '/'}
              className="inline-flex items-center gap-2 bg-black/40 hover:bg-black/60 text-white text-sm px-4 py-2 rounded-full backdrop-blur-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {cat ? cat.en : 'Back'}
            </Link>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
            <div className="max-w-[1200px] mx-auto">
              {cat && (
                <span className="inline-block bg-[hsl(var(--accent))] text-white text-xs font-medium px-3 py-1 rounded-full mb-2">
                  {cat.en} · {cat.ar}
                </span>
              )}
              <h1 className="text-3xl sm:text-5xl font-light text-white mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                {lang === 'ar' ? nameAr : nameEn}
              </h1>
            </div>
          </div>
        </section>

        <nav aria-label="Breadcrumb" className="bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))] px-4 py-3">
          <div className="max-w-[1200px] mx-auto flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))] flex-wrap">
            <Link to="/" className="hover:text-[hsl(var(--primary))] transition-colors">Home</Link>
            <span>/</span>
            {cat && (
              <>
                <Link to={'/' + cat.slug} className="hover:text-[hsl(var(--primary))] transition-colors">{cat.en}</Link>
                <span>/</span>
              </>
            )}
            <span className="text-[hsl(var(--primary))] font-medium">{nameEn}</span>
          </div>
        </nav>

        <section className="bg-[hsl(var(--background))] py-10 px-4">
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' as const }}
                className="bg-[hsl(var(--card))] rounded-2xl border border-[hsl(var(--border))] p-6"
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="text-center">
                    <BedDouble className="w-6 h-6 text-[hsl(var(--accent))] mx-auto mb-1" />
                    <p className="text-2xl font-semibold text-[hsl(var(--primary))]">{bedrooms}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Bedrooms · غرف</p>
                  </div>
                  <div className="text-center">
                    <Bath className="w-6 h-6 text-[hsl(var(--accent))] mx-auto mb-1" />
                    <p className="text-2xl font-semibold text-[hsl(var(--primary))]">{bathrooms}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Bathrooms · حمامات</p>
                  </div>
                  <div className="text-center">
                    <Users className="w-6 h-6 text-[hsl(var(--accent))] mx-auto mb-1" />
                    <p className="text-2xl font-semibold text-[hsl(var(--primary))]">{maxGuests}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Max Guests · ضيوف</p>
                  </div>
                  <div className="text-center">
                    <Star className="w-6 h-6 text-[hsl(var(--accent))] mx-auto mb-1" />
                    <p className="text-2xl font-semibold text-[hsl(var(--primary))]">5★</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">Rating · تقييم</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' as const }}
                className="bg-[hsl(var(--card))] rounded-2xl border border-[hsl(var(--border))] p-6"
              >
                <h2 className="text-2xl font-semibold text-[hsl(var(--primary))] mb-4" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {lbl.labels.aboutEn}
                </h2>
                <div className="h-px bg-[hsl(var(--accent))]/30 mb-4" />
                <p className="text-[hsl(var(--muted-foreground))] leading-relaxed mb-3">
                  {lang === 'ar' ? (descriptionAr ?? descriptionEn) : (descriptionEn ?? descriptionAr)}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' as const }}
                className="bg-[hsl(var(--card))] rounded-2xl border border-[hsl(var(--border))] p-6"
              >
                <h2 className="text-2xl font-semibold text-[hsl(var(--primary))] mb-4" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {lbl.labels.amenitiesEn}
                </h2>
                <div className="h-px bg-[hsl(var(--accent))]/30 mb-4" />
                <div className="flex flex-wrap gap-2 mb-4">
                  {hasPool && <AmenityBadge label={poolBadgeLabel} />}
                  {hasBreakfast && <AmenityBadge label="Breakfast Included · فطور شامل" />}
                  {hasKitchen && <AmenityBadge label="Full Kitchen · مطبخ كامل" />}
                  {hasBbq && <AmenityBadge label="BBQ Area · منطقة شواء" />}
                  {hasHousekeeping && <AmenityBadge label="Daily Cleaning · تنظيف يومي" />}
                  <AmenityBadge label="Full Privacy · خصوصية كاملة" />
                  <AmenityBadge label="Events & Shisha Allowed · مسموح بالفعاليات والشيشة" />
                  <AmenityBadge label="Pet-Friendly · مرحّب بالحيوانات الأليفة" />
                  {amenities.map((a) => (
                    <AmenityBadge key={a} label={a} />
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' as const }}
                className="bg-[hsl(var(--card))] rounded-2xl border border-[hsl(var(--border))] p-6"
              >
                <h2 className="text-2xl font-semibold text-[hsl(var(--primary))] mb-4" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {lbl.labels.locationEn}
                </h2>
                <div className="h-px bg-[hsl(var(--accent))]/30 mb-4" />
                <div className="flex items-start gap-3 mb-4">
                  <MapPin className="w-5 h-5 text-[hsl(var(--accent))] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[hsl(var(--foreground))] font-medium">
                      {lang === 'ar' ? (locationAr ?? locationEn) : (locationEn ?? locationAr)}
                    </p>
                  </div>
                </div>
                {property?.mapsUrl && (
                  <a
                    href={property.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[hsl(var(--primary))]/30 hover:border-[hsl(var(--primary))] text-[hsl(var(--primary))] text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    {lbl.labels.openMaps}
                    <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                  </a>
                )}
              </motion.div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-4 space-y-4">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' as const }}
                  className="bg-[hsl(var(--card))] rounded-2xl border border-[hsl(var(--border))] p-6"
                >
                  {property?.pricePerNight && (
                    <div className="mb-4">
                      <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1">{lbl.labels.startingFrom}</p>
                      <p className="text-3xl font-semibold text-[hsl(var(--primary))]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                        {property.pricePerNight}
                      </p>
                    </div>
                  )}

                  <div className="h-px bg-[hsl(var(--accent))]/30 mb-4" />

                  <div className="space-y-2 mb-5 text-sm text-[hsl(var(--muted-foreground))]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><BedDouble className="w-4 h-4 text-[hsl(var(--accent))]" />Bedrooms</span>
                      <span className="font-medium text-[hsl(var(--foreground))]">{bedrooms}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-[hsl(var(--accent))]" />Max guests</span>
                      <span className="font-medium text-[hsl(var(--foreground))]">{maxGuests}</span>
                    </div>
                    {hasPool && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5"><Waves className="w-4 h-4 text-blue-500" />Pool</span>
                        <span className="font-medium text-green-600">{isCrystalVilla ? '✓ Heated' : '✓ Standard'}</span>
                      </div>
                    )}
                    {hasBreakfast && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5"><Coffee className="w-4 h-4 text-amber-500" />Breakfast</span>
                        <span className="font-medium text-green-600">✓ Included</span>
                      </div>
                    )}
                    {hasBbq && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5"><Flame className="w-4 h-4 text-orange-500" />BBQ</span>
                        <span className="font-medium text-green-600">✓ Available</span>
                      </div>
                    )}
                  </div>

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-[hsl(var(--whatsapp))] hover:bg-[hsl(var(--whatsapp-hover))] text-white font-semibold py-4 rounded-xl transition-colors text-base mb-3"
                  >
                    <WhatsAppIcon />
                    {lbl.labels.bookWhatsApp}
                  </a>
                  <p className="text-center text-xs text-[hsl(var(--muted-foreground))]" dir="rtl">{lbl.labels.bookWhatsAppAr}</p>

                  <div className="mt-4 pt-4 border-t border-[hsl(var(--border))] space-y-2 text-xs text-[hsl(var(--muted-foreground))]">
                    <a
                      href={'tel:+' + waPhone}
                      className="w-full flex items-center justify-center gap-2 border border-[hsl(var(--primary))]/30 hover:border-[hsl(var(--primary))] text-[hsl(var(--primary))] font-medium py-3 rounded-xl transition-colors text-sm"
                    >
                      <Phone className="w-4 h-4" />
                      {lbl.labels.callEnquire}
                    </a>
                    <div className="pt-1 text-center space-y-0.5">
                      <div>فارس: {FARES_PHONES.join(' / ')}</div>
                      <div>ناصر: {NASSER_PHONES.join(' / ')}</div>
                      <div>{CONTACT_EMAIL}</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' as const }}
                  className="bg-[hsl(var(--muted))] rounded-xl border border-[hsl(var(--border))] p-4 text-center"
                >
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    💳 Pay in 4 interest-free instalments with <strong>Tabby</strong>
                  </p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1" dir="rtl">ادفع على 4 أقساط بدون فوائد مع تابي</p>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <motion.a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={lbl.labels.bookWhatsApp}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[hsl(var(--whatsapp))] hover:bg-[hsl(var(--whatsapp-hover))] rounded-full flex items-center justify-center shadow-lg transition-all duration-300 group"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.4, ease: 'easeOut' as const }}
          whileHover={{ scale: 1.1 }}
        >
          <span className="absolute inset-0 rounded-full bg-[hsl(var(--whatsapp))] animate-ping opacity-30" />
          <WhatsAppIcon className="w-7 h-7 text-white relative z-10" />
        </motion.a>
      </main>
    </>
  );
}
