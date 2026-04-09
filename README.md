# 🚀 Autolamar Dealls

> **Modal pecut eay buat ente ente yang lagi mau coba apply apply** 💨

Bot auto-apply job di platform [Dealls](https://dealls.com). Tinggal isi `.env`, jalanin, tidur — bangun-bangun lamaran udah numpuk. Gak perlu klik satu-satu kayak jaman batu.

## ✨ Fitur

- 🔍 Auto search job berdasarkan keyword
- 📄 Auto pagination (crawl semua halaman)
- ✅ Auto filter job yang eligible (belum apply, bukan external link)
- 📝 Auto jawab pre-screening questions (radio, checkbox, shortText, longText, numeric)
- 🚀 Auto apply dengan data personal dari `.env`
- ⏱️ Delay antar apply biar gak kena rate limit
- 📊 Summary hasil apply di akhir

## 📁 Struktur Project

```
autolamar-dealls
├── src
│   ├── index.js                    # Entry point (CLI)
│   ├── config
│   │   └── config.js               # Load semua config dari .env
│   ├── services
│   │   ├── applicationService.js   # Orkestrasi auto-apply flow
│   │   └── deallsService.js        # API calls ke Dealls
│   └── utils
│       ├── helpers.js              # delay(), log()
│       └── preScreening.js         # Auto-jawab pre-screening questions
├── .env                            # Config kamu (JANGAN COMMIT)
├── .env.example                    # Template config
├── package.json
└── README.md
```

## 🛠️ Instalasi

```bash
git clone <repository-url>
cd autolamar-dealls
npm install
cp .env.example .env
```

## ⚙️ Cara Isi `.env`

### 1. Bearer Token

Login ke [dealls.com](https://dealls.com), buka DevTools (F12) → Network tab → cari request ke `api.sejutacita.id` → copy value `authorization` header (tanpa "Bearer ").

```
DEALLS_BEARER_TOKEN=eyJhbGciOiJIUzI1NiIs...
```

### 2. Job Search Settings

```
JOB_KEYWORDS=Software Engineer     # Keyword pencarian job
MAX_PAGES=3                        # Mau crawl berapa halaman (1 halaman = 18 job)
MAX_APPLY=10                       # Maksimal berapa job yang mau di-apply
DELAY_MS=3000                      # Jeda antar apply (ms), jangan terlalu cepet
```

### 3. Data Personal

```
PERSONAL_NAME=Nama Lengkap Kamu
PERSONAL_PHONE=6281234567890       # Format: 62 + no HP (tanpa +)
PERSONAL_UNIVERSITY=Nama Universitas
PERSONAL_MAJOR=Jurusan Kamu
PERSONAL_CITY_ID=272               # ID kota (lihat dari network tab pas isi form di Dealls)
SALARY_EXPECTATION=20000000        # Ekspektasi gaji (angka, tanpa titik)
CV_URL=https://cdn.sejutacita.id/xxx/your-cv.pdf   # URL CV kamu di Dealls
```

> 💡 **Cara dapet CV_URL**: Upload CV di Dealls, lalu inspect network request-nya, atau cek di profile Dealls kamu.

### 4. Portfolios (JSON Array)

Format JSON array. Setiap portfolio punya `type` dan `url`:

```
PORTFOLIOS=[{"type":"other","url":"https://github.com/username"},{"type":"other","url":"https://portfolio-kamu.com"}]
```

### 5. Work Experiences (JSON Array)

Ini bagian yang agak ribet. Cara dapetin datanya:

1. Buka Dealls → apply manual ke 1 job
2. Buka DevTools → Network tab
3. Klik "Apply" dan cari request POST ke `/apply`
4. Copy isi `workExperiences` dari request body-nya

Format:

```
WORK_EXPERIENCES=[{"id":"xxx","companyName":"PT Contoh","industryId":"xxx","industryName":"Technology","levelId":"xxx","levelName":"Junior","roleId":"xxx","roleName":"Software Engineer","startDate":"2024-01-01T00:00:00.000Z","endDate":null,"currentlyOccupied":true,"createdAt":"2026-01-01T00:00:00.000Z"}]
```

> 💡 **Tips**: Apply manual 1x dulu, terus copy-paste semua ID dari network request. Gak usah hafal, tinggal copy aja.

### 6. Pre-Screening Answers

Jawaban default buat pertanyaan pre-screening yang sering muncul:

```
PS_DOMICILE=Tangerang              # Domisili kamu
PS_WILLING_RELOCATE=Yes            # Bersedia relocate/WFO?
PS_NOTICE_PERIOD=Immediately       # Notice period (text)
PS_NOTICE_PERIOD_DAYS=0            # Notice period (angka, untuk pertanyaan numeric)
PS_CURRENT_SALARY=20000000         # Gaji saat ini
PS_EXPECTED_SALARY=20000000        # Gaji yang diharapkan
PS_GPA=3.90/4.00                   # IPK format: nilai/skala
PS_MARRIAGE_STATUS=Single          # Status: Single / Married / Engaged
PS_EARLIEST_START=Immediately      # Kapan bisa mulai?
PS_AMBITIOUS_LEVEL=8               # Skala ambisi 1-10
PS_ACHIEVEMENT=Ceritakan pencapaian terbesar kamu di sini.
PS_SMOKER=No                       # Perokok?
PS_LAYOFF=No                       # Pernah kena layoff?
PS_MERANTAU=Yes                    # Pernah merantau/ngekos?
PS_YEARS_EXPERIENCE=2              # Tahun pengalaman kerja
PS_DEFAULT_SHORT=Yes               # Jawaban default untuk shortText yang gak ke-match
PS_DEFAULT_LONG=Jawaban panjang default untuk longText yang gak ke-match.
```

> ⚠️ **GPA/IPK**: Harus format `nilai/skala` (contoh: `3.90/4.00`), bukan angka doang. Ini khusus Dealls.

## 🚀 Jalankan

```bash
npm start
```

Output:
```
════════════════════════════════════════════════════════════
  🤖 Autolamar Dealls - Auto Apply Jobs
════════════════════════════════════════════════════════════
[14.03.26] 🔍 Searching jobs with keyword: "Software Engineer"
[14.03.26] 📋 Max pages: 3 | Max apply: 10 | Delay: 3000ms
...
[14.04.07] 🏁 Auto-apply completed!
[14.04.07]    ✅ Successfully applied: 5
[14.04.07]    ❌ Failed: 2
[14.04.07]    ⏭️  Skipped: 2
════════════════════════════════════════════════════════════
```

## ⚠️ Disclaimer

- Tool ini untuk keperluan pribadi. Gunakan dengan bijak.
- Jangan spam apply ke ratusan job sekaligus. Ntar akun kamu di-ban.
- Bearer token ada masa expired. Kalau error 401, login ulang dan update token.
- Beberapa job punya validasi pre-screening yang ketat. Kalau gagal, tinggal apply manual.

## 📝 License

MIT