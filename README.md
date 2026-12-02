# NOCTIS — Olfactory Cult & Extrait de Parfum

Starter project website parfum bergaya cult-dark dengan **Node.js (Express)**, **Vite**, **GSAP**, dan **Lenis Smooth Scroll**.

## Cara Menjalankan

1. Ekstrak seluruh isi file ZIP ini ke dalam folder proyek `noctis`.
2. Buka terminal di VS Code (`Ctrl + ~`), lalu install dependensi:
   ```bash
   npm install
   ```
3. Jalankan backend dan frontend secara bersamaan di dua tab terminal:
   - **Terminal 1 (Backend Express):**
     ```bash
     npm run dev:server
     ```
   - **Terminal 2 (Frontend Vite):**
     ```bash
     npm run dev:client
     ```
4. Buka `http://localhost:5173` di browser.


## Referensi visual

Project ini mempertahankan identitas NOCTIS dengan pendekatan visual editorial dark-luxury. Detail hero, menu awan, interaksi scroll, dan footer telah disempurnakan berdasarkan referensi visual Enigma. Rincian perubahan ada di `REVISION-NOTES.md`.

## Hero cloud renderer

The Hero cloud background uses the bundled Enigma Menu cloud assets:

- `src/menu-clouds.glb` — 64 cloud-card planes with UV and per-card metadata.
- `src/menu-clouds-atlas.webp` — transparent texture atlas used by those cards.

`src/js/clouds.js` loads the GLB with Three.js `GLTFLoader` and applies a custom shader for slow independent card drift, subtle breathing, depth, and pointer parallax. It is mounted into `#heroCloudScene` from `src/js/main.js`. The old Drei particle-cloud component has been removed from the active implementation.
