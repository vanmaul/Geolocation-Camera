# Enterprise Spatial Documentation App

Aplikasi Android enterprise berbasis Capacitor 6 + Vue 3 Composition API + Tailwind CSS untuk dokumentasi lapangan dengan kecerdasan spasial.

## Fitur Utama

- Kamera kualitas tinggi via @capacitor/camera (quality 95, save to gallery, metadata capture).
- Geolocation high-accuracy dengan fallback saat sinyal GPS lemah.
- Spatial intelligence via Haversine Method dengan threshold 2 km.
- Reverse geocoding Google Maps API.
- Offline-first: simpan lokal terenkripsi, sinkronisasi saat online.
- Integrasi Telegram Bot API (HTML parse mode + foto + caption detail).
- Placeholder integrasi WhatsApp Business API.
- Dashboard modern dengan loading shimmer.

## Arsitektur

- UI: src/components
- State Management (Pinia): src/stores
- Services domain: src/services
- Utilities (enkripsi, kompresi): src/utils
- Type contracts: src/types
- Dokumen Android: docs/android-manifest-guide.md

## Service Kunci

- Location logic + Haversine + geocoding: src/services/LocationService.ts
- Telegram + WhatsApp placeholder: src/services/ApiService.ts
- Offline encrypted storage: src/services/StorageService.ts

## Persiapan Environment

1. Duplikasi .env.example menjadi .env.
2. Isi key berikut:
   - VITE_GOOGLE_GEOCODING_API_KEY
   - VITE_TELEGRAM_BOT_TOKEN
   - VITE_TELEGRAM_CHAT_ID
   - VITE_LOCAL_SECRET

## Instalasi

```bash
npm install
```

## Jalankan di Browser (Web Preview)

```bash
npm run dev
```

## Build Android APK (Step-by-step dari VS Code)

1. Build web assets:

```bash
npm run build
```

2. Tambahkan platform Android (sekali saja):

```bash
npx cap add android
```

3. Sinkronisasi Capacitor:

```bash
npm run cap:sync
```

4. Buka Android Studio:

```bash
npm run cap:open
```

5. Di Android Studio:
   - Pilih Build > Generate Signed Bundle / APK.
   - Pilih APK.
   - Buat/isi keystore.
   - Pilih release variant.
   - Build APK.

6. APK output biasanya ada di:
   - android/app/release/app-release.apk

## Optimasi Gambar Sebelum Upload

Aplikasi sudah kompres langsung saat capture pada src/utils/imageCompressor.ts.

Untuk optimasi manual file gambar:

```bash
npm run optimize:image -- ./input/photo.jpg ./output/photo-optimized.jpg
```

## Offline-first Flow

1. User capture foto + lokasi.
2. Data disimpan terenkripsi ke local storage.
3. Record masuk antrian pending sync.
4. Saat online, aplikasi kirim notifikasi Telegram lalu menandai data sebagai synced.

## Catatan Enterprise

- Ganti implementation service API tanpa mengubah UI/store (clean architecture).
- Untuk skala lebih besar, service storage bisa diganti ke Capacitor SQLite plugin.
- Gunakan CI/CD untuk build signing otomatis jika pipeline rilis sudah tersedia.
