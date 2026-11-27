# Tasks — Expense & Budget Visualizer

**Versi:** 2.0  
**Tanggal:** 28 November 2026  
**Proyek:** `CodingCamp-23November26-ReiRaidan`  
**Status:** Siap untuk persetujuan implementasi

> **Aturan eksekusi checklist:**
> - Kerjakan berurutan dari Tahap 1 hingga Tahap 8.
> - Semua checkbox dibiarkan kosong hingga implementasi dan verifikasi benar-benar dijalankan.
> - Daftar QA pada Tahap 4 adalah **rencana pengujian yang tersedia**, bukan pernyataan bahwa pengujian sudah lulus.

---

## Tahap 1 — Fondasi HTML, CSS, dan JavaScript

- [ ] **T-01 · Markup `index.html` & referensi aset**  
  Buat `index.html` di root dengan struktur semantik lengkap (header + `#theme-toggle`, `#storage-banner`, Total Balance dengan subtitle `"Total pengeluaran seluruh transaksi"`, Spending Limit, Monthly Summary, Form Tambah Transaksi 3 field, Pie Chart dengan keterangan `"Seluruh transaksi"` + `#chart-legend`, Kelola Kategori, Daftar Transaksi + kontrol sorting, footer). Pastikan semua `<input>` dan `<select>` memiliki `<label for>` eksplisit dan `aria-describedby` untuk error; input Amount dan Spending Limit menggunakan `type="text"` dan `inputmode="numeric"`. Tautkan `css/style.css` dan `js/app.js` dengan path relatif. Verifikasi terlebih dahulu versi spesifik Chart.js v4.x UMD yang tersedia di CDN lalu pin versi tersebut di `index.html`.  
  - **Ref:** TC-01, TC-04, TC-05, F-01-AC-01, F-01-AC-04, F-03-AC-01, F-04-AC-01, C-04-AC-02, NFR-04; design.md §1, §2.1, §4.3.  
  - **Hasil diharapkan:** Halaman terbuka tanpa error struktur HTML, seluruh kontrol punya label eksplisit, path lokal relatif, dan URL CDN Chart.js memakai versi numerik spesifik terverifikasi.

- [ ] **T-02 · Script inline penerapan tema sebelum paint**  
  Tambahkan 1 script inline kecil di `<head>` pada `index.html` untuk membaca `ebv_theme` dalam `try/catch`; jika `"light"` atau `"dark"`, terapkan ke `document.documentElement.dataset.theme`, selain itu fallback ke `prefers-color-scheme`, lalu `"light"`.  
  - **Ref:** TC-05, C-05-AC-02, C-05-AC-03; design.md §5.1.  
  - **Hasil diharapkan:** Tema tersimpan atau preferensi sistem langsung diterapkan pada `<html>` sebelum paint pertama tanpa flash tema.

- [ ] **T-03 · Styling mobile-first, tema, dan aksesibilitas di `css/style.css`**  
  Buat `css/style.css` dengan token warna light (`:root`) dan dark (`[data-theme="dark"]`), tipografi `system-ui`, hierarki data-first (Total Balance paling menonjol), layout mobile-first mulai lebar 320 px (1 kolom `< 640px`, 2 kolom Form + Chart `≥ 640px`, `max-width: 960px` pada `≥ 1024px`), gaya `:focus-visible`, tampilan status/error non-warna, dan kontainer scrollable untuk daftar transaksi.  
  - **Ref:** TC-01, TC-04, F-02-AC-01, F-03-AC-01, C-05-AC-04, NFR-01, NFR-03, NFR-04; design.md §2.2, §2.3.  
  - **Hasil diharapkan:** Tampilan rapi dan bebas overflow horizontal sejak lebar 320 px hingga desktop pada kedua tema, dengan fokus keyboard terlihat jelas.

- [ ] **T-04 · Fondasi state, helper tanggal/nominal, dan ketahanan Local Storage di `js/app.js`**  
  Buat `js/app.js` berisi `DEFAULT_CATEGORIES`, objek `state`, formatter tunggal `rupiahFormatter` (`Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 })`), `percentFormatter`, `getLocalDateString()`, `getCurrentMonthKey()`, `parsePositiveSafeInt()` (trim + `/^[1-9]\d*$/` + `Number.isSafeInteger`, tanpa `parseInt`/`parseFloat`), serta fungsi baca/validasi/simpan Local Storage yang menangani storage tidak tersedia, JSON rusak, struktur/nilai tidak valid, kegagalan `setItem`, proteksi anti-overwrite diam-diam via `corruptedKeys`, dan banner peringatan `#storage-banner` dengan tombol reset eksplisit.  
  - **Ref:** TC-02, F-01-AC-04, F-01-AC-05, F-03-AC-04, C-02-AC-02, NFR-05; design.md §3, §4.  
  - **Hasil diharapkan:** Aplikasi dapat diinisialisasi aman baik saat storage kosong, valid, rusak, maupun tidak tersedia tanpa menimpa data rusak secara diam-diam.

---

## Tahap 2 — MVP

- [ ] **T-05 · Form tambah transaksi & validasi 3 field**  
  Implementasikan pengisian dropdown kategori (`[...DEFAULT_CATEGORIES, ...customCategories]`), validasi form (`novalidate`) untuk Item Name (non-kosong setelah trim), Amount (`parsePositiveSafeInt`), dan Category (ada di daftar kategori), penghubungan pesan error per field (`aria-describedby`, `aria-invalid`, hilang saat input berubah), serta submit yang menambah transaksi dengan `id` unik dan `date` dari `getLocalDateString()`, menyimpan ke `ebv_transactions`, mereset form, dan mengembalikan fokus ke Item Name.  
  - **Ref:** F-01-AC-01 s.d. F-01-AC-06, NFR-04; design.md §3.2, §4.3, §4.4, §5.2.  
  - **Hasil diharapkan:** Input valid menambah tepat 1 transaksi bertanggal lokal hari ini dan mereset form; input tidak valid ditolak dengan pesan error jelas per field.

- [ ] **T-06 · Daftar transaksi scrollable, empty state, dan hapus transaksi**  
  Implementasikan `renderTransactionList()` yang menampilkan seluruh transaksi (nama, nominal terformat Rupiah, kategori, dan tombol hapus dengan `aria-label` spesifik nama item), menampilkan empty state deskriptif bila kosong tanpa data contoh, serta menangani hapus 1 transaksi via delegasi event pada `#transaction-list` lalu menyinkronkan storage dan seluruh komponen terdampak.  
  - **Ref:** F-02-AC-01 s.d. F-02-AC-04, F-03-AC-04, NFR-04; design.md §5.2, §7.2.  
  - **Hasil diharapkan:** Seluruh transaksi tampil dalam area scrollable, penghapusan hanya menghapus item yang dipilih, dan empty state muncul otomatis saat daftar kosong.

- [ ] **T-07 · Total Balance**  
  Implementasikan `renderTotalBalance()` yang menjumlahkan seluruh `amount` dari `state.transactions`, menampilkannya dengan `rupiahFormatter` di `#total-balance`, serta memastikan pemanggilan hanya terjadi saat inisialisasi, tambah transaksi, dan hapus transaksi (tidak berubah oleh pemilih bulan maupun sorting).  
  - **Ref:** F-03-AC-01 s.d. F-03-AC-04; design.md §5.2, §5.3.  
  - **Hasil diharapkan:** Total Balance menampilkan akumulasi seluruh pengeluaran secara akurat dan langsung terbarui saat transaksi berubah.

- [ ] **T-08 · Pie Chart, legenda HTML, tema chart, dan CDN fallback**  
  Implementasikan pengelompokan total kategori dengan `Map` untuk seluruh transaksi (`"Seluruh transaksi"`), render pie chart Chart.js dengan legenda bawaan dimatikan (`plugins.legend.display = false`), render legenda HTML `#chart-legend` berisi swatch + nama kategori + persentase, empty state jika transaksi kosong, pembaruan warna border/tooltip saat tema berubah, dan penanganan jika `typeof window.Chart !== 'function'` (tampilkan pesan singkat sementara legenda HTML tetap tampil dan fitur lain tetap normal).  
  - **Ref:** F-04-AC-01 s.d. F-04-AC-06; design.md §2.3, §6.  
  - **Hasil diharapkan:** Chart dan legenda HTML selalu sinkron dengan seluruh transaksi, terbaca di kedua tema, dan tetap menampilkan ringkasan teks jika CDN gagal.

---

## Tahap 3 — Kelima Optional Challenge

- [ ] **T-09 · Challenge 1: Custom Categories**  
  Implementasikan form/kontrol tambah kategori baru: validasi tidak kosong setelah trim dan tidak duplikat secara case-insensitive terhadap kategori bawaan maupun custom (tampilkan pesan error yang menyebut kategori yang sudah ada), simpan ke `ebv_custom_categories`, perbarui dropdown form transaksi dan daftar kategori tanpa menyediakan fitur edit/hapus kategori.  
  - **Ref:** C-01-AC-01 s.d. C-01-AC-04, NFR-04; design.md §3.3, §4.4, §5.2.  
  - **Hasil diharapkan:** Kategori baru langsung muncul di dropdown tanpa reload, persisten setelah refresh, dan duplikat/kosong ditolak.

- [ ] **T-10 · Challenge 2: Monthly Summary**  
  Implementasikan pemilih bulan dan tahun (default bulan & tahun lokal saat ini), fungsi `renderYearOptions()` (tahun transaksi unik + tahun saat ini, descending; reset ke periode saat ini bila tahun terpilih hilang setelah hapus transaksi), serta `renderMonthlySummary()` yang memfilter `tx.date.startsWith(selectedMonthKey)` untuk menampilkan total bulanan dan rincian per kategori (atau empty state) tanpa mengubah Total Balance, pie chart utama, atau daftar transaksi.  
  - **Ref:** C-02-AC-01 s.d. C-02-AC-05; design.md §5.2, §5.3, §7.2.  
  - **Hasil diharapkan:** Mengganti bulan/tahun menampilkan ringkasan tepat untuk periode tersebut berdasarkan tanggal lokal dan memicu evaluasi ulang Spending Limit saja.

- [ ] **T-11 · Challenge 3: Sorting**  
  Implementasikan event listener `#sort-select` dengan opsi Default (terbaru di atas), Nominal ↑, Nominal ↓, Kategori A–Z, dan Kategori Z–A yang mengurutkan salinan `[...state.transactions]` dan hanya merender ulang `#transaction-list` tanpa menulis ke Local Storage dan tanpa mengubah Total Balance, pie chart, atau Monthly Summary.  
  - **Ref:** C-03-AC-01 s.d. C-03-AC-03; design.md §5.2, §5.3.  
  - **Hasil diharapkan:** Urutan tampilan daftar langsung berubah sesuai opsi yang dipilih dan tetap aktif saat transaksi ditambah/dihapus, sementara urutan data di storage tetap utuh.

- [ ] **T-12 · Challenge 4: Spending Limit**  
  Implementasikan input & simpan limit bulanan menggunakan `parsePositiveSafeInt()`, penyimpanan ke `ebv_spending_limit` sebagai string angka, serta `renderSpendingLimitStatus()` yang membandingkan `monthTotal` periode terpilih terhadap limit tunggal: tampilkan petunjuk saat belum diset, status aman (`✓`) saat `monthTotal <= limit` (termasuk saat tepat sama), dan peringatan non-warna (`⚠` + teks eksplisit) hanya saat `monthTotal > limit`; evaluasi ulang setiap kali transaksi, periode bulan/tahun, atau limit berubah.  
  - **Ref:** C-04-AC-01 s.d. C-04-AC-05, NFR-04; design.md §4.3, §5.2, §5.3, §7.1.  
  - **Hasil diharapkan:** Satu limit tersimpan persisten dan memicu peringatan secara akurat hanya ketika pengeluaran bulan terpilih melampaui batas.

- [ ] **T-13 · Challenge 5: Dark / Light Mode**  
  Implementasikan sinkronisasi label/ikon/`aria-label` tombol `#theme-toggle` saat init sesuai `data-theme` aktif, handler toggle yang memperbarui `html[data-theme]`, menyimpan string mentah `"light"`/`"dark"` ke `ebv_theme`, memperbarui keterangan tombol, serta memperbarui warna border/tooltip Chart.js.  
  - **Ref:** C-05-AC-01 s.d. C-05-AC-04, F-04-AC-05; design.md §2.3, §5.1, §5.2, §6.  
  - **Hasil diharapkan:** Toggle tema bekerja mulus di seluruh komponen dan chart, serta pilihan bertahan setelah refresh tanpa flash.

---

## Tahap 4 — Integrasi dan QA Manual (Rencana Pengujian)

- [ ] **T-14 · Audit integrasi alur event & konsistensi UI**  
  Periksa seluruh alur pembaruan komponen (design.md §5.2), pastikan tidak ada update yang terlewat atau berlebih, tidak ada data contoh tersimpan otomatis, serta seluruh label, empty state, dan pesan error konsisten.  
  - **Ref:** NFR-01, NFR-02, NFR-03; design.md §5.2, §7.  
  - **Hasil diharapkan:** Seluruh fitur terintegrasi bersih tanpa error konsol.

- [ ] **QA-01 · Validasi input nominal & kategori duplikat**  
  Uji langsung via UI pada field Amount dan Spending Limit: `" 5 "` diterima sebagai `5`; sedangkan `""`, `"   "`, `"0"`, `"-10"`, `"1.5"`, `"1.0"`, `"1e3"`, `"0x10"`, `"abc"`, dan `"9007199254740993"` ditolak dengan pesan error terhubung `aria-describedby`. Uji Item Name kosong/spasi saja ditolak, serta tambah kategori kosong/spasi dan duplikat case-insensitive (mis. `"food"`, `" FOOD "`) ditolak dengan menyebut kategori yang sudah ada.  
  - **Ref:** F-01-AC-03, F-01-AC-04, C-01-AC-03, C-04-AC-02.  
  - **Hasil diharapkan:** Seluruh input tidak valid gagal disimpan dan pesan error hilang saat field diperbaiki.

- [ ] **QA-02 · Tambah, hapus, transaksi terakhir, dan scroll daftar**  
  Tambah beberapa transaksi valid (termasuk dengan kategori custom), verifikasi Total Balance, daftar, chart, dan Monthly Summary terbarui; tambah hingga ≥ 15 transaksi untuk memastikan daftar dapat di-scroll dan tombol hapus tetap berfungsi; hapus satu item lalu hapus hingga transaksi terakhir dan pastikan daftar serta chart kembali ke empty state dengan Total Balance `Rp 0`.  
  - **Ref:** F-01-AC-05, F-01-AC-06, F-02-AC-01 s.d. F-02-AC-04, F-03-AC-03, F-04-AC-02, F-04-AC-04.  
  - **Hasil diharapkan:** Semua pembaruan berjalan tanpa reload dan empty state tampil bersih saat data kosong.

- [ ] **QA-03 · Persistensi setelah refresh**  
  Setelah menambah transaksi, kategori custom, limit bulanan, dan mengubah tema ke dark mode, muat ulang halaman dan verifikasi seluruh data serta tema tetap bertahan (tanpa flash tema).  
  - **Ref:** TC-02, F-01-AC-05, C-01-AC-02, C-04-AC-01, C-05-AC-02.  
  - **Hasil diharapkan:** Seluruh state persisten kembali identik setelah refresh.

- [ ] **QA-04 · Sorting**  
  Uji seluruh opsi sorting (Default, Nominal ↑/↓, Kategori A–Z/Z–A), tambah transaksi saat sorting aktif, lalu periksa urutan `ebv_transactions` di DevTools → Application → Local Storage serta angka Total Balance, chart, dan Monthly Summary.  
  - **Ref:** C-03-AC-01 s.d. C-03-AC-03.  
  - **Hasil diharapkan:** Hanya tampilan daftar yang berubah urutannya; urutan data di Local Storage dan hasil perhitungan tetap tidak berubah.

- [ ] **QA-05 · Periode bulanan & tanggal lokal**  
  Verifikasi pemilih bulan/tahun default ke bulan dan tahun saat ini; ganti ke bulan lain tanpa transaksi (empty state muncul, Total Balance & chart tidak berubah); uji hapus semua transaksi pada suatu tahun (tahun hilang dan reset ke periode saat ini bila sedang dipilih). Uji perbedaan tanggal lokal vs UTC melalui Chrome DevTools → More tools → Sensors → Timezone override di sekitar pergantian hari, tambah transaksi, verifikasi `date` di Local Storage mengikuti tanggal lokal override, lalu kembalikan ke `"No override"`.  
  - **Ref:** F-01-AC-05, C-02-AC-01 s.d. C-02-AC-05.  
  - **Hasil diharapkan:** Transaksi selalu dikelompokkan berdasarkan tanggal lokal perangkat, dan pergantian periode tidak mengubah Total Balance maupun chart utama.

- [ ] **QA-06 · Spending Limit (di bawah, sama, di atas batas)**  
  Verifikasi kondisi belum diset (petunjuk singkat, tanpa peringatan). Set limit `500000` lalu uji total bulan `400000` (aman), `500000` (tetap aman — tidak memicu peringatan), dan `500001` (peringatan muncul dengan ikon `⚠` dan teks eksplisit). Hapus transaksi agar turun ≤ limit (peringatan hilang), lalu ganti ke bulan lain untuk memastikan status dievaluasi ulang memakai limit yang sama.  
  - **Ref:** C-04-AC-01, C-04-AC-03, C-04-AC-04, C-04-AC-05.  
  - **Hasil diharapkan:** Peringatan muncul tepat saat `monthTotal > limit` saja dan selalu tersinkronisasi.

- [ ] **QA-07 · Kedua tema, kontras, aksesibilitas keyboard, dan mobile 320 px**  
  Uji light mode dan dark mode (termasuk fallback `prefers-color-scheme` di jendela tanpa `ebv_theme`), periksa keterbacaan chart serta kontras teks/tombol/error/peringatan terhadap target WCAG AA (≥ 4.5:1) dan perbaiki token warna jika ada yang belum memenuhi; uji navigasi penuh via `Tab`/`Enter`/`Space` dengan `:focus-visible` terlihat; uji viewport lebar `320 px` dan `375 px` serta desktop.  
  - **Ref:** C-05-AC-01 s.d. C-05-AC-04, F-04-AC-05, NFR-03, NFR-04.  
  - **Hasil diharapkan:** Tidak ada overflow horizontal pada 320 px, navigasi keyboard lancar, dan kontras terbaca di kedua tema.

- [ ] **QA-08 · Ketahanan data (storage rusak, nilai tidak valid, gagal simpan)**  
  Set `ebv_transactions` di DevTools menjadi JSON rusak (`"{broken"`) lalu refresh → verifikasi banner peringatan muncul, aplikasi jalan dengan data kosong, dan tambah transaksi baru tidak menimpa `"{broken"` secara diam-diam sampai pengguna mengklik tombol reset eksplisit di banner. Uji juga array berisi item tidak valid (item valid tetap dimuat + peringatan muncul) serta simulasi `localStorage.setItem` gagal/storage tidak tersedia (aplikasi tetap berfungsi di memori dengan banner peringatan).  
  - **Ref:** NFR-05; design.md §3.4.  
  - **Hasil diharapkan:** Tidak ada crash, data rusak tidak ditimpa diam-diam, dan peringatan selalu jelas.

- [ ] **QA-09 · Simulasi CDN Chart.js gagal**  
  Blokir URL CDN Chart.js melalui DevTools → Network → Block request URL lalu refresh halaman yang sudah memiliki transaksi.  
  - **Ref:** F-04-AC-06; design.md §6.  
  - **Hasil diharapkan:** Pesan singkat kegagalan grafik tampil, legenda HTML tetap menampilkan kategori dan persentase, dan seluruh fitur lain berfungsi normal.

---

## Tahap 5 — Pemeriksaan Pra-Deploy

- [ ] **T-15 · Audit kepatuhan struktur file, scope, dan folder `.kiro`**  
  Verifikasi: (1) hanya ada `index.html` di root, `css/style.css` di `css/`, dan `js/app.js` di `js/`; (2) URL CDN Chart.js menggunakan versi numerik spesifik (bukan `latest`); (3) seluruh path aset lokal bersifat relatif; (4) tidak ada fitur di luar scope atau data contoh; (5) folder `.kiro/` ada dan tidak diabaikan `.gitignore`.  
  - **Ref:** TC-01, TC-04, TC-05, SUB-02.  
  - **Hasil diharapkan:** Seluruh aturan folder, constraint teknologi, dan kelengkapan `.kiro/` terpenuhi.

- [ ] **T-16 · Uji path aset lokal & lintas browser modern**  
  Jalankan server lokal (mis. VS Code Live Server atau perintah PowerShell `python -m http.server 8000` di root proyek, serta uji di bawah subdirektori bila perlu), pastikan di DevTools → Network `css/style.css` dan `js/app.js` berstatus 200 tanpa 404. Lakukan pengecekan cepat di minimal 2–3 browser modern yang tersedia (mis. Chrome, Edge, Firefox) tanpa error konsol.  
  - **Ref:** TC-03, TC-04, NFR-02.  
  - **Hasil diharapkan:** Seluruh aset dimuat status 200 dan fitur inti berjalan tanpa error konsol.

---

## Tahap 6 — Commit, Push, dan GitHub Pages (Belum Dijalankan)

- [ ] **T-17 · Commit dan push ke GitHub via GitHub Desktop**  
  Buka repository lokal di GitHub Desktop, pastikan `index.html`, `css/style.css`, `js/app.js`, dan folder `.kiro/` termasuk dalam commit dengan pesan commit deskriptif, lalu push ke `https://github.com/Reltroner/CodingCamp-23November26-ReiRaidan`.  
  - **Ref:** SUB-01, SUB-02.  
  - **Hasil diharapkan:** Seluruh source code dan folder `.kiro/` tampil di repository GitHub tujuan.

- [ ] **T-18 · Publikasi via GitHub Pages**  
  Buka Settings → Pages pada repository GitHub tujuan, pilih Source dari branch utama dan folder `/` (root), simpan, lalu tunggu proses build & deploy selesai hingga URL publik tersedia.  
  - **Ref:** SUB-02.  
  - **Hasil diharapkan:** Situs berhasil terpublikasi pada URL GitHub Pages.

---

## Tahap 7 — Verifikasi Situs Publik Setelah Deploy

- [ ] **T-19 · Verifikasi aset dan fitur inti di URL publik GitHub Pages**  
  Buka URL publik GitHub Pages (`https://reltroner.github.io/CodingCamp-23November26-ReiRaidan/`), periksa DevTools → Network agar `css/style.css`, `js/app.js`, dan Chart.js CDN dimuat dengan status 200 (tanpa 404), lalu uji ulang tambah/hapus transaksi, persistensi refresh, tema, dan tampilan mobile.  
  - **Ref:** TC-04, SUB-02, NFR-03.  
  - **Hasil diharapkan:** Aplikasi publik berfungsi penuh tanpa aset 404 atau error konsol.

---

## Tahap 8 — Submission (Terverifikasi dari Brief)

- [ ] **T-20 · Pengiriman formulir Paperform sebelum deadline**  
  Setelah T-17 s.d. T-19 selesai dan diverifikasi, buka tautan Paperform resmi dari brief (`https://rebrand.ly/FCSWE-miniproject`) dan kirimkan ketiga data wajib sebelum **Sabtu pukul 11.59 WIB**:
  1. **AWS Builder ID** *(jangan disimpan di repository publik)*; pastikan folder `.kiro` benar-benar ada di repository GitHub.
  2. **URL GitHub Repository:** `https://github.com/Reltroner/CodingCamp-23November26-ReiRaidan`
  3. **URL website terpublikasi (GitHub Pages)** yang telah diverifikasi pada T-19.  
  - **Ref:** SUB-02, SUB-03.  
  - **Hasil diharapkan:** Seluruh tautan dan AWS Builder ID terkirim lengkap melalui Paperform sebelum batas waktu.
