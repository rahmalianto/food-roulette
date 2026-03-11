# 🎰 Food Roulette — Product Requirements Document

> **Version:** 1.0
> **Tanggal:** 11 Maret 2026
> **Status:** Draft

---

## 1. Ringkasan Produk

### 1.1 Latar Belakang

Memilih tempat makan siang bersama rekan kantor adalah masalah sehari-hari yang menghabiskan waktu. Terlalu banyak pilihan, terlalu banyak pendapat — dan tidak ada yang mau jadi orang yang memutuskan.

### 1.2 Solusi

**Food Roulette** adalah aplikasi web interaktif yang secara acak memilih restoran dari daftar resto terdekat. User juga dapat mengelola (tambah, edit, hapus) daftar restoran agar tetap up-to-date.

### 1.3 Target User

- Pekerja kantoran di area Kelapa Gading (atau kelompok rekan kerja manapun)
- Siapapun yang lelah dengan pertanyaan "makan di mana?"

---

## 2. Data Model

Setiap entri restoran memiliki field berikut:

| Field      | Type                          | Wajib | Deskripsi                                              |
| ---------- | ----------------------------- | ----- | ------------------------------------------------------ |
| `id`       | `string`                      | Ya    | Identifier unik (auto-generated UUID)                  |
| `name`     | `string`                      | Ya    | Nama restoran                                          |
| `location` | `string`                      | Ya    | Alamat atau landmark                                   |
| `cuisine`  | `string`                      | Ya    | Jenis masakan (e.g., "Japanese", "Indonesian Seafood") |
| `tags`     | `string[]`                    | Tidak | Tag deskriptif (e.g., "spicy", "buffet", "seafood")    |
| `ratings`  | `{ [person]: number }` object | Tidak | Rating per teammate, skala 1–5 (untuk weighted random) |

### Data Awal (Seed)

Aplikasi dimuat pertama kali dengan **12 restoran** dari file `resto.json`:

| #   | Restoran                      | Cuisine             | Lokasi                            |
| --- | ----------------------------- | ------------------- | --------------------------------- |
| 1   | Wiro Sableng 212 Seafood      | Indonesian Seafood  | Jl. Boulevard Raya Blok QA3 No. 2 |
| 2   | Bakmi GM                      | Chinese-Indonesian  | Mall Kelapa Gading 3, Lt. 3       |
| 3   | Warung Bu Kris                | East Javanese       | Graha Parkview                    |
| 4   | Ippeke Komachi                | Japanese            | Mall Kelapa Gading 3, GF          |
| 5   | Sarang Oci                    | Manado              | Jl. Boulevard Raya Blok FV1       |
| 6   | Expatriate Italian Restaurant | Italian             | Jl. Boulevard Raya QF 3           |
| 7   | Putien                        | Fujian / Chinese    | Mall Kelapa Gading 3, Lt. 3       |
| 8   | Gerobak Betawi                | Betawi / Indonesian | Jl. Boulevard Blok QA3            |
| 9   | Kintan Buffet                 | Japanese BBQ        | Mall Kelapa Gading 3, Lt. 2       |
| 10  | Osteria GIA                   | Italian             | GAFOY Kelapa Gading               |
| 11  | Sop Konro Karebosi            | Makassar            | Jl. Boulevard Raya Blok TA2       |
| 12  | Chanba Private Room Grill     | Japanese BBQ        | GAFOY Kelapa Gading               |

---

## 3. Tech Stack

| Layer       | Teknologi               | Alasan                                       |
| ----------- | ----------------------- | -------------------------------------------- |
| Structure   | HTML5                   | Semantic, accessible markup                  |
| Styling     | Vanilla CSS             | Kontrol penuh, tanpa overhead                |
| Logic       | Vanilla JavaScript ES6+ | Ringan, tanpa build step                     |
| Persistence | `localStorage`          | Client-side storage, tanpa backend           |
| Data Seed   | `resto.json`            | Data restoran awal                           |
| Hosting     | Netlify (Free Tier)     | Static site hosting, auto-deploy dari GitHub |

---

## 4. Arsitektur Halaman

```
food-roulette/
├── index.html          # Entry point & layout utama
├── style.css           # Semua styling
├── app.js              # Logic utama, routing, state management
├── resto.json          # Seed data
├── PRD.md              # Dokumen ini
└── readme.md           # Dokumentasi project
```

Aplikasi ini adalah **Single Page Application (SPA)** dengan dua view utama:

```
┌─────────────────────────────────────────────┐
│               Header / Navbar               │
│  [🎰 Roulette]              [📋 Manage]    │
├─────────────────────────────────────────────┤
│                                             │
│            Active View Content              │
│                                             │
│   View 1: Roulette (Home)                   │
│   View 2: Restaurant List + CRUD            │
│                                             │
├─────────────────────────────────────────────┤
│                  Footer                     │
└─────────────────────────────────────────────┘
```

---

## 5. Rencana Pengembangan (Development Phases)

### ═══════════════════════════════════════════

### 📌 FASE 1 — Foundation & Core Roulette

### ═══════════════════════════════════════════

> **Goal:** Aplikasi bisa dibuka, menampilkan data resto, dan melakukan spin random.
> **Estimasi:** Sprint 1

#### Task List

| #   | Task                                     | Detail                                                                                                   |
| --- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1.1 | Setup project structure                  | Buat `index.html`, `style.css`, `app.js` dengan boilerplate dasar                                        |
| 1.2 | Desain layout & design system            | Buat CSS variables (warna, font, spacing), implementasi dark/vibrant theme, layout grid responsive       |
| 1.3 | Implementasi navbar/header               | Navigasi antara view Roulette dan Manage Restaurants, active state indicator                             |
| 1.4 | Implementasi data layer (localStorage)   | Fungsi untuk load, save, dan seed data dari `resto.json` ke `localStorage` saat pertama kali buka        |
| 1.5 | Bangun halaman Roulette (UI statis)      | Layout area spin: tombol spin besar di tengah, area hasil di bawah                                       |
| 1.6 | Implementasi logic random & animasi spin | Random selection dengan animasi visual (slot machine / wheel spin / card shuffle), durasi 2-3 detik      |
| 1.7 | Tampilkan result card                    | Setelah spin selesai, tampilkan kartu detail restoran (nama, lokasi, cuisine, tags) dengan animasi masuk |
| 1.8 | Tombol re-spin                           | Tombol untuk spin ulang, bisa langsung dari result card                                                  |

#### Acceptance Criteria — Fase 1

- [ ] Halaman bisa dibuka tanpa error
- [ ] Data dari `resto.json` ter-load ke localStorage saat pertama kali
- [ ] Tombol spin berfungsi dan menampilkan animasi
- [ ] Restoran random terpilih dan detail ditampilkan
- [ ] Re-spin berfungsi
- [ ] Layout responsive (desktop & mobile)

---

### ═══════════════════════════════════════════

### 📌 FASE 2 — Restaurant CRUD & Management

### ═══════════════════════════════════════════

> **Goal:** User bisa kelola daftar restoran: lihat semua, tambah baru, edit, dan hapus.
> **Estimasi:** Sprint 2

#### Task List

| #   | Task                               | Detail                                                                                                        |
| --- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 2.1 | Bangun halaman Restaurant List     | Tampilkan semua restoran dalam bentuk card grid atau tabel, tiap item menampilkan nama, cuisine, lokasi, tags |
| 2.2 | Implementasi **Add Restaurant**    | Form/modal dengan fields: Name, Location, Cuisine, Tags. Validasi required fields. Simpan ke localStorage     |
| 2.3 | Implementasi **Edit Restaurant**   | Klik edit pada item → form terisi data existing → simpan perubahan ke localStorage                            |
| 2.4 | Implementasi **Delete Restaurant** | Tombol delete pada setiap item, tampilkan konfirmasi dialog sebelum menghapus                                 |
| 2.5 | Tag input UX                       | Input tags dengan comma-separated atau tag chip UI (bisa ditambah/hapus per tag)                              |
| 2.6 | Validasi form                      | Tampilkan inline error messages untuk required fields, disable save button saat form invalid                  |
| 2.7 | Toast / notifikasi                 | Feedback visual setelah berhasil add/edit/delete (success toast notification)                                 |
| 2.8 | Empty state                        | Tampilkan pesan dan CTA ketika daftar restoran kosong                                                         |

#### Acceptance Criteria — Fase 2

- [ ] Halaman list menampilkan semua restoran dari localStorage
- [ ] User bisa menambah restoran baru via form
- [ ] User bisa mengedit restoran existing
- [ ] User bisa menghapus restoran dengan konfirmasi
- [ ] Validasi form berjalan (required fields)
- [ ] Tags bisa diinput dan ditampilkan sebagai chips
- [ ] Toast notification muncul setelah setiap aksi CRUD
- [ ] Perubahan tersimpan di localStorage dan persist setelah refresh
- [ ] Restoran baru muncul di roulette spin

---

### ═══════════════════════════════════════════

### 📌 FASE 3 — Filter, Search, Rating & Polish

### ═══════════════════════════════════════════

> **Goal:** Tambahkan filtering pada roulette, team rating dengan weighted random, search pada list, dan polish keseluruhan UX.
> **Estimasi:** Sprint 3

#### Task List

| #    | Task                                | Detail                                                                                                                                                                                                                  |
| ---- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1  | Filter roulette by cuisine          | Dropdown filter cuisine di halaman Roulette, spin hanya dari restoran yang sesuai filter                                                                                                                                |
| 3.2  | Filter roulette by tags             | Multi-select tag filter, spin dari restoran yang memiliki minimal satu tag terpilih                                                                                                                                     |
| 3.3  | Exclude restoran dari spin          | Checkbox/toggle per restoran untuk exclude dari roulette (e.g., "kemarin sudah ke sini")                                                                                                                                |
| 3.4  | Search & filter di halaman list     | Search bar di atas list, filter real-time berdasarkan nama, cuisine, atau tags                                                                                                                                          |
| 3.5  | Spin history                        | Simpan history 10 spin terakhir, tampilkan di sidebar atau section khusus                                                                                                                                               |
| 3.6  | **Team Rating per restoran**        | Setiap teammate bisa beri rating 1–5 ⭐ per restoran. Rating disimpan sebagai object `{ nama: skor }` per resto. UI: bintang clickable di restaurant card atau halaman detail                                           |
| 3.7  | **Weighted Random mode (toggle)**   | Toggle di halaman Roulette: "⚖️ Weighted Mode". Jika aktif, restoran dengan rata-rata rating lebih tinggi punya peluang lebih besar terpilih. Jika non-aktif, spin uniform random seperti biasa. Default: **non-aktif** |
| 3.8  | **Tampilkan rata-rata rating**      | Di restaurant list dan result card, tampilkan rating rata-rata sebagai bintang (e.g., ⭐ 4.2). Jika belum ada rating, tampilkan "No ratings yet"                                                                        |
| 3.9  | Animasi & micro-interactions polish | Hover effects di semua card, smooth transitions saat berpindah view, loading skeleton                                                                                                                                   |
| 3.10 | Responsive fine-tuning              | Test dan perbaiki layout di berbagai ukuran layar (mobile, tablet, desktop)                                                                                                                                             |

#### Acceptance Criteria — Fase 3

- [ ] Filter cuisine berfungsi di roulette
- [ ] Filter tags berfungsi di roulette
- [ ] Exclude restoran berfungsi
- [ ] Search di restaurant list berfungsi real-time
- [ ] Spin history tersimpan dan ditampilkan
- [ ] Teammate bisa memberi rating 1–5 per restoran
- [ ] Rata-rata rating ditampilkan di card dan result
- [ ] Weighted mode toggle tersedia dan default OFF (uniform random)
- [ ] Weighted mode ON: restoran rating tinggi lebih sering terpilih
- [ ] Weighted mode OFF: spin tetap uniform random seperti biasa
- [ ] Animasi smooth di semua interaksi
- [ ] Layout baik di mobile, tablet, dan desktop

---

### ═══════════════════════════════════════════

### 📌 FASE 4 — Bonus Features & Deployment

### ═══════════════════════════════════════════

> **Goal:** Fitur tambahan dan deployment ke production.
> **Estimasi:** Sprint 4

#### Task List

| #   | Task                           | Detail                                                                                                                                               |
| --- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1 | Import/Export JSON             | User bisa export daftar restoran sebagai file `.json`, dan import dari file JSON                                                                     |
| 4.2 | Dark mode toggle               | Toggle dark/light mode, simpan preferensi di localStorage                                                                                            |
| 4.3 | "Feeling Lucky" mode           | Auto-spin saat halaman dibuka (optional toggle)                                                                                                      |
| 4.4 | PWA support (opsional)         | Service worker + manifest untuk install sebagai app di mobile                                                                                        |
| 4.5 | Deploy ke Netlify (Free Tier)  | Connect GitHub repo ke Netlify, set publish directory ke `/` (root), tanpa build command karena static site. Pastikan app berjalan di production URL |
| 4.6 | Setup custom domain (opsional) | Jika ada custom domain, konfigurasi DNS dan HTTPS (otomatis via Netlify)                                                                             |
| 4.7 | Update README.md               | Dokumentasi lengkap: deskripsi, cara pakai, screenshot, cara deploy                                                                                  |

#### Acceptance Criteria — Fase 4

- [ ] Export menghasilkan file JSON yang valid
- [ ] Import file JSON berhasil menambah/replace data
- [ ] Dark mode berfungsi dan preferensi tersimpan
- [ ] App live dan bisa diakses via Netlify URL (\*.netlify.app)
- [ ] Auto-deploy dari GitHub repo berfungsi
- [ ] README lengkap dan informatif

---

## 6. User Flow

```
  ┌──────────────────┐
  │  User buka app   │
  └────────┬─────────┘
           │
     ┌─────▼──────┐     Ya    ┌──────────────────────┐
     │ First visit?├─────────►│ Seed data resto.json  │
     └─────┬──────┘           │   ke localStorage     │
           │ Tidak            └──────────┬────────────┘
     ┌─────▼──────────┐                  │
     │ Load data dari  │◄────────────────┘
     │  localStorage   │
     └─────┬──────────┘
           │
  ┌────────▼─────────┐
  │  🏠 Halaman       │
  │    Roulette       │
  └──┬────────────┬──┘
     │            │
     ▼            ▼
  ┌──────┐   ┌────────────────┐
  │ Spin │   │ Go to Manage   │
  └──┬───┘   └───────┬────────┘
     │               │
     ▼               ▼
  ┌──────────┐  ┌──────────────────┐
  │ Animasi  │  │ 📋 Restaurant    │
  │ bermain  │  │    List          │
  └──┬───────┘  └──┬───┬───┬──────┘
     │             │   │   │
     ▼             ▼   ▼   ▼
  ┌──────────┐  ┌───┐┌───┐┌───────┐
  │ 🎉 Hasil │  │ + ││ ✏ ││  🗑️  │
  │ restoran │  │Add││Edt││Delete │
  └──┬───────┘  └───┘└───┘└───────┘
     │
     ▼
  ┌──────────┐
  │ Re-spin? │──► Ya ──► Kembali ke Spin
  └──────────┘
```

---

## 7. Referensi Fitur per Prioritas (MoSCoW)

### ✅ Must Have (MVP — Fase 1 & 2)

- Spin roulette dengan animasi
- Tampilkan detail restoran setelah spin
- Re-spin
- Lihat daftar semua restoran
- Tambah restoran baru
- Edit restoran existing
- Hapus restoran dengan konfirmasi
- Data persist di localStorage
- Seed data dari `resto.json`
- Validasi form
- Responsive design
- Navigasi antar view

### 🟡 Should Have (Fase 3)

- Filter by cuisine sebelum spin
- Filter by tags sebelum spin
- Exclude restoran dari spin
- Search/filter di list restoran
- Tag chip input UX
- Micro-animations & hover effects
- **Team rating per restoran (1–5 ⭐)**
- **Weighted random mode (toggle, default OFF)**
- **Tampilkan rata-rata rating di card**

### 🔵 Could Have (Fase 4)

- Spin history
- Import/export JSON
- Dark mode
- "Feeling Lucky" auto-spin
- PWA support

---

## 8. Risiko & Asumsi

| Risiko / Asumsi                                                    | Mitigasi                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| localStorage bisa dihapus oleh user                                | Sediakan fitur import/export (Fase 4)                               |
| Daftar restoran bisa bertambah sangat banyak                       | Implementasi pagination jika diperlukan                             |
| Tidak ada sinkronisasi antar device/user                           | Diterima untuk MVP; pertimbangkan backend nanti                     |
| `resto.json` adalah satu-satunya sumber data awal                  | Dokumentasikan perilaku seed dengan jelas                           |
| Rating bersifat lokal per browser (tidak sync antar user)          | Setiap device punya rating masing-masing; diterima untuk MVP        |
| Weighted random bisa bias ke restoran tertentu jika rating timpang | Default OFF, user sadar saat mengaktifkan via toggle                |
| Netlify free tier: 100GB bandwidth/bulan, 300 build min/bulan      | Cukup untuk app static internal — monitor usage jika dishare publik |
| Netlify free tier: 1 concurrent build                              | Tidak masalah untuk project kecil                                   |
