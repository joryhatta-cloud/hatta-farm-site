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
import { HATTA_UNITS, HATTA_CONTACT, type HattaUnit } from '@/data/hatta-units';
import { SafeMediaImage } from '@/components/SafeMediaImage';

function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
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

function findLocalUnit(slug?: string): HattaUnit | undefined {
  if (!slug) return undefined;
  const s = slug.toLowerCase();
  return (
    HATTA_UNITS.find((u) => u.slug.toLowerCase() === s || u.id.toLowerCase() === s) ||
    HATTA_UNITS.find((u) => s.includes(u.slug.split('-')[0]))
  );
}

function toIntlPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('971')) return digits;
  if (digits.startsWith('0')) return '971' + digits.slice(1);
  return '971' + digits;
}

export default function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLang();

  const localUnit = useMemo(() => findLocalUnit(slug), [slug]);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(!localUnit);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(!localUnit);
    setNotFound(false);

    fetch('/api/properties/' + encodeURIComponent(slug))
      .then((r) => {
        if (!r.ok) return null;
        return r.json();
      })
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

  const isCrystalVilla = (localUnit?.id === 'crystal-villa') || (property?.slug === 'crystal-villa');
  const categoryKey = property?.category ?? (localUnit?.category === 'farms' ? 'farm-stays' : localUnit?.category === 'chalets' ? 'chalets' : 'holiday-homes');
  const cat = CATEGORY_LABELS[categoryKey as keyof typeof CATEGORY_LABELS];

  const nameEn = property?.nameEn ?? localUnit!.nameEn;
  const nameAr = property?.nameAr ?? localUnit!.nameAr;
  const descriptionEn = property?.descriptionEn ?? localUnit!.descriptionEn;
  const descriptionAr = property?.descriptionAr ?? localUnit!.descriptionAr;
  const locationEn = property?.locationEn ?? localUnit!.locationEn;
  const locationAr = property?.locationAr ?? localUnit!.locationAr;
  const bedrooms = property?.bedrooms ?? 4;
  const bathrooms = property?.bathrooms ?? 4;
  const maxGuests = property?.maxGuests ?? localUnit!.maxGuests;
  const hasPool = property?.hasPool ?? localUnit!.hasPrivatePool;
  const hasBreakfast = property?.hasBreakfast ?? false;
  const hasKitchen = property?.hasKitchen ?? true;
  const hasBbq = property?.hasBbq ?? true;
  const hasHousekeeping = property?.hasHousekeeping ?? true;
  const amenities = Array.isArray(property?.amenities) ? (property!.amenities as string[]) : (localUnit?.highlightsEn ?? []);

  const primaryPhone = HATTA_CONTACT.staff.fares.phones[0];
  const waPhone = property?.whatsappNumber ? toIntlPhone(property.whatsappNumber) : toIntlPhone(primaryPhone);
  const waUrl = property?.whatsappNumber
    ? buildWhatsAppUrl(property.whatsappNumber, nameEn)
    : `https://wa.me/${waPhone}?text=${encodeURIComponent(`مرحباً، أرغب بالاستفسار عن ${nameAr}`)}`;

  const resolvedHeroImg = localUnit?.image || getPropertyImage(property?.slug ?? '');
  const fallbackImg = localUnit?.fallbackImage || '/airo-assets/uploads/uploads-hero-img-20261105-wa0039-ce8c0649.jpg';

  const poolLabel = isCrystalVilla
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
        <meta property="og:image" content={resolvedHeroImg} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <main>
        <section className="relative h-72 sm:h-[480px] overflow-hidden">
          <SafeMediaImage
            src={resolvedHeroImg}
            fallbackSrc={fallbackImg}
            alt={nameEn}
            className="w-full h-full object-cover"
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
