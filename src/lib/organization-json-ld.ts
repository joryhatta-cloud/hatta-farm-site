import sameAsConfig from '../config/same-as.json';

const DEFAULT_SITE_URL = 'https://www.hattafarm.com';
const BLOCKED_PHONES = new Set(['0502421238', '971502421238', '00971502421238']);

const OFFICIAL_CONTACT_POINTS = [
  {
    '@type': 'ContactPoint',
    contactType: 'reservations',
    name: 'Fares',
    telephone: '+971 50 184 8844',
    availableLanguage: ['ar', 'en', 'ru'],
    hoursAvailable: {
      '@type': 'OpeningHoursSpecification',
      opens: '08:00',
      closes: '02:00',
    },
  },
  {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    name: 'Nasser',
    telephone: '+971 50 336 6441',
    availableLanguage: ['ar', 'en', 'hi', 'ur', 'bn'],
    hoursAvailable: {
      '@type': 'OpeningHoursSpecification',
      opens: '08:00',
      closes: '02:00',
    },
  },
];

function normalizeSiteUrl(siteUrl?: string): string {
  const cleaned = (siteUrl ?? DEFAULT_SITE_URL).trim().replace(/\/+$/, '');
  return cleaned || DEFAULT_SITE_URL;
}

export function getSameAsUrls(): string[] {
  const urls: unknown[] = Array.isArray(sameAsConfig.urls) ? (sameAsConfig.urls as unknown[]) : [];
  return urls.filter((url): url is string => {
    if (typeof url !== 'string' || url.length === 0) return false;
    const digits = url.replace(/\D/g, '');
    return !BLOCKED_PHONES.has(digits);
  });
}

export function buildOrganizationNode(params: {
  siteUrl: string;
  name: string;
  logo?: string;
  businessType?: string;
}): Record<string, unknown> {
  const baseUrl = normalizeSiteUrl(params.siteUrl);
  const businessType =
    params.businessType && !/resort/i.test(params.businessType)
      ? params.businessType
      : 'Organization';

  const node: Record<string, unknown> = {
    '@type': businessType,
    '@id': `${baseUrl}/#organization`,
    name: params.name,
    url: `${baseUrl}/`,
    openingHours: '08:00 AM - 02:00 AM',
    contactPoint: OFFICIAL_CONTACT_POINTS,
  };

  if (params.logo) {
    node.logo = params.logo;
  }

  const sameAs = getSameAsUrls();
  if (sameAs.length > 0) {
    node.sameAs = sameAs;
  }

  return node;
}

export function buildHomepageSameAsJsonLdDocument(params: {
  siteUrl: string;
  organizationName: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    ...buildOrganizationNode({
      siteUrl: params.siteUrl,
      name: params.organizationName,
    }),
  };
}

export function buildHomepageJsonLd(params: {
  siteUrl: string;
  organizationName: string;
  logo?: string;
  businessType?: string;
  datePublished: string;
  dateModified: string;
}): Record<string, unknown> {
  const baseUrl = normalizeSiteUrl(params.siteUrl);
  const websiteId = `${baseUrl}/#website`;
  const webpageId = `${baseUrl}/#webpage`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: params.organizationName,
        url: `${baseUrl}/`,
      },
      buildOrganizationNode({
        siteUrl: baseUrl,
        name: params.organizationName,
        logo: params.logo,
        businessType: params.businessType,
      }),
      {
        '@type': 'WebPage',
        '@id': webpageId,
        url: `${baseUrl}/`,
        isPartOf: { '@id': websiteId },
        about: { '@id': `${baseUrl}/#organization` },
        datePublished: params.datePublished,
        dateModified: params.dateModified,
      },
    ],
  };
}
