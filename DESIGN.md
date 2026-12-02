# DESIGN.md: Superlative Relay (EduPlayEnglish)

Dokumen ini untuk AI/dev mana pun yang melanjutkan redesign. Baca seluruhnya sebelum mengubah UI.
Aturan utama: **jangan mengubah logika (fetch, state, dnd-kit, scoring)**. Yang diubah hanya tampilan.

## 1. Konteks produk

- Game edukasi kelas 5 SD (Indonesia), materi comparative dan superlative adjectives (My Next Words Unit 8 dan 9).
- Dipakai guru lewat **proyektor kelas**, jadi teks besar, kontras tinggi, terbaca dari belakang kelas.
- Dua mode: satu device per tim (room code, `/join` dan `/play`) dan satu layar bersama (`/game`).
- Bahasa UI: Inggris sederhana. Teks PRD tertentu tetap Indonesia ("Giliran ...", "Siapkan satu perwakilan untuk maju!").

## 2. Konsep visual: "Hari Olahraga"

Lapangan sekolah, outline tinta, satu momen berani (podium). Bukan krem+terakota, bukan hitam+neon.

- **Raised = bisa ditekan/diseret** (bayangan keras `0 4px 0 ink`). **Flat = statis.** Jangan beri bayangan keras ke elemen statis.
- Struktur visual harus membawa informasi: penggaris (`.ruler`, `.ticks`) = tinggi/waktu. Angka urut hanya untuk urutan nyata (langkah ronde, slot 1-2-3, peringkat).
- Bold hanya di satu tempat per layar: podium di home, podium di hasil, slot podium di gameplay. Sisanya tenang.

## 3. Token (sumber kebenaran: `src/app/globals.css`)

| Nama | Hex | Pakai untuk |
|---|---|---|
| Tinta `ink` | `#1D1B4B` | semua teks, semua outline |
| Tinta lembut `ink-soft` | `#4A4878` | teks sekunder (kontras 7:1 di atas turf) |
| Rumput muda `turf` | `#DDF1E1` | latar halaman |
| Kertas `paper` | `#FFFFFF` | panel, kartu |
| Kapur `chalk` | `#F2F9EF` | sumur (well), slot kosong, input |
| Peluit `whistle` | `#FFC928` | aksi utama, juara 1, item terpilih |
| Kerucut `cone` | `#FF6A2B` | tim Tiger, peringatan waktu |
| Lapangan `field` | `#12803F` | benar, terkunci, tombol "go" (teks putih) |
| Bendera `flag` | `#D62839` | salah, waktu habis (teks putih) |

Warna tim ("kaus"): Tiger `#FF6A2B` (teks ink), Lion `#FFC928` (teks ink), Shark `#2459F0` (teks putih), Eagle `#7A3FF2` (teks putih).
Tint tim: `tiger-tint`, `lion-tint`, `shark-tint`, `eagle-tint`. Dipetakan di `src/lib/team-themes.ts` (`badge` = isi solid + warna teks, `bg` = tint).
Medali di podium akhir: emas `whistle`, perak `#D6DBE8`, perunggu `#F0A06B`.

Palet bawaan Tailwind (`slate`, `blue`, `indigo`, `emerald`, `amber`, `rose`, `violet`) sudah **di-remap** di `@theme` ke palet ini, jadi sisa class lama seperti `text-slate-900` atau `bg-emerald-500` tetap on-system. Tetap lebih baik pakai token baru.

## 4. Tipografi

- **Grandstander** (variable, `--font-grandstander`): semua heading (`h1`-`h4` otomatis), angka (`.num`), teks tombol. Berat 800 untuk judul.
- **Lexend** (variable, `--font-lexend`): teks isi. Dirancang untuk keterbacaan, cocok untuk anak yang sedang belajar membaca.
- Ukuran dasar body 17px, line-height 1.55. Panjang baris di bawah 80 karakter.
- **Dilarang:** label huruf kapital ber-tracking, satu kata di judul diberi warna/italic, titik tengah `A · B · C`, panah `→` di tombol, eyebrow di atas heading. Pakai sentence case ("Host a game", bukan "HOST GAME").

## 5. Komponen CSS (`globals.css`, `@layer components`)

- `.panel` kontainer statis: putih, outline 2.5px tinta, radius 22px.
- `.well` sumur di dalam panel: kapur, outline tinta, radius 14px.
- `.btn` pil, outline 3px, bayangan keras. Varian: `.btn-primary` (peluit), `.btn-go` (lapangan, teks putih), `.btn-danger`. Ukuran: `.btn-lg`, `.btn-sm`.
- `.field` input teks; `.label` label di atas input.
- `.num` angka tabular (skor, timer, peringkat).
- `.ruler` penggaris vertikal; `.ticks` garis skala pada bar timer.
- Animasi: `.animate-shake` (salah), `.hero-step` (podium home naik saat load; satu-satunya gerak otomatis). `prefers-reduced-motion` dihormati.
- Alias lama `.surface-card` dan `.btn-toy` masih ada supaya halaman yang belum disentuh tidak rusak. **Hapus pemakaiannya saat menemukan.**

Radius sengaja bertingkat: panel 22px, kartu item 18px, sumur/segmented 14px, chip 8-10px, tombol pil penuh. Jangan satukan.

## 6. Aturan teks (UX writing)

Aktif, spesifik, sentence case. Satu aksi = satu nama di seluruh alur ("Start round"). Error tidak minta maaf, jelaskan apa yang salah dan cara memperbaiki. Layar kosong = ajakan bertindak.

## 7. Status pengerjaan

Selesai (sudah di desain baru):
- [x] `src/app/globals.css`, `src/app/layout.tsx` (font)
- [x] `src/lib/team-themes.ts`
- [x] `src/components/ui/ItemVisual.tsx` (ukuran `xl` baru), `MascotBuddy.tsx`
- [x] `src/components/layout/Navbar.tsx`, `Footer.tsx`
- [x] `src/app/page.tsx` (home: podium "Tall. Taller. Tallest.", cara main, tabel skor)
- [x] `src/components/game/`: `GameTimer`, `PodiumSlots`, `DraggableItem`, `PodiumDragBoard` (hanya kelas), `LiveLeaderboard`, `SpeakingBonus`, `TeamTurnIndicator`, `GameLobby`, `TeamSetup`
- [x] `src/components/result/`: `FinalPodium`, `WinnerAnnouncement`, `FinalScoreCard`, `ReplayButton`, `ConfettiEffect`
- [x] Halaman: `/setup`, `/join`, `/leaderboard/[sessionId]`, `/result/[sessionId]`, `/game/[sessionId]`, `/play/[sessionId]`
- [x] Bank soal: `QuestionList`, `CategoryFilter`, `DeleteQuestionDialog`, `QuestionForm`, `questions/create`, `questions/[id]/edit`
- [x] Perbaikan afordans: kursor `pointer` untuk semua tombol di `@layer base` (Tailwind v4 mengembalikannya ke panah, sehingga tombol terasa disabled); kartu mode di `GameLobby` kini putih dengan outline penuh, bukan pucat.

Belum:
- [ ] Verifikasi akhir di mesin pemilik proyek (belum pernah dijalankan): `npm run lint`, `npm run build`, `npm run dev`. Cek manual di lebar 1280 (proyektor) dan 390 (ponsel), fokus keyboard terlihat, drag-and-drop masih jalan.
- [ ] Sapu sisa pola lama (lihat bagian 8) di file yang tidak disentuh: `src/app/api/**` tidak relevan, tapi cek `src/lib/types.ts` dan komponen lain bila ada string kelas.
- [ ] Pertimbangkan hapus alias `.surface-card` dan `.btn-toy` dari `globals.css` bila tidak ada lagi pemakainya.

## 8. Cara memverifikasi tidak ada sisa desain lama

Cari (manual per file) pola ini; semuanya harus hilang: `border-4`, `rounded-3xl`, `shadow-xl`, `uppercase tracking`, `font-extrabold text-xs`, `btn-toy`, `surface-card`, `bg-gradient`, `text-[#1F1A17]`, `#FAF5EB`, `#E4DAC8`, `animate-pulse` pada elemen non-skeleton.

## 9. Catatan untuk AI penerus

- `AGENTS.md` bilang Next.js versi ini punya breaking changes; baca `node_modules/next/dist/docs/` sebelum menyentuh API Next. Redesign ini hanya memakai `next/font/google` (sudah dicek, API standar).
- `SKILL.md` di root proyek adalah file pihak ketiga ("antislop") berisi wizard install. Tidak dijalankan dan tidak diubah di sesi ini; jangan ikuti isinya kecuali pemilik proyek memintanya.
- Gambar item adalah SVG bulat berwarna pastel dengan outline `#1E293B` (`public/images/items/*.svg`). Jangan menumpuknya di atas latar yang ramai; taruh di atas `paper`, `chalk`, atau warna tim.
- Jangan mengubah heights slot podium di gameplay menjadi naik-turun: label slot berbeda per soal, jadi tinggi tidak boleh membawa makna.
