import { useSyncExternalStore } from 'react'

import initialFormatOverrideBundle from 'virtual:format-overrides'

import { EMPTY_FORMAT_OVERRIDE_BUNDLE, type FormatOverrideBundle } from './format-overrides'

export const FORMAT_OVERRIDES_UPDATE_EVENT = 'format-overrides:update'
export const FORMAT_OVERRIDES_WILL_UPDATE_EVENT = 'airo-format-overrides:will-update'

const listeners = new Set<() => void>()
let currentBundle: FormatOverrideBundle = initialFormatOverrideBundle ?? EMPTY_FORMAT_OVERRIDE_BUNDLE

function isValidBundle(bundle: unknown): bundle is FormatOverrideBundle {
  if (!bundle || typeof bundle !== 'object') return false
  const candidate = bundle as Partial<FormatOverrideBundle>
  return candidate.version === 1 && !!candidate.scopes && typeof candidate.scopes === 'object'
}

export function getFormatOverrideBundle(): FormatOverrideBundle {
  return currentBundle
}

export function subscribeFormatOverrideBundle(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setFormatOverrideBundle(bundle: FormatOverrideBundle): void {
  if (!isValidBundle(bundle)) return
  currentBundle = bundle
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FORMAT_OVERRIDES_WILL_UPDATE_EVENT, { detail: bundle }))
  }
  listeners.forEach((listener) => listener())
}

export function useFormatOverrideBundle(): FormatOverrideBundle {
  return useSyncExternalStore(
    subscribeFormatOverrideBundle,
    getFormatOverrideBundle,
    getFormatOverrideBundle,
  )
}

if (import.meta.hot) {
  import.meta.hot.on(FORMAT_OVERRIDES_UPDATE_EVENT, (bundle: FormatOverrideBundle) => {
    setFormatOverrideBundle(bundle)
  })
}
