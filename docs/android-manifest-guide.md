# Android Manifest Guide (Google Play, Android 14+)

Tambahkan permission berikut pada file android/app/src/main/AndroidManifest.xml setelah project Android dibuat dengan Capacitor.

## 1) Permission kamera dan lokasi

```xml
<manifest ...>
  <uses-permission android:name="android.permission.CAMERA" />

  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />

  <uses-permission android:name="android.permission.INTERNET" />

  <application ...>
    ...
  </application>
</manifest>
```

## 2) Lokasi background (opsional, gunakan hanya jika benar-benar diperlukan)

Untuk menghindari penolakan Play Store, aktifkan hanya jika use case bisnis memang menuntut tracking background.

```xml
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
```

## 3) File provider untuk Camera plugin

Capacitor camera umumnya sudah mengelola provider internal, namun validasi tetap diperlukan ketika merge manifest dari library lain.

## 4) Runtime permission

Pastikan aplikasi tetap meminta izin saat runtime melalui plugin Capacitor. Jangan hanya mengandalkan permission di manifest.

## 5) Kepatuhan Play Store

- Jelaskan alasan akses lokasi/kamera di form Data Safety.
- Jika menyimpan data sensitif, jelaskan enkripsi lokal dan jalur sinkronisasi.
- Hindari request permission yang tidak dipakai.
