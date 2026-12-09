"use client"

import { useEffect, useState } from "react"
import { DEFAULT_SETTINGS, type StoreSettings } from "./settings"

// Lee la configuración guardada en el admin (una sola petición compartida por toda la página)
let cache: Promise<StoreSettings> | null = null

export function useStoreSettings() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS)
  useEffect(() => {
    cache ??= fetch("/api/settings")
      .then((r) => r.json())
      .then((j) => ({ ...DEFAULT_SETTINGS, ...(j.settings ?? {}) }))
      .catch(() => DEFAULT_SETTINGS)
    cache.then(setSettings)
  }, [])
  return settings
}
