import { createContext, useContext, type ReactElement, type ReactNode } from 'react';

const DEFAULT_SITE_URL = 'https://www.hattafarm.com';

const JsonLdSiteUrlContext = createContext<string | undefined>(undefined);

interface JsonLdSiteUrlProviderProps {
  siteUrl?: string;
  children: ReactNode;
}

export function JsonLdSiteUrlProvider({ siteUrl, children }: JsonLdSiteUrlProviderProps): ReactElement {
  const normalizedUrl = (siteUrl ?? DEFAULT_SITE_URL).replace(/\/+$/, '');
  return (
    <JsonLdSiteUrlContext.Provider value={normalizedUrl}>
      {children}
    </JsonLdSiteUrlContext.Provider>
  );
}

export function useJsonLdSiteUrl(): string {
  const fromContext = useContext(JsonLdSiteUrlContext);
  if (fromContext) {
    return fromContext;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  const fromEnv = import.meta.env.VITE_PUBLIC_URL;
  if (fromEnv) {
    return fromEnv.replace(/\/+$/, '');
  }
  return DEFAULT_SITE_URL;
}
