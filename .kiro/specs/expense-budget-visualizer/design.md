# Design — Expense & Budget Visualizer

**Versi:** 2.0  
**Tanggal:** 28 November 2026  
**Proyek:** `CodingCamp-23November26-ReiRaidan`  
**Status:** Siap untuk persetujuan implementasi

> **Catatan Referensi:** Repository contoh (`yamaroni/CodingCamp-23November26-yamaroni`) dan situs referensi visual (`statistics.reltroner.com`) tidak dapat diinspeksi langsung melalui alat pencarian yang tersedia. Desain berikut menerapkan prinsip data-first yang ditentukan pengguna serta ketentuan `Brief_SEFC_Expense & Budget Visualizer.md`.

---

## 1. Struktur File & Aset

```text
CodingCamp-23November26-ReiRaidan/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── .kiro/
    └── specs/
        └── expense-budget-visualizer/
            ├── requirements.md
            ├── design.md
            └── tasks.md
```

- Semua path aset lokal wajib relatif (`css/style.css`, `js/app.js`) agar tetap berjalan di subdirektori GitHub Pages (`https://<user>.github.io/<repo>/`).
- Hanya ada 1 file CSS lokal (`css/style.css`) dan 1 file JavaScript lokal (`js/app.js`), tanpa build step, package manager, atau framework.
- **Chart.js CDN:** Dimuat melalui tag `<script>` di akhir `<body>` tepat sebelum `<script src="js/app.js"></script>` menggunakan build UMD Chart.js v4.x dari CDN publik (mis. jsDelivr). Nomor versi spesifik diverifikasi ketersediaannya secara langsung saat implementasi — tidak ditebak pada dokumen desain.
- **Script inline di `<head>`:** Hanya 1 blok kecil untuk membaca `ebv_theme` dan menyetel `data-theme` pada `<html>` sebelum paint pertama. Seluruh logika aplikasi lain berada di `js/app.js`.

---

## 2. Layout Halaman & Prinsip Visual

### 2.1 Urutan Bagian di DOM

```text
<head>
  <script>/* inisialisasi tema sebelum paint */</script>
</head>
<body>
  <header>
    <h1>Expense & Budget Visualizer</h1>
    <button id="theme-toggle" type="button">...</button>
  </header>

  <main>
    <!-- Banner peringatan storage (muncul hanya jika storage error / data rusak) -->
    <div id="storage-banner" class="storage-banner" role="alert" hidden>...</div>

    <!-- 1. Angka utama paling menonjol -->
    <section id="balance-section">
      Total Balance + nominal Rupiah + "Total pengeluaran seluruh transaksi"
    </section>

    <!-- 2. Batas bulanan & status peringatan -->
    <section id="limit-section">
      Input batas bulanan + status / peringatan non-warna
    </section>

    <!-- 3. Ringkasan periode bulanan -->
    <section id="summary-section">
      Pemilih Bulan & Tahun + total bulan + rincian per kategori
    </section>

    <!-- 4. Grid 2 kolom pada >= 640px: Form & Pie Chart -->
    <div class="entry-visual-grid">
      <section id="form-section">Form Tambah Transaksi (3 field)</section>
      <section id="chart-section">Pie Chart ("Seluruh transaksi") + Legenda HTML</section>
    </div>

    <!-- 5. Penambahan kategori custom -->
    <section id="category-section">Input kategori baru + daftar kategori</section>

    <!-- 6. Daftar seluruh transaksi -->
    <section id="transactions-section">Kontrol Sorting + area scroll daftar transaksi</section>
  </main>

  <footer>Expense & Budget Visualizer</footer>
</body>
```

### 2.2 Responsivitas Mobile-First

| Breakpoint | Aturan Layout |
|---|---|
| `≥ 320 px` (default) | Satu kolom vertikal untuk seluruh section; padding ringkas (`1rem`), tombol mudah disentuh (`min-height: 44px`), tanpa overflow horizontal (`overflow-x` bersih, teks panjang dibungkus dengan `overflow-wrap: anywhere`) |
| `≥ 640 px` | `.entry-visual-grid` menjadi `display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;` sehingga Form dan Chart berdampingan |
| `≥ 1024 px` | `<header>`, `<main>`, dan `<footer>` dibatasi `max-width: 960px` dan dipusatkan (`margin-inline: auto`) |

### 2.3 Tipografi & Token Warna

- **Tipografi:** `font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;`, ukuran dasar `1rem`, `line-height: 1.5`. Total Balance berukuran `clamp(2rem, 6vw, 2.75rem)` dengan `font-weight: 700` dan `font-variant-numeric: tabular-nums`.
- **Token Warna CSS** (didefinisikan di `:root` untuk light mode dan `[data-theme="dark"]` untuk dark mode):

| Token | Light | Dark | Penggunaan |
|---|---|---|---|
| `--color-bg` | `#f6f7f9` | `#111317` | Latar halaman |
| `--color-surface` | `#ffffff` | `#1b1f26` | Latar panel/kartu & border irisan chart |
| `--color-surface-alt` | `#eef1f5` | `#252b34` | Latar chip, baris halus, input disabled |
| `--color-text-primary` | `#16191f` | `#f1f3f5` | Teks utama & angka |
| `--color-text-secondary` | `#4f5968` | `#adb6c4` | Label sekunder & keterangan |
| `--color-border` | `#d4dae3` | `#343c49` | Garis tepi panel & input |
| `--color-accent` | `#1d4ed8` | `#60a5fa` | Tombol utama & penekanan |
| `--color-accent-hover` | `#1e40af` | `#93c5fd` | Hover tombol utama |
| `--color-accent-text` | `#ffffff` | `#0f172a` | Teks di atas warna aksen |
| `--color-danger` | `#b91c1c` | `#f87171` | Error validasi & tombol hapus |
| `--color-warning-bg` | `#fef3c7` | `#3b2a06` | Latar banner peringatan |
| `--color-warning-text` | `#78350f` | `#fde68a` | Teks banner peringatan |
| `--color-warning-border` | `#d97706` | `#f59e0b` | Border banner peringatan |
| `--color-ok-bg` | `#ecfdf5` | `#0b2e22` | Latar status limit aman |
| `--color-ok-text` | `#065f46` | `#6ee7b7` | Teks status limit aman |
| `--color-focus` | `#1d4ed8` | `#93c5fd` | Outline `:focus-visible` |

> **Target Kontras:** Pasangan warna di atas dirancang menargetkan kontras WCAG AA (≥ 4.5:1 teks normal) di kedua tema dan wajib diuji secara manual pada tahap QA (tidak diklaim lulus sebelum pengujian).

- **Palet Warna Irisan Chart:** Array 8 warna kategorikal di `js/app.js`: `['#2563eb', '#d97706', '#059669', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#65a30d']`, diindeks siklis (`index % palette.length`) sesuai urutan kategori.

---

## 3. State Aplikasi & Skema Local Storage

### 3.1 State In-Memory (`js/app.js`)

```js
const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Fun'];

const state = {
  transactions: [],          // Array<Transaction>, urutan kronologis tambah
  customCategories: [],      // Array<string>, hanya kategori tambahan pengguna
  spendingLimit: null,       // number | null
  selectedMonthKey: '',      // "YYYY-MM", diinisialisasi ke bulan/tahun lokal saat ini
  sortOption: 'default',     // 'default' | 'amount-asc' | 'amount-desc' | 'category-az' | 'category-za'
  storageAvailable: true,    // false jika localStorage tidak dapat diakses
  corruptedKeys: new Set(),  // kunci yang rusak/tidak valid saat baca; tidak ditimpa diam-diam
  saveFailed: false,         // true jika setItem terakhir gagal
  storageMessages: []        // daftar pesan peringatan untuk #storage-banner
};
```

### 3.2 Skema Objek Transaksi

```js
{
  id: 'uuid-atau-fallback-unik', // crypto.randomUUID() atau fallback timestamp+random
  name: 'Makan siang',           // string hasil .trim()
  amount: 35000,                 // bilangan bulat positif aman JS
  category: 'Food',              // string persis sesuai nama kategori tersimpan
  date: '2026-11-28'             // string YYYY-MM-DD dari tanggal lokal perangkat
}
```

### 3.3 Kunci Local Storage

| Kunci | Format Tersimpan | Isi |
|---|---|---|
| `ebv_transactions` | JSON Array string | Daftar objek transaksi |
| `ebv_custom_categories` | JSON Array string | Daftar nama kategori custom saja (`DEFAULT_CATEGORIES` selalu digabung di memori) |
| `ebv_spending_limit` | String digit bilangan bulat positif (mis. `"500000"`) | Nilai limit bulanan tunggal; kunci tidak ada jika belum diset |
| `ebv_theme` | String mentah `"light"` atau `"dark"` | Preferensi tema; tidak dibungkus JSON |

### 3.4 Ketahanan Data & Kegagalan Storage

Pendekatan sederhana tanpa menimpa data rusak secara diam-diam:

1. **Cek akses Local Storage:** Setiap `getItem`/`setItem`/`removeItem` dibungkus `try/catch`. Jika `localStorage` melempar exception saat init, set `state.storageAvailable = false` dan tampilkan `#storage-banner` bahwa penyimpanan browser tidak tersedia sehingga perubahan hanya tersimpan sementara di memori hingga refresh.
2. **Validasi saat membaca (`init`):**
   - `ebv_transactions`:
     - `null` → `transactions = []`, tanpa peringatan.
     - `JSON.parse` gagal atau hasil bukan `Array` → `transactions = []`, tandai `corruptedKeys.add('ebv_transactions')`, tampilkan peringatan.
     - `Array` valid → validasi setiap elemen: objek non-null, `id` string non-kosong, `name` string non-kosong setelah trim, `amount` bilangan bulat positif aman (`typeof === 'number' && Number.isSafeInteger(amount) && amount > 0`), `category` string non-kosong setelah trim, `date` cocok `/^\d{4}-\d{2}-\d{2}$/` dan valid secara kalender. Elemen valid dimuat; jika ada minimal 1 elemen tidak valid yang dibuang, tandai `corruptedKeys.add('ebv_transactions')` dan tampilkan peringatan.
   - `ebv_custom_categories`:
     - `null` → `customCategories = []`.
     - `JSON.parse` gagal atau bukan `Array` → `customCategories = []`, tandai `corruptedKeys.add('ebv_custom_categories')`, tampilkan peringatan.
     - `Array` valid → terima string non-kosong setelah trim yang belum duplikat (case-insensitive) terhadap `DEFAULT_CATEGORIES` maupun entri sebelumnya. Jika ada item tidak valid/duplikat yang dibuang, tandai `corruptedKeys.add('ebv_custom_categories')` dan tampilkan peringatan.
   - `ebv_spending_limit`:
     - `null` → `spendingLimit = null`.
     - String ada tetapi `parsePositiveSafeInt(raw) === null` → `spendingLimit = null`, tandai `corruptedKeys.add('ebv_spending_limit')`, tampilkan peringatan.
   - `ebv_theme`:
     - Ditangani script inline `<head>`. Nilai selain `"light"` atau `"dark"` diabaikan dan fallback ke `prefers-color-scheme`, lalu `"light"`.
3. **Proteksi anti-overwrite diam-diam:**
   - Fungsi `saveKey(key, rawString)` memeriksa `state.corruptedKeys.has(key)`. Jika `true`, penulisan ke Local Storage **dilewati** agar data lama yang rusak tidak tertimpa secara diam-diam; data tetap diperbarui di memori dan banner peringatan tetap tampil memberi tahu perubahan bisa hilang saat refresh.
   - Banner `#storage-banner` menyertakan satu tombol eksplisit **"Reset penyimpanan rusak & simpan data sesi ini"** yang hanya muncul ketika `corruptedKeys.size > 0`. Hanya jika pengguna mengklik tombol tersebut, kunci yang rusak dibersihkan dari `corruptedKeys` lalu state memori saat ini disimpan ke Local Storage.
4. **Kegagalan saat menyimpan (`setItem` error / quota penuh):**
   - Set `state.saveFailed = true`, tampilkan pesan di `#storage-banner` ("Penyimpanan ke browser gagal; perubahan tetap tampil di sesi ini namun bisa hilang saat refresh"), dan biarkan aplikasi tetap berjalan di memori.

---

## 4. Tanggal Lokal, Format Nominal, dan Validasi

### 4.1 Tanggal Lokal

```js
function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCurrentMonthKey(date = new Date()) {
  return getLocalDateString(date).slice(0, 7); // "YYYY-MM"
}
```

Tidak menggunakan `toISOString()` (berbasis UTC) maupun `toLocaleDateString()` (bergantung implementasi locale browser).

### 4.2 Formatter Mata Uang & Persentase

```js
const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});
```

### 4.3 Validasi Input Nominal (`Amount` & `Spending Limit`)

Kedua input menggunakan `<input type="text" inputmode="numeric" autocomplete="off">` agar string mentah selalu diteruskan utuh ke JavaScript tanpa normalisasi antar-browser.

```js
function parsePositiveSafeInt(rawValue) {
  const trimmed = String(rawValue).trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
```

- `" 5 "` → diterima sebagai `5`.
- `""`, `"   "`, `"0"`, `"01"`, `"-5"`, `"1.5"`, `"1.0"`, `"1e3"`, `"0x10"`, `"abc"`, `"9007199254740993"` → semuanya ditolak (`null`).
- `parseInt` dan `parseFloat` tidak digunakan untuk validasi.

### 4.4 Ringkasan Aturan Validasi & Pesan Error

| Konteks | Field | Aturan | Pesan Error |
|---|---|---|---|
| Transaksi | Item Name | `.trim().length > 0` | `Nama item wajib diisi.` |
| Transaksi | Amount | `parsePositiveSafeInt(val) !== null` | `Masukkan bilangan bulat positif yang valid (contoh: 25000).` |
| Transaksi | Category | Termasuk dalam `getAllCategories()` | `Pilih kategori yang tersedia.` |
| Kategori | Nama kategori baru | `.trim().length > 0` | `Nama kategori tidak boleh kosong.` |
| Kategori | Nama kategori baru | Tidak duplikat case-insensitive terhadap `getAllCategories()` | `Kategori "<nama yang sudah ada>" sudah tersedia.` |
| Limit | Batas bulanan | `parsePositiveSafeInt(val) !== null` | `Masukkan batas berupa bilangan bulat positif yang valid.` |

Setiap pesan error dirender pada `<p id="...-error" class="error-msg" aria-live="polite">` dengan ikon teks `✕`, dihubungkan ke input via `aria-describedby`, menandai input dengan `aria-invalid="true"`, dan dibersihkan segera saat event `input` atau `change` pada field terkait.

---

## 5. Alur Fitur & Pembaruan UI

### 5.1 Inisialisasi

1. **`<head>` inline script:** Baca `localStorage.getItem('ebv_theme')` dalam `try/catch`; jika `"light"` atau `"dark"`, set `document.documentElement.dataset.theme`; jika tidak, cek `window.matchMedia('(prefers-color-scheme: dark)').matches` lalu fallback `"light"`.
2. **`DOMContentLoaded` (`js/app.js`):**
   - Muat & validasi `ebv_transactions`, `ebv_custom_categories`, `ebv_spending_limit`.
   - Set `state.selectedMonthKey = getCurrentMonthKey()`.
   - Render semua komponen: `#storage-banner`, `#theme-toggle` label/ikon, Total Balance, dropdown & daftar kategori, pemilih bulan/tahun, Monthly Summary, Spending Limit, Pie Chart + HTML Legend, dan Daftar Transaksi.
   - Pasang seluruh event listener.

### 5.2 Matriks Pembaruan per Aksi Pengguna

| Aksi | Penyimpanan | Komponen yang Diperbarui | Tidak Diperbarui |
|---|---|---|---|
| **Tambah Transaksi** | `saveKey('ebv_transactions', ...)` | Total Balance, Pie Chart + Legend, Daftar Transaksi (pakai `sortOption` aktif), Year Options, Monthly Summary, Spending Limit Status; reset form & fokus ke `#item-name` | Daftar kategori, tema |
| **Hapus Transaksi** | `saveKey('ebv_transactions', ...)` | Total Balance, Pie Chart + Legend, Daftar Transaksi, Year Options (reset ke bulan/tahun saat ini jika tahun terpilih hilang), Monthly Summary, Spending Limit Status | Daftar kategori, tema |
| **Tambah Kategori Custom** | `saveKey('ebv_custom_categories', ...)` | Dropdown `#item-category`, `#category-list`; kosongkan input & fokus kembali ke input kategori | Total Balance, Chart, Summary, Limit, Daftar Transaksi |
| **Ubah Sorting** | Tidak ada penulisan storage | `#transaction-list` saja (menyortir salinan `[...state.transactions]`) | Urutan `state.transactions`, Local Storage, Total Balance, Chart, Summary, Limit |
| **Ubah Bulan / Tahun** | Tidak ada penulisan storage | `state.selectedMonthKey`, Monthly Summary, Spending Limit Status | Total Balance, Pie Chart + Legend, Daftar Transaksi |
| **Simpan Spending Limit** | `saveKey('ebv_spending_limit', String(limit))` | Tampilan limit tersimpan, Spending Limit Status | Total Balance, Chart, Summary, Daftar Transaksi |
| **Toggle Tema** | `saveKey('ebv_theme', nextTheme)` | `html[data-theme]`, teks/ikon/`aria-label` `#theme-toggle`, warna border & tooltip Chart.js (`chart.update()`) | Data transaksi, perhitungan nominal |

### 5.3 Logika Perhitungan Inti

- **Total Balance:** `state.transactions.reduce((sum, tx) => sum + tx.amount, 0)`.
- **Aggregasi Kategori (dipakai Pie Chart & Monthly Summary):** Fungsi helper `groupTotalsByCategory(list)` memakai `Map` (menjaga urutan kategori konsisten dan aman di semua browser modern).
- **Monthly Summary:** Filter `state.transactions.filter(tx => tx.date.startsWith(state.selectedMonthKey))`, hitung `monthTotal` dan `groupTotalsByCategory(monthTx)`.
- **Year Options:** Gabungan unik tahun dari semua `tx.date.slice(0, 4)` ditambah tahun lokal saat ini, diurutkan descending. Jika tahun dari `state.selectedMonthKey` tidak ada di daftar tersebut setelah penghapusan transaksi, reset `state.selectedMonthKey = getCurrentMonthKey()`.
- **Spending Limit:** `const isOverLimit = state.spendingLimit !== null && monthTotal > state.spendingLimit;`. Jika `monthTotal === state.spendingLimit`, `isOverLimit` bernilai `false`.
- **Sorting:** Salin array `[...state.transactions]`:
  - `'default'` → `.reverse()` (terbaru di atas)
  - `'amount-asc'` → `.sort((a, b) => a.amount - b.amount)`
  - `'amount-desc'` → `.sort((a, b) => b.amount - a.amount)`
  - `'category-az'` → `.sort((a, b) => a.category.localeCompare(b.category, 'id-ID'))`
  - `'category-za'` → `.sort((a, b) => b.category.localeCompare(a.category, 'id-ID'))`

---

## 6. Pie Chart, Legenda HTML, dan CDN Fallback

1. **Sumber Data:** Seluruh `state.transactions` (judul panel memuat keterangan **"Seluruh transaksi"**).
2. **Konfigurasi Chart.js:**
   - Tipe `'pie'` pada `<canvas id="expense-chart">`.
   - Legenda bawaan Chart.js dimatikan (`plugins.legend.display = false`) karena legenda dirender di HTML.
   - Warna border irisan membaca `--color-surface` dan warna tooltip membaca `--color-surface`, `--color-text-primary`, `--color-border` melalui `getComputedStyle(document.documentElement)`.
   - Saat tema berubah dan `chartInstance` aktif, perbarui warna border & tooltip lalu panggil `chartInstance.update()`.
3. **Legenda HTML (`<ul id="chart-legend">`):**
   - Setiap `<li>` menampilkan kotak warna swatch (`aria-hidden="true"`), nama kategori, dan persentase (`percentFormatter.format((catTotal / totalBalance) * 100) + '%'`).
   - Persentase selalu dihitung terhadap `totalBalance` seluruh transaksi.
4. **Empty State Chart:**
   - Jika `state.transactions.length === 0`: hancurkan/sembunyikan canvas (`hidden = true`), kosongkan `#chart-legend`, dan tampilkan `#chart-empty` ("Belum ada data pengeluaran untuk ditampilkan.").
5. **Fallback saat CDN Gagal:**
   - Cek `typeof window.Chart === 'function'`.
   - Jika `false` dan ada transaksi: sembunyikan `<canvas>`, tampilkan `#chart-fallback` ("Grafik tidak dapat dimuat. Ringkasan proporsi kategori tetap tersedia di bawah."), dan tetap render `#chart-legend` secara normal. Fitur lain tidak terdampak.

---

## 7. Aksesibilitas & Empty States

### 7.1 Aksesibilitas

- Semua `<input>` dan `<select>` memiliki `<label for="...">` eksplisit.
- Form menggunakan `novalidate` agar validasi dan pesan error terstruktur sepenuhnya dikontrol JS dan terhubung melalui `aria-describedby` + `aria-invalid`.
- Navigasi keyboard: seluruh kontrol menggunakan elemen HTML native (`<button>`, `<input>`, `<select>`, `<form>`), urutan tab mengikuti urutan visual DOM, dan setiap elemen interaktif menampilkan outline jelas pada `:focus-visible`.
- Indikator status non-warna:
  - Limit terlampaui: ikon `⚠` + teks `"Batas bulanan terlampaui"` + nominal pengeluaran vs batas.
  - Limit aman: ikon `✓` + teks `"Pengeluaran masih dalam batas"` (termasuk saat sama dengan batas).
  - Error validasi: ikon `✕` + pesan teks spesifik.
  - Tombol hapus transaksi: ikon `✕` dengan `aria-label="Hapus transaksi <nama item>"`.
  - Tombol tema: menampilkan ikon + teks singkat aksi berikutnya (mis. `🌙 Mode Gelap` saat light mode aktif, `☀️ Mode Terang` saat dark mode aktif) beserta `aria-label` yang selaras.

### 7.2 Empty States (Tanpa Transaksi Contoh)

| Area | Kondisi | Pesan |
|---|---|---|
| Daftar Transaksi | `transactions.length === 0` | `Belum ada transaksi. Tambahkan pengeluaran pertama Anda pada formulir di atas.` |
| Pie Chart | `transactions.length === 0` | `Belum ada data pengeluaran untuk ditampilkan.` |
| Monthly Summary | Tidak ada transaksi pada bulan/tahun terpilih | `Belum ada pengeluaran pada <Nama Bulan> <Tahun>.` |
| Spending Limit | `spendingLimit === null` | `Batas pengeluaran bulanan belum ditetapkan. Masukkan nominal di atas untuk mulai memantau.` |
