# Requirements — Expense & Budget Visualizer

**Versi:** 2.0  
**Tanggal:** 28 November 2026  
**Proyek:** `CodingCamp-23November26-ReiRaidan`  
**Dokumen Acuan Utama:** `Brief_SEFC_Expense & Budget Visualizer.md` (telah dibaca dan diverifikasi)  
**Status:** Siap untuk persetujuan implementasi

> **Catatan Akses Referensi Eksternal:** Repository contoh (`github.com/yamaroni/CodingCamp-23November26-yamaroni`) dan situs referensi visual (`statistics.reltroner.com`) tidak dapat diinspeksi isinya secara langsung melalui alat pencarian yang tersedia. Spesifikasi ini disusun dari brief asli dan keputusan final pengguna.

---

## Panduan Label Sumber

| Label | Arti |
|---|---|
| **[BRIEF]** | Ketentuan eksplisit dari `Brief_SEFC_Expense & Budget Visualizer.md` |
| **[KEPUTUSAN]** | Keputusan final pengguna pada sesi perencanaan ini |
| **[ASUMSI]** | Asumsi teknis minimal untuk melengkapi detail yang tidak disebut eksplisit di brief maupun prompt |

---

## 1. Scope, Constraint, dan Ketentuan Submission

### 1.1 Scope

- **Masuk scope:** Seluruh fitur MVP pada brief ditambah **semua 5 optional challenge** (Custom Categories, Monthly Summary, Sorting, Spending Limit, Dark/Light Mode) sebagai fitur implementasi penuh; ketentuan brief *"Choose 3"* diperlakukan sebagai minimum. **[BRIEF] [KEPUTUSAN]**
- **Di luar scope:** Browser extension, fitur pemasukan atau saldo awal, edit/hapus kategori, autentikasi/login, sinkronisasi cloud, ekspor/impor data, transaksi berulang, multi-currency, transaksi contoh bawaan, framework frontend, backend, database eksternal, dan build step. **[KEPUTUSAN]**

### 1.2 Technical Constraints

| ID | Kriteria | Sumber |
|---|---|---|
| TC-01 | Dibangun menggunakan HTML, CSS, dan Vanilla JavaScript tanpa framework frontend (React, Vue, dll.), tanpa backend server, tanpa database eksternal, dan tanpa build step | [BRIEF] [KEPUTUSAN] |
| TC-02 | Penyimpanan persisten hanya menggunakan Browser Local Storage API (seluruh data tersimpan di sisi klien) | [BRIEF] |
| TC-03 | Berjalan pada browser modern (Chrome, Firefox, Edge, Safari); diimplementasikan sebagai standalone web app (bukan browser extension) | [BRIEF] [KEPUTUSAN] |
| TC-04 | Struktur file: satu halaman `index.html` di root, hanya 1 file CSS lokal (`css/style.css`), dan hanya 1 file JavaScript lokal (`js/app.js`); seluruh path aset lokal bersifat relatif agar kompatibel dengan GitHub Pages di subdirektori repository | [BRIEF] [KEPUTUSAN] |
| TC-05 | Library Chart.js dari CDN diperbolehkan dengan versi spesifik yang diverifikasi tersedia saat implementasi; 1 script inline kecil di `<head>` diperbolehkan khusus penerapan tema sebelum paint, sedangkan seluruh logika aplikasi tetap berada di `js/app.js` | [BRIEF] [KEPUTUSAN] |

### 1.3 Deployment & Submission (Terverifikasi dari Brief)

| ID | Kriteria | Sumber |
|---|---|---|
| SUB-01 | Nama repository mengikuti format `CodingCamp-[batch date (ddmmyy)]-[participantname]` (contoh brief: `CodingCamp-23November26-yamaroni`; repository tujuan: `CodingCamp-23November26-ReiRaidan`) | [BRIEF] |
| SUB-02 | Pekerjaan disimpan via GitHub Desktop, di-push ke GitHub dengan folder `.kiro` tetap ada di repository, dan dipublikasikan menggunakan GitHub Pages | [BRIEF] |
| SUB-03 | Submission dilakukan melalui Paperform (`https://rebrand.ly/FCSWE-miniproject`) sebelum deadline **Sabtu pukul 11.59 WIB** dengan menyertakan **AWS Builder ID**, **URL GitHub Repository**, dan **URL website terpublikasi** *(catatan: brief menyebut form dibuka Rabu di bagian Preparations dan Kamis di bagian Submission; cek tautan saat akan mengirim)* | [BRIEF] |

---

## 2. Functional Requirements — MVP

### F-01 · Form Tambah Transaksi

**User Story:**  
Sebagai pengguna, saya ingin mencatat pengeluaran melalui form sederhana berisi nama item, nominal, dan kategori agar setiap pengeluaran tersimpan.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| F-01-AC-01 | Form memiliki tepat tiga field: **Item Name**, **Amount**, dan **Category** | [BRIEF] [KEPUTUSAN] |
| F-01-AC-02 | Kategori bawaan yang tersedia sejak awal adalah **Food**, **Transport**, dan **Fun** | [BRIEF] |
| F-01-AC-03 | Semua field wajib diisi; submit dengan field kosong (termasuk Item Name yang hanya berisi spasi setelah trim) ditolak dan menampilkan pesan error yang terhubung ke masing-masing field | [BRIEF] [KEPUTUSAN] [ASUMSI] |
| F-01-AC-04 | Input Amount menggunakan `type="text"` dan `inputmode="numeric"`; nilai di-trim di tepi lalu divalidasi dengan `/^[1-9]\d*$/` dan `Number.isSafeInteger` tanpa `parseInt`/`parseFloat`. `" 5 "` diterima sebagai `5`; kosong, hanya spasi, nol, negatif, desimal, notasi eksponen, heksadesimal, karakter non-digit, dan angka di luar safe integer ditolak dengan pesan error | [KEPUTUSAN] |
| F-01-AC-05 | Submit yang valid menambahkan tepat satu transaksi baru dengan tanggal lokal perangkat otomatis berformat `YYYY-MM-DD`, menampilkannya di daftar, dan menyimpannya ke Local Storage | [BRIEF] [KEPUTUSAN] |
| F-01-AC-06 | Setelah submit berhasil, form direset ke kondisi kosong; pesan error pada suatu field hilang segera ketika pengguna mengubah nilai field tersebut | [ASUMSI] |

---

### F-02 · Daftar Transaksi

**User Story:**  
Sebagai pengguna, saya ingin melihat seluruh riwayat transaksi dalam daftar yang bisa di-scroll dan menghapus entri yang keliru.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| F-02-AC-01 | Daftar menampilkan seluruh transaksi tersimpan (tidak ikut difilter oleh pemilih bulan) dalam kontainer yang dapat di-scroll, memuat nama item, nominal terformat Rupiah, dan kategori | [BRIEF] [KEPUTUSAN] |
| F-02-AC-02 | Setiap item transaksi memiliki tombol hapus yang jelas; mengklik hapus menghapus hanya transaksi tersebut dari daftar dan Local Storage | [BRIEF] |
| F-02-AC-03 | Setelah transaksi dihapus, Total Balance, pie chart, Monthly Summary, dan status Spending Limit diperbarui otomatis tanpa reload halaman | [BRIEF] [KEPUTUSAN] |
| F-02-AC-04 | Jika belum ada transaksi (termasuk setelah transaksi terakhir dihapus), daftar menampilkan empty state yang jelas tanpa menyisipkan transaksi contoh ke data pengguna | [KEPUTUSAN] |

---

### F-03 · Total Balance

**User Story:**  
Sebagai pengguna, saya ingin melihat total pengeluaran keseluruhan secara menonjol di bagian atas halaman agar segera memahami akumulasi belanja saya.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| F-03-AC-01 | Total Balance ditampilkan sebagai angka utama paling menonjol di bagian atas halaman dengan label **"Total Balance"** dan keterangan **"Total pengeluaran seluruh transaksi"** | [BRIEF] [KEPUTUSAN] |
| F-03-AC-02 | Nilai Total Balance adalah jumlah seluruh pengeluaran dari semua transaksi tersimpan (bukan saldo tersisa; tanpa pemasukan atau saldo awal) dan tidak berubah ketika bulan/tahun di Monthly Summary atau opsi sorting diubah | [KEPUTUSAN] |
| F-03-AC-03 | Nilai diperbarui otomatis setiap kali transaksi ditambah atau dihapus | [BRIEF] |
| F-03-AC-04 | Seluruh nominal mata uang di UI diformat dengan satu formatter `Intl.NumberFormat` menggunakan locale `id-ID` dan currency `IDR` (bilangan bulat tanpa desimal) | [KEPUTUSAN] |

---

### F-04 · Pie Chart Distribusi Kategori

**User Story:**  
Sebagai pengguna, saya ingin melihat visualisasi proporsi pengeluaran per kategori dalam pie chart agar mudah memahami pola belanja saya.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| F-04-AC-01 | Pie chart menampilkan distribusi pengeluaran per kategori dari seluruh transaksi (tidak difilter pemilih bulan) dan menyertakan keterangan **"Seluruh transaksi"** | [BRIEF] [KEPUTUSAN] |
| F-04-AC-02 | Setiap kategori (bawaan maupun custom) yang memiliki minimal satu transaksi ditampilkan di chart; chart diperbarui otomatis saat transaksi ditambah atau dihapus | [BRIEF] |
| F-04-AC-03 | Legenda chart dirender sebagai HTML yang menampilkan nama kategori dan persentase sehingga informasi tidak bergantung pada warna semata | [KEPUTUSAN] |
| F-04-AC-04 | Jika tidak ada transaksi, area chart menampilkan empty state deskriptif tanpa data contoh | [KEPUTUSAN] |
| F-04-AC-05 | Tampilan chart dan legendanya tetap terbaca baik pada dark mode maupun light mode | [KEPUTUSAN] |
| F-04-AC-06 | Jika CDN Chart.js gagal dimuat, area chart menampilkan pesan singkat bahwa grafik gagal dimuat sementara legenda HTML tetap menampilkan ringkasan kategori dan persentase, dan fitur aplikasi lain tetap berfungsi | [KEPUTUSAN] |

---

## 3. Functional Requirements — 5 Optional Challenges (Scope Penuh)

### C-01 · Custom Categories

**User Story:**  
Sebagai pengguna, saya ingin menambahkan kategori pengeluaran sendiri di luar kategori bawaan agar pencatatan sesuai kebutuhan saya.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| C-01-AC-01 | Tersedia input berlabel dan tombol untuk menambahkan kategori baru | [BRIEF] [KEPUTUSAN] |
| C-01-AC-02 | Kategori baru langsung muncul pada dropdown field Category di form transaksi tanpa reload dan tersimpan persisten di Local Storage | [BRIEF] [KEPUTUSAN] |
| C-01-AC-03 | Menolak kategori kosong atau hanya berisi spasi setelah trim, serta menolak duplikat tanpa membedakan huruf besar/kecil (terhadap kategori bawaan maupun custom) dengan pesan error terhubung ke input | [KEPUTUSAN] |
| C-01-AC-04 | Fitur edit dan hapus kategori tidak disediakan (di luar scope) | [KEPUTUSAN] |

---

### C-02 · Monthly Summary

**User Story:**  
Sebagai pengguna, saya ingin melihat total dan rincian pengeluaran per kategori untuk bulan dan tahun tertentu agar dapat memantau pengeluaran bulanan.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| C-02-AC-01 | Tersedia pemilih bulan dan tahun dengan periode default bulan dan tahun lokal saat ini saat halaman pertama dibuka | [BRIEF] [KEPUTUSAN] |
| C-02-AC-02 | Menampilkan total pengeluaran periode terpilih dan rincian total per kategori berdasarkan tanggal lokal transaksi (`YYYY-MM-DD`) | [BRIEF] [KEPUTUSAN] |
| C-02-AC-03 | Mengganti bulan atau tahun tidak mengubah Total Balance, pie chart utama, maupun daftar transaksi | [KEPUTUSAN] |
| C-02-AC-04 | Jika tidak ada transaksi pada periode terpilih, tampilkan empty state deskriptif | [KEPUTUSAN] |
| C-02-AC-05 | Pilihan tahun memuat tahun saat ini dan semua tahun yang memiliki transaksi; jika penghapusan transaksi membuat tahun yang sedang dipilih tidak lagi tersedia, pemilih kembali ke bulan dan tahun saat ini | [ASUMSI] |

---

### C-03 · Sorting

**User Story:**  
Sebagai pengguna, saya ingin mengurutkan daftar transaksi berdasarkan nominal atau kategori agar lebih cepat menemukan transaksi tertentu.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| C-03-AC-01 | Tersedia kontrol sorting dengan opsi minimal: Default (terbaru di atas), Nominal ascending/descending, dan Kategori A–Z / Z–A | [BRIEF] [ASUMSI] |
| C-03-AC-02 | Mengubah opsi sorting langsung memperbarui urutan tampilan daftar tanpa reload, dan urutan aktif tetap dipertahankan saat transaksi ditambah atau dihapus | [BRIEF] [ASUMSI] |
| C-03-AC-03 | Sorting hanya mengubah urutan tampilan daftar — tidak mengubah urutan data tersimpan di Local Storage dan tidak memengaruhi Total Balance, pie chart, atau Monthly Summary | [KEPUTUSAN] |

---

### C-04 · Spending Limit

**User Story:**  
Sebagai pengguna, saya ingin menetapkan batas pengeluaran bulanan dan mendapat peringatan ketika pengeluaran bulan terpilih melebihinya agar bisa mengendalikan anggaran.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| C-04-AC-01 | Pengguna dapat memasukkan dan menyimpan satu nilai spending limit bulanan (Rupiah) di Local Storage yang berlaku untuk setiap bulan yang dipilih di Monthly Summary | [BRIEF] [KEPUTUSAN] |
| C-04-AC-02 | Input Spending Limit menggunakan `type="text"` dan `inputmode="numeric"` dengan aturan validasi bilangan bulat positif aman yang sama dengan Amount (`F-01-AC-04`) | [KEPUTUSAN] |
| C-04-AC-03 | Peringatan batas terlampaui muncul **hanya** ketika total pengeluaran bulan terpilih `>` limit; ketika total bulan `<` atau `===` limit, peringatan tidak muncul | [KEPUTUSAN] |
| C-04-AC-04 | Peringatan dibedakan tidak hanya melalui warna (disertai ikon dan teks eksplisit) dan dihitung ulang otomatis saat transaksi ditambah/dihapus, periode bulan/tahun diganti, atau nilai limit diubah | [BRIEF] [KEPUTUSAN] |
| C-04-AC-05 | Jika limit belum ditetapkan, panel menampilkan teks keterangan/petunjuk singkat dan tidak menampilkan peringatan | [ASUMSI] |

---

### C-05 · Dark / Light Mode

**User Story:**  
Sebagai pengguna, saya ingin beralih antara mode gelap dan terang serta menjaga pilihan saya tetap tersimpan saat halaman dimuat ulang.

| ID | Acceptance Criteria | Sumber |
|---|---|---|
| C-05-AC-01 | Tersedia tombol toggle yang dapat diakses via mouse maupun keyboard untuk mengganti antara light mode dan dark mode, dengan label/keterangan status yang jelas | [BRIEF] [KEPUTUSAN] |
| C-05-AC-02 | Preferensi tema tersimpan di Local Storage dan diterapkan oleh script inline kecil di `<head>` sebelum paint pertama untuk mencegah flash tema | [KEPUTUSAN] |
| C-05-AC-03 | Jika belum ada preferensi tersimpan, nilai tidak valid, atau Local Storage tidak dapat dibaca, tema mengikuti `prefers-color-scheme` sistem (dan fallback ke light mode jika tidak tersedia) | [KEPUTUSAN] [ASUMSI] |
| C-05-AC-04 | Seluruh teks, komponen interaktif, status, dan chart tetap terbaca pada kedua tema | [KEPUTUSAN] |

---

## 4. Non-Functional Requirements

| ID | Kategori | Kriteria | Sumber |
|---|---|---|---|
| NFR-01 | Kesederhanaan | Antarmuka bersih, minimal, mudah dipahami tanpa panduan panjang, tanpa setup kompleks, dan tanpa test setup tambahan | [BRIEF] |
| NFR-02 | Performa | Waktu muat cepat, interaksi UI responsif, dan tidak terasa lag saat menambah, menghapus, menyortir, atau mengganti bulan | [BRIEF] |
| NFR-03 | Desain Visual & Mobile-First | Prinsip data-first (Total Balance paling menonjol, hierarki jelas, panel ringkas, tipografi `system-ui`, whitespace secukupnya); responsif mobile-first mulai lebar 320 px hingga desktop tanpa overflow horizontal | [BRIEF] [KEPUTUSAN] |
| NFR-04 | Aksesibilitas | Label `<label>` eksplisit untuk semua input/select, navigasi keyboard penuh, indikator fokus terlihat (`:focus-visible`), pesan error terhubung ke field melalui `aria-describedby`, status/error tidak hanya dibedakan lewat warna, dan target kontras aksesibel WCAG AA (≥ 4.5:1 untuk teks normal) yang wajib diuji secara manual di kedua tema | [KEPUTUSAN] |
| NFR-05 | Ketahanan Data | Menangani kondisi Local Storage tidak tersedia, JSON rusak, struktur/nilai data tidak valid, dan kegagalan penyimpanan (`setItem` error). Aplikasi tetap berfungsi di memori dengan banner peringatan bahwa perubahan bisa hilang saat refresh, dan tidak pernah menimpa data rusak di Local Storage secara diam-diam | [KEPUTUSAN] |
