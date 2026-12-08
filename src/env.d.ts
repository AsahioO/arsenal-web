/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Raíz de la API de FPL para el refresco en vivo (en desarrollo: /fpl-api, el proxy de vite.config.ts). Sin ella, solo snapshot. */
  readonly VITE_FPL_LIVE?: string
}
