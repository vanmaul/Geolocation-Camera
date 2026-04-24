/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_GEOCODING_API_KEY: string;
  readonly VITE_TELEGRAM_BOT_TOKEN: string;
  readonly VITE_TELEGRAM_CHAT_ID: string;
  readonly VITE_WHATSAPP_ENDPOINT: string;
  readonly VITE_WHATSAPP_TOKEN: string;
  readonly VITE_LOCAL_SECRET: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
