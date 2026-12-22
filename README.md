<img src="assets/icon.svg" width="64" height="64" alt="">

# Pertarungan Kucing — Pixel Battle Cats

Game *2D side-scrolling tower defense* bergaya **pixel art** yang terinspirasi dari *The Battle Cats*, bertema **Kucing Lokal & Absurd Nusantara** (Kucing Kampung, Kucing Gendut, Kucing Oyen, Kucing Ojek, Kucing Garong, Kucing Dukun, Kucing Ninja, Kucing Bakso, Kucing Titan, hingga Meongzilla!).

## Fitur Utama
- **10 Stage Peta Nusantara & 3 Bos** (Gang Sempit → Istana Doge Titan) dengan sistem **Harta Karun** (Perunggu/Perak/Emas) dan **Boss Wave Shockwave**.
- **12 Unit Kucing + Evolusi Form (Level 10)** dengan sprite pixel art berbeda, kemampuan khusus (Kuat vs Merah, Damage Masif vs Hitam, Kritikal, Perlambat, Beku, Pental Area).
- **Sistem Pertarungan 60 FPS**: Ekonomi Kucing Pekerja (Lv 1–8), Meriam Meong (Laser Penuh + Knockback), Speed 1x/2x, geser kamera layar sentuh.
- **Upgrade XP & Markas**: Upgrade level kucing hingga Lv 20, Dompet, Kucing Pekerja, HP Benteng Meong, Daya & Isi Ulang Meriam.
- **Gacha Kapsul Ikan Asin**: Putar 1×, 5× Hemat, atau pakai Tiket Gacha untuk membuka unit Langka, Super Langka, dan Uber Langka.
- **Audio 8-bit Chiptune** (Web Audio API — 100% offline tanpa aset berat) & **Save Data Lokal** otomatis.
- **Siap Android APK**: Dibungkus Capacitor (`sensorLandscape` + fullscreen imersif) dengan auto-build APK via GitHub Actions.

## Menjalankan di Laptop (Web Preview)
```bash
npm install
npm run dev
```
Buka alamat lokal yang muncul di browser (mis. `http://localhost:5173`).

**Kontrol Keyboard (PC):**
- `1–5`, `Q, E, R, T, Y` : Panggil unit kucing di slot 1–10
- `W` : Upgrade Kucing Pekerja
- `Spasi` : Tembak Meriam Meong
- `A / D` atau `← / →` : Geser kamera (bisa juga klik-drag di layar)
- `Esc` : Jeda

## Deploy ke GitHub & Download APK Otomatis
Kamu tidak perlu install Android Studio di laptop. GitHub Actions sudah disiapkan di [`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml):

1. Buat repository baru di GitHub, lalu hubungkan dan push proyek ini:
   ```bash
   git add .
   git commit -m "Initial release Pertarungan Kucing"
   git remote add origin https://github.com/<USERNAME>/<NAMA-REPO>.git
   git push -u origin master
   ```
2. Buka tab **Actions** di GitHub → tunggu workflow **Build Android APK** selesai (~3 menit) → download artifact **`pertarungan-kucing-apk`** (berisi `pertarungan-kucing.apk`).
3. *(Opsional — untuk halaman **GitHub Releases** langsung)* Buat tag versi lalu push:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   File **`pertarungan-kucing.apk`** otomatis muncul di menu **Releases** repo GitHub kamu dan siap di-download lalu install langsung di HP Android!
