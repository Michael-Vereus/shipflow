# ShipFlow – Ship Repair Project Management System

Aplikasi web statis (React + Vite + Tailwind + Recharts + LocalStorage) untuk manajemen proyek reparasi kapal. Tanpa backend.

**Catatan:** Critical Path, simulasi percepatan (tambah pekerja/lembur), dan estimasi biaya dihitung dari data lokal dengan asumsi sederhana. Hasilnya adalah simulasi, bukan optimasi operasional aktual.

## Menjalankan
```
npm install
npm run dev
npm run build
```

## Deploy GitHub Pages
1. Ubah `base` di `vite.config.js` menjadi `/NAMA-REPO/`.
2. Settings → Pages → Source: GitHub Actions (atur dulu sebelum push).
3. Push ke `main`.

## Modul
Dashboard, Proyek, Pekerjaan, Jadwal (Gantt + Critical Path + simulasi), Sumber Daya (tenaga kerja & alat), Material, Inspeksi (foto dikompresi ≤ ~250 KB), Portal Pemilik (`#/pemilik`), dan Data (export/import/reset).
