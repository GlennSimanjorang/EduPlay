# 🏆 PRODUCT REQUIREMENTS DOCUMENT (PRD)
# Drag & Drop Podium: Superlative Relay Game

**Project Type:** Educational Web Game  
**Target User:** Siswa kelas 5 SD dan Guru  
**Framework:** Next.js (Full-Stack)  
**Language:** TypeScript  
**Styling:** Tailwind CSS  
**Database:** PostgreSQL  
**ORM:** Prisma  

---

# 1. Project Overview

## 1.1 Deskripsi Produk

Drag & Drop Podium: Superlative Relay Game adalah game edukasi interaktif berbasis web yang dirancang untuk siswa kelas 5 SD dengan materi **Comparative & Superlative Adjectives**, diadaptasi dari buku *My Next Words Unit 8 & 9*.

Game menggunakan mekanisme Drag & Drop dan sistem kompetisi estafet (*Turn-Based Relay*) yang memungkinkan empat kelompok berkompetisi menyelesaikan soal secara bergantian.

Sistem dirancang agar guru dapat mengelola permainan, mengatur kelompok, mengelola pertanyaan, memantau skor, serta melihat hasil akhir melalui satu aplikasi web.

## 1.2 Tujuan Produk

1. Membantu siswa memahami penggunaan Superlative Adjectives.
2. Meningkatkan kemampuan bahasa Inggris melalui aktivitas interaktif.
3. Melatih kerja sama dan komunikasi antarsiswa.
4. Menciptakan pengalaman belajar yang menyenangkan melalui gamifikasi.
5. Mempermudah guru dalam mengelola aktivitas pembelajaran.

## 1.3 Target Pengguna

| Pengguna | Peran |
|---|---|
| Guru / Operator | Mengatur permainan dan mengelola soal |
| Siswa | Berpartisipasi dalam permainan |
| Kelompok | Berkompetisi mengumpulkan poin |

## 1.4 Kapasitas Permainan

- 4 kelompok.
- Setiap kelompok terdiri dari 4–5 siswa.
- Setiap kelompok mendapatkan 3 soal per ronde secara default.
- Setiap soal memiliki 3 objek.
- Setiap soal dikerjakan oleh perwakilan anggota yang berbeda.

---

# 2. Technology Stack

Aplikasi menggunakan arsitektur Full-Stack Next.js.

| Teknologi | Kegunaan |
|---|---|
| Next.js App Router | Framework frontend dan backend |
| TypeScript | Type safety |
| React | UI dan interaksi |
| Tailwind CSS | Styling |
| Prisma ORM | Database management |
| PostgreSQL | Database |
| Motion | Animasi interaktif |
| dnd-kit | Drag and Drop |
| Lucide React | Icon library |
| Zod | Validasi data dan request |

## 2.1 Arsitektur Sistem

Seluruh aplikasi berada dalam satu project Next.js.

Komponen arsitektur:

- Frontend: Halaman dan komponen permainan.
- Backend: Next.js Route Handlers.
- Database: PostgreSQL.
- ORM: Prisma.
- Question API: Mengelola data pertanyaan.
- Game API: Mengelola sesi permainan.
- Scoring API: Mengelola perhitungan skor.

Tidak diperlukan backend Express.js terpisah.

---

# 3. Application Modules

Aplikasi terdiri dari beberapa modul utama.

| Modul | Deskripsi |
|---|---|
| Landing Page | Halaman utama permainan |
| Game Setup | Pengaturan permainan |
| Team Management | Pengelolaan kelompok |
| Question Management | Pengelolaan bank soal |
| Game Engine | Logika utama permainan |
| Drag & Drop | Interaksi penyusunan objek |
| Scoring System | Perhitungan poin |
| Live Leaderboard | Papan peringkat sementara |
| Final Podium | Pengumuman hasil akhir |

---

# 4. User Flow

Alur utama permainan:

1. Guru membuka aplikasi.
2. Guru memilih menu Start Game.
3. Guru mengatur nama kelompok.
4. Guru menentukan timer dan jumlah soal.
5. Sistem membuat sesi permainan.
6. Sistem mengambil soal melalui Question API.
7. Sistem mengacak urutan kelompok.
8. Permainan dimulai.
9. Kelompok pertama mengerjakan soal.
10. Sistem memvalidasi jawaban dan menghitung skor.
11. Leaderboard diperbarui.
12. Giliran berpindah ke kelompok berikutnya.
13. Seluruh kelompok menyelesaikan soal.
14. Sistem menghitung hasil akhir.
15. Final Podium menampilkan peringkat juara 1–4.

---

# 5. Functional Requirements

## 5.1 Landing Page

Halaman utama menjadi pintu masuk aplikasi.

Elemen:
- Game logo dan nama permainan.
- Deskripsi singkat permainan.
- Tombol Start Game.
- Tombol Question Bank.
- Informasi singkat cara bermain.

## 5.2 Game Setup (Lobby)

Guru dapat mengatur permainan sebelum dimulai.

### Konfigurasi Kelompok

Default:

- Team Tiger
- Team Lion
- Team Shark
- Team Eagle

Fitur:
- Mengubah nama kelompok.
- Menambahkan nama anggota.
- Mengatur 4 kelompok.
- Setiap kelompok memiliki 4–5 anggota.

### Konfigurasi Permainan

| Pengaturan | Default |
|---|---|
| Jumlah kelompok | 4 |
| Anggota per kelompok | 4–5 |
| Timer per soal | 20 detik |
| Soal per kelompok | 3 |
| Speaking Bonus | Aktif |

Tombol utama: `START GAME`

## 5.3 Turn-Based Relay System

Sistem permainan menggunakan mekanisme estafet.

Aturan:

- Setiap kelompok mendapatkan giliran secara bergantian.
- Setiap kelompok menyelesaikan seluruh soal dalam satu giliran.
- Setiap soal wajib dikerjakan oleh anggota yang berbeda.
- Anggota kelompok lainnya boleh memberikan arahan verbal.
- Kelompok lain tidak dapat memanipulasi objek selama giliran kelompok aktif.

### Turn Indicator

Sebelum soal dimulai, tampilkan:

"GILIRAN TEAM TIGER!"

"Siapkan satu perwakilan untuk maju!"

Tombol: `START ROUND`

## 5.4 Drag & Drop Gameplay

Setiap soal memiliki tiga objek dan tiga slot podium.

Contoh:

Instruksi:

"Arrange from the shortest to the tallest!"

| Slot 1 | Slot 2 | Slot 3 |
|---|---|---|
| The Shortest | Middle | The Tallest |

### Mekanisme Drag & Drop

- Siswa menarik objek ke slot podium.
- Objek dapat dipindahkan selama belum divalidasi.
- Sistem memeriksa posisi setiap objek.
- Objek yang benar akan terkunci.
- Jika salah, objek kembali ke area awal.
- Tidak ada pengurangan poin akibat kesalahan.

### Feedback Benar

- Animasi bounce.
- Scale-up.
- Efek suara pop.
- Visual indikator hijau.

### Feedback Salah

- Animasi shake.
- Efek suara boing lembut.
- Objek kembali ke posisi awal.
- Visual indikator merah.

## 5.5 Timer System

Timer default adalah 20 detik per soal.

Ketentuan:

- Timer dimulai ketika guru menekan START ROUND.
- Timer berjalan secara konsisten berdasarkan waktu server.
- Timer ditampilkan secara real-time.
- Ketika waktu habis, soal otomatis berakhir.
- Siswa tidak mendapatkan poin penyelesaian jika belum berhasil memasang ketiga objek.
- Timer tidak boleh di-reset melalui refresh halaman.

## 5.6 Speaking Bonus

Setelah ketiga objek berhasil ditempatkan, sistem menampilkan kalimat superlatif.

Contoh:

"The Giraffe is the tallest, and the Cat is the shortest."

Ketentuan:

- Seluruh anggota kelompok membaca kalimat bersama.
- Guru memvalidasi aktivitas speaking.
- Guru menekan tombol `+50 BONUS SPEAKING`.
- Bonus hanya dapat diberikan satu kali untuk setiap soal.
- Bonus langsung ditambahkan ke total skor kelompok.

## 5.7 Scoring System

| Aktivitas | Poin |
|---|---:|
| Menyelesaikan soal dengan benar | +100 |
| Time Bonus | Sisa detik × 5 |
| Speaking Bonus | +50 |
| Jawaban salah | 0 |

Formula:

Total Score = Answer Score + Time Bonus + Speaking Bonus

Contoh:

- Answer Score: 100
- Sisa waktu: 10 detik
- Time Bonus: 50
- Speaking Bonus: 50

Total: 200 poin.

Ketentuan:
- Jawaban hanya dihitung satu kali.
- Time Bonus hanya diberikan ketika seluruh objek benar.
- Speaking Bonus hanya diberikan setelah seluruh objek benar.
- Semua skor dihitung dan divalidasi di server.

## 5.8 Live Leaderboard

Leaderboard ditampilkan selama permainan berlangsung.

Informasi:
- Nama kelompok.
- Total poin.
- Jumlah soal selesai.
- Jumlah jawaban benar.
- Peringkat sementara.

Leaderboard diperbarui setelah setiap soal selesai.

Urutan ranking berdasarkan skor tertinggi.

## 5.9 Automatic Turn Transition

Setelah satu kelompok menyelesaikan seluruh soal:

1. Sistem menyimpan hasil soal.
2. Sistem memperbarui total skor.
3. Leaderboard diperbarui.
4. Sistem menampilkan transisi kelompok.
5. Kelompok berikutnya mendapatkan giliran.

Setelah semua kelompok selesai, sistem berpindah ke Final Result.

---

# 6. Final Podium & Result System

Final Podium merupakan bagian penutup permainan.

## 6.1 Ranking Calculation

Sistem menghitung total skor setiap kelompok.

Peringkat ditentukan berdasarkan:

1. Total skor tertinggi.
2. Jumlah jawaban benar terbanyak jika skor sama.
3. Total waktu penyelesaian tercepat jika masih sama.

## 6.2 Podium Layout

Visual podium menggunakan tiga tingkat:

- Posisi tengah: Juara 1.
- Posisi kiri: Juara 2.
- Posisi kanan: Juara 3.
- Juara 4: Kartu apresiasi di bawah podium.

## 6.3 Winner Announcement

Tampilan utama:

"CONGRATULATIONS!"

"THE WINNER IS..."

"TEAM TIGER!"

Animasi:
- Confetti.
- Trophy animation.
- Score reveal.
- Winner announcement.
- Sound effect kemenangan.

## 6.4 Final Result Information

Tampilkan:

- Nama kelompok.
- Peringkat akhir.
- Total skor.
- Jumlah soal benar.
- Total Speaking Bonus.
- Total Time Bonus.

## 6.5 Replay

Setelah hasil akhir muncul, guru dapat memilih:

- `PLAY AGAIN`: Membuat sesi permainan baru.
- `BACK TO HOME`: Kembali ke halaman utama.

Hasil sesi sebelumnya tetap tersimpan.

---

# 7. Question Management System

Pertanyaan dikelola melalui API dan database, bukan di-hardcode langsung ke komponen frontend.

Guru dapat mengelola bank soal.

## 7.1 Question Categories

Kategori awal:

- Height (Tinggi).
- Size (Ukuran).
- Age (Umur).
- Length (Panjang).
- Price (Harga).

## 7.2 Question Data Structure

Setiap pertanyaan memiliki:

- ID.
- Category.
- Instruction.
- Labels.
- Sentence Template.
- Items.
- Correct Slot.

Contoh struktur:

```json
{
  "id": 1,
  "category": "Height",
  "instruction": "Arrange from the shortest to the tallest!",
  "labels": [
    "The Shortest",
    "Middle",
    "The Tallest"
  ],
  "sentenceTemplate": "The {slot3} is the tallest, and the {slot1} is the shortest.",
  "items": [
    {
      "id": "cat",
      "name": "Cat",
      "image": "/assets/cat.png",
      "correctSlot": 0
    },
    {
      "id": "deer",
      "name": "Deer",
      "image": "/assets/deer.png",
      "correctSlot": 1
    },
    {
      "id": "giraffe",
      "name": "Giraffe",
      "image": "/assets/giraffe.png",
      "correctSlot": 2
    }
  ]
}
```

Catatan: `correctSlot` merupakan data sensitif permainan dan tidak boleh dikirim kepada frontend sebelum validasi jawaban.

## 7.3 Question API Endpoints

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/questions` | Mengambil semua soal |
| GET | `/api/questions/random` | Mengambil soal secara acak |
| GET | `/api/questions/[id]` | Mengambil detail soal |
| POST | `/api/questions` | Membuat soal |
| PUT | `/api/questions/[id]` | Mengedit soal |
| DELETE | `/api/questions/[id]` | Menghapus soal |

### API Requirements

**GET /api/questions**
- Mengambil seluruh pertanyaan.
- Mendukung filter kategori.
- Mendukung pagination.

**GET /api/questions/random**
- Mengambil pertanyaan secara acak.
- Mendukung jumlah soal.
- Mendukung filter kategori.
- Menghindari soal duplikat dalam satu sesi jika jumlah soal mencukupi.

**GET /api/questions/[id]**
- Mengambil detail pertanyaan berdasarkan ID.

**POST /api/questions**
- Membuat pertanyaan baru.
- Melakukan validasi struktur data.
- Memastikan tiga objek tersedia.

**PUT /api/questions/[id]**
- Memperbarui data pertanyaan.
- Melakukan validasi sebelum penyimpanan.

**DELETE /api/questions/[id]**
- Menghapus pertanyaan.
- Mencegah penghapusan pertanyaan yang sedang digunakan sesi aktif.

---

# 8. Game API Endpoints

Selain Question API, sistem membutuhkan API untuk mengelola permainan.

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/game/create` | Membuat sesi permainan |
| GET | `/api/game/[sessionId]` | Mengambil detail sesi |
| POST | `/api/game/[sessionId]/start` | Memulai permainan |
| GET | `/api/game/[sessionId]/question` | Mengambil soal aktif |
| POST | `/api/game/[sessionId]/answer` | Memvalidasi jawaban |
| POST | `/api/game/[sessionId]/bonus` | Memberikan Speaking Bonus |
| POST | `/api/game/[sessionId]/next` | Berpindah soal atau kelompok |
| GET | `/api/game/[sessionId]/leaderboard` | Mengambil leaderboard |
| POST | `/api/game/[sessionId]/finish` | Menyelesaikan permainan |
| GET | `/api/game/[sessionId]/result` | Mengambil hasil akhir |

### Game API Rules

- Validasi jawaban dilakukan di server.
- Skor dihitung di server.
- Timer menggunakan waktu server.
- Satu soal hanya dapat diselesaikan satu kali.
- Speaking Bonus tidak dapat diberikan berulang kali.
- Hanya kelompok aktif yang dapat mengirim jawaban.
- Perubahan status permainan harus tersimpan di database.

---

# 9. Database Design

Gunakan PostgreSQL dengan Prisma ORM.

## 9.1 GameSession

Menyimpan informasi sesi permainan.

Fields:
- id
- status
- timerDuration
- questionsPerTeam
- currentTeamIndex
- currentQuestionIndex
- createdAt
- finishedAt

## 9.2 Team

Menyimpan informasi kelompok.

Fields:
- id
- sessionId
- name
- totalScore
- position

## 9.3 TeamMember

Menyimpan anggota kelompok.

Fields:
- id
- teamId
- name
- turnOrder

## 9.4 Question

Menyimpan bank pertanyaan.

Fields:
- id
- category
- instruction
- labels
- sentenceTemplate
- items
- isActive
- createdAt
- updatedAt

## 9.5 TeamAnswer

Menyimpan hasil pengerjaan soal.

Fields:
- id
- sessionId
- teamId
- questionId
- representativeId
- isCorrect
- timeRemaining
- answerScore
- timeBonus
- speakingBonus
- totalScore
- completedAt

## 9.6 SessionQuestion

Menyimpan daftar pertanyaan yang sudah dialokasikan ke sesi.

Fields:
- id
- sessionId
- teamId
- questionId
- questionOrder

Tujuan:
- Menjaga soal setiap kelompok tetap konsisten.
- Menghindari pengacakan ulang saat refresh.
- Menghindari soal duplikat dalam kelompok yang sama.

---

# 10. Application Routes

| Route | Deskripsi |
|---|---|
| `/` | Landing Page |
| `/setup` | Game Setup |
| `/questions` | Question Bank |
| `/questions/create` | Membuat soal |
| `/questions/[id]/edit` | Mengedit soal |
| `/game/[sessionId]` | Main Gameplay |
| `/leaderboard/[sessionId]` | Live Leaderboard |
| `/result/[sessionId]` | Final Podium |

---

# 11. Component Architecture

## Layout Components

- `MainLayout`
- `GameLayout`
- `Navbar`
- `Footer`

## Game Components

- `GameLobby`
- `TeamSetup`
- `TeamTurnIndicator`
- `GameTimer`
- `QuestionCard`
- `DraggableItem`
- `PodiumSlots`
- `AnswerFeedback`
- `SpeakingBonus`
- `LiveLeaderboard`
- `TeamScoreCard`

## Result Components

- `FinalPodium`
- `WinnerAnnouncement`
- `FinalScoreCard`
- `ConfettiEffect`
- `ReplayButton`

## Question Components

- `QuestionList`
- `QuestionForm`
- `QuestionCard`
- `CategoryFilter`
- `DeleteQuestionDialog`

---

# 12. UI/UX Design Guidelines

## 12.1 Design Direction

Konsep desain:

**Playful, Colorful, Educational, Modern, Gamified.**

Desain harus memiliki karakter game edukasi profesional yang menyenangkan untuk siswa sekolah dasar.

Hindari tampilan dashboard admin generik atau UI yang terlalu menyerupai template AI.

## 12.2 Visual Guidelines

- Warna cerah dan konsisten.
- Typography besar dan mudah dibaca.
- Rounded cards.
- Ilustrasi objek yang menarik.
- Animasi interaktif.
- Shadow yang halus.
- Hierarki visual yang jelas.
- Kontras warna yang baik.

## 12.3 Gameplay Screen

Prioritas visual:

1. Instruksi soal.
2. Timer.
3. Objek drag and drop.
4. Podium.
5. Informasi kelompok aktif.
6. Leaderboard.

Seluruh elemen harus mudah terlihat melalui proyektor kelas.

## 12.4 Final Result Screen

Final Podium harus menjadi fokus utama.

Gunakan:
- Trophy.
- Medals.
- Confetti.
- Animasi reveal.
- Warna berbeda untuk setiap peringkat.

Pastikan Juara 1 terlihat paling menonjol tanpa menghilangkan apresiasi kepada kelompok lainnya.

## 12.5 Responsive Design

Aplikasi harus mendukung:

- Desktop.
- Laptop.
- Tablet.

Prioritaskan pengalaman desktop dan laptop karena permainan akan ditampilkan melalui proyektor.

---

# 13. Security & Data Validation

Sistem harus memiliki perlindungan dasar.

1. Validasi seluruh request API menggunakan Zod.
2. Jangan mengekspos `correctSlot` ke client sebelum jawaban divalidasi.
3. Jangan mempercayai skor yang dikirim oleh client.
4. Perhitungan skor dilakukan di server.
5. Timer menggunakan timestamp server.
6. Cegah duplicate submission.
7. Cegah bonus speaking berulang.
8. Cegah perubahan jawaban setelah soal diselesaikan.
9. Validasi session ID.
10. Gunakan transaksi database untuk perubahan skor dan status soal.

Question Management harus dilindungi dengan akses guru/operator agar siswa tidak dapat mengubah atau menghapus soal.

---

# 14. Error Handling

Sistem harus menangani kondisi berikut:

- Soal tidak ditemukan.
- Soal tidak tersedia.
- Sesi permainan tidak ditemukan.
- Sesi sudah selesai.
- Timer sudah habis.
- Jawaban sudah pernah dikirim.
- Kelompok tidak memiliki giliran aktif.
- Speaking Bonus sudah diberikan.
- Database gagal diakses.
- Koneksi terputus.
- Refresh halaman saat permainan berlangsung.

Jika terjadi refresh, sistem harus memulihkan kondisi permainan terakhir dari database.

---

# 15. Acceptance Criteria

Aplikasi dianggap memenuhi kebutuhan apabila:

### Game Setup
- [ ] Guru dapat membuat sesi baru.
- [ ] Guru dapat mengubah nama kelompok.
- [ ] Guru dapat mengatur timer.
- [ ] Guru dapat mengatur jumlah soal.
- [ ] Guru dapat memasukkan anggota kelompok.

### Question Management
- [ ] Sistem dapat mengambil semua soal melalui API.
- [ ] Sistem dapat mengambil soal secara acak.
- [ ] Sistem dapat mengambil detail soal.
- [ ] Guru dapat membuat soal.
- [ ] Guru dapat mengedit soal.
- [ ] Guru dapat menghapus soal.
- [ ] Validasi data berjalan dengan benar.

### Gameplay
- [ ] Sistem dapat menjalankan pergantian kelompok otomatis.
- [ ] Drag and drop berfungsi.
- [ ] Validasi jawaban berjalan dengan benar.
- [ ] Timer berjalan sesuai konfigurasi.
- [ ] Animasi feedback muncul.
- [ ] Speaking Bonus berfungsi.
- [ ] Perwakilan berbeda digunakan untuk setiap soal.

### Leaderboard
- [ ] Skor dihitung secara akurat.
- [ ] Leaderboard diperbarui setelah soal selesai.
- [ ] Ranking berdasarkan skor tertinggi.

### Final Podium
- [ ] Sistem menampilkan Juara 1–4.
- [ ] Ranking dihitung secara otomatis.
- [ ] Tie breaker berfungsi.
- [ ] Total skor ditampilkan.
- [ ] Animasi kemenangan berjalan.
- [ ] Replay dapat membuat sesi baru.

### Reliability
- [ ] Data permainan tersimpan.
- [ ] Refresh tidak menghilangkan progres.
- [ ] API menangani error dengan benar.
- [ ] Tidak ada duplicate scoring.
- [ ] Tampilan responsif.

---

# 16. Development Roadmap

## Phase 1 — Project Foundation
- Setup Next.js.
- Setup TypeScript.
- Setup Tailwind CSS.
- Setup Prisma.
- Setup PostgreSQL.
- Membuat struktur folder.

## Phase 2 — Database & API
- Membuat database schema.
- Membuat Question API CRUD.
- Membuat Game API.
- Implementasi validasi Zod.
- Testing API.

## Phase 3 — Question Management
- Membuat halaman bank soal.
- Membuat form soal.
- Implementasi CRUD.
- Implementasi kategori.
- Implementasi random question.

## Phase 4 — Game Setup
- Membuat landing page.
- Membuat lobby.
- Membuat konfigurasi kelompok.
- Membuat sesi permainan.

## Phase 5 — Core Gameplay
- Implementasi turn-based relay.
- Implementasi drag and drop.
- Implementasi timer.
- Implementasi answer validation.
- Implementasi scoring.
- Implementasi speaking bonus.

## Phase 6 — Leaderboard & Final Podium
- Implementasi live leaderboard.
- Implementasi ranking.
- Implementasi final podium.
- Implementasi winner announcement.
- Implementasi replay.

## Phase 7 — Testing & Optimization
- Functional testing.
- API testing.
- Gameplay testing.
- Responsive testing.
- Error handling.
- Performance optimization.

---

# 17. Final Product Vision

Menghasilkan sebuah game edukasi berbasis web yang dapat digunakan secara langsung dalam kegiatan pembelajaran bahasa Inggris kelas 5 SD.

Aplikasi harus memiliki gameplay yang stabil, visual yang menarik, pengelolaan soal yang fleksibel, sistem skor yang akurat, serta pengalaman kompetisi yang menyenangkan.

**Core Product Priorities:**

1. Functional gameplay.
2. Reliable API and database.
3. Accurate scoring system.
4. Smooth drag and drop interaction.
5. Engaging leaderboard and final podium.
6. Child-friendly UI/UX.
7. Easy operation by teachers.

**Final Goal:** Membuat pembelajaran Superlative Adjectives menjadi pengalaman bermain yang interaktif, kolaboratif, dan kompetitif.