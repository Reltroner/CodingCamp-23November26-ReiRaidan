# Matriks Coverage — Expense & Budget Visualizer

**Versi:** 1.2  
**Tanggal:** 28 November 2026  
**Total ID:** 67 (59 AC + 8 NFR)

> Setiap baris = satu ID dari `requirements.md`.  
> **Implementasi**: task T-xx yang mengimplementasikan kriteria ini.  
> **Verifikasi**: skenario Q-xx atau task T-xx pemeriksaan aset/kode yang mengonfirmasi kriteria terpenuhi.  
> **⚠ Gap tersisa** = ID yang verifikasinya masih subjektif atau tidak dapat dijalankan sebagai langkah pass/fail terstruktur.

---

## F-01 · Form Tambah Transaksi (8 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| F-01-AC-01 | Tiga field: Item Name, Amount, Category | T-07, T-13 | Q-01, Q-02 |
| F-01-AC-02 | Kategori bawaan: Food, Transport, Fun | T-13 | Q-05 |
| F-01-AC-03 | Submit kosong → error per field, tidak simpan | T-14 | Q-02 |
| F-01-AC-04 | Item Name spasi saja → ditolak | T-14 | Q-02 |
| F-01-AC-05 | Amount bukan bilangan bulat positif → ditolak; `"0x10"` dan `"1.0"` diuji via konsol; `" 5 "` diterima | T-14 | Q-02 *(UI + konsol DevTools)* |
| F-01-AC-06 | Submit valid → satu transaksi baru tersimpan | T-15 | Q-01, Q-04 |
| F-01-AC-07 | Setelah submit berhasil → form direset | T-15 | Q-02 |
| F-01-AC-08 | Error hilang saat field mulai diubah | T-14 | Q-02 |

---

## F-02 · Daftar Transaksi (6 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| F-02-AC-01 | Tampilkan nama, nominal, kategori per baris | T-16 | Q-01 |
| F-02-AC-02 | Daftar bisa di-scroll | T-16 | Q-15 *(tambah 15+ transaksi, verifikasi scroll dan tombol hapus)* |
| F-02-AC-03 | Tombol hapus per baris, teridentifikasi jelas | T-16 | Q-01, Q-13 *(NFR-01)* |
| F-02-AC-04 | Hapus hanya transaksi yang dipilih | T-17 | Q-01 |
| F-02-AC-05 | Setelah hapus → Total Balance & chart diperbarui | T-17 | Q-01 |
| F-02-AC-06 | Empty state jika tidak ada transaksi | T-16 | Q-03, Q-01 *(hapus terakhir)*, Q-13 *(NFR-01)* |

---

## F-03 · Total Balance (5 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| F-03-AC-01 | Tampil menonjol di bagian atas | T-07, T-18 | Q-01, Q-13 *(NFR-03 hierarki)* |
| F-03-AC-02 | Nilai = jumlah seluruh amount semua transaksi | T-18 | Q-01, Q-04 |
| F-03-AC-03 | Subtitle "Total pengeluaran seluruh transaksi"; ganti bulan → tidak berubah | T-07, T-18, T-19 | Q-06 |
| F-03-AC-04 | Diperbarui otomatis setelah tambah/hapus | T-18, T-19 | Q-01 |
| F-03-AC-05 | Format Rupiah `Intl.NumberFormat id-ID` di seluruh UI | T-06, T-18 | Q-01 |

---

## F-04 · Pie Chart Distribusi Kategori (9 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| F-04-AC-01 | Satu irisan per kategori yang punya transaksi | T-21 | Q-01 |
| F-04-AC-02 | Kategori custom masuk chart jika punya transaksi | T-21 | Q-05 |
| F-04-AC-03 | Legenda HTML (nama + persentase), bukan legenda Chart.js bawaan | T-22 | Q-01, Q-12 |
| F-04-AC-04 | Chart + legenda diperbarui setelah tambah/hapus | T-21, T-22 | Q-01 |
| F-04-AC-05 | Empty state jika tidak ada transaksi | T-21 | Q-03, Q-01 *(hapus terakhir)* |
| F-04-AC-06 | Chart.js dari CDN, versi numerik di-pin, tidak ada file JS lokal kedua | T-01, T-20 | Q-14 *(periksa URL CDN di index.html — pra-deploy)*; T-49b *(verifikasi aset 200 di GitHub Pages — pasca-deploy)* |
| F-04-AC-07 | Chart terbaca di kedua tema | T-24 | Q-09 |
| F-04-AC-08 | CDN gagal → legenda HTML tetap tampil; fitur lain tidak terdampak | T-23 | Q-12 |
| F-04-AC-09 | Panel chart berlabel "Seluruh transaksi" | T-07 | Q-06 *(ganti bulan → chart tidak berubah)* |

---

## C-01 · Custom Categories (6 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| C-01-AC-01 | Input berlabel + tombol tambah tersedia | T-07, T-26 | Q-05, Q-13 *(NFR-01)* |
| C-01-AC-02 | Kategori baru langsung di dropdown form | T-26 | Q-05 |
| C-01-AC-03 | Tersimpan di Local Storage, ada setelah refresh | T-26 | Q-04, Q-05 |
| C-01-AC-04 | Nama kosong/spasi → error | T-25 | Q-05 |
| C-01-AC-05 | Duplikat case-insensitive → error dengan nama | T-25 | Q-05 |
| C-01-AC-06 | Kategori bawaan tampil di panel tanpa tombol hapus | T-27 | Q-05 |

---

## C-02 · Monthly Summary (7 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| C-02-AC-01 | Pemilih bulan dan tahun tersedia | T-07, T-28 | Q-06 |
| C-02-AC-02 | Ganti bulan/tahun → total + rincian per kategori | T-29 | Q-06 |
| C-02-AC-03 | Kelompokkan berdasarkan tanggal lokal perangkat | T-12, T-15 | Q-15 *(simulasi timezone via DevTools)* |
| C-02-AC-04 | Form tetap tiga field; tanggal dicatat otomatis | T-12, T-15 | Q-15 *(verifikasi form tiga field + tanggal benar)*, Q-01 |
| C-02-AC-05 | Ganti bulan → Total Balance tidak berubah | T-30 | Q-06 |
| C-02-AC-06 | Bulan tanpa transaksi → empty state | T-29 | Q-03, Q-06 |
| C-02-AC-07 | Pemilih default ke bulan/tahun saat ini | T-28 | Q-03 |

---

## C-03 · Sorting (5 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| C-03-AC-01 | Opsi: Amount asc/desc, Category A–Z/Z–A | T-07, T-32 | Q-07 |
| C-03-AC-02 | Memilih sorting → daftar langsung berubah tanpa reload | T-32 | Q-07 |
| C-03-AC-03 | Sorting tidak ubah data di storage | T-32 | Q-07 |
| C-03-AC-04 | Sorting tidak pengaruhi Total Balance, chart, summary | T-32 | Q-07 |
| C-03-AC-05 | Urutan default: terbaru di atas | T-33 | Q-07 |

---

## C-04 · Spending Limit (8 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| C-04-AC-01 | Input satu limit bilangan bulat positif (Rupiah) | T-07, T-34 | Q-08 |
| C-04-AC-02 | Tersimpan di storage sebagai angka, ada setelah refresh | T-34 | Q-04, Q-08 |
| C-04-AC-03 | ≤ 0, desimal, non-integer → ditolak; `"0x10"` via konsol; `" 500000 "` diterima | T-34 | Q-08 *(UI + konsol DevTools)* |
| C-04-AC-04 | Peringatan hanya jika `monthTotal > limit` (tidak `≥`) | T-35 | Q-08 *(di bawah, sama dengan, di atas)* |
| C-04-AC-05 | Peringatan: ikon ⚠ + teks, bukan warna saja | T-35 | Q-08 |
| C-04-AC-06 | Re-evaluasi setiap kali transaksi/bulan/limit berubah | T-36 | Q-08, Q-06 |
| C-04-AC-07 | Limit belum diset → placeholder, tidak ada peringatan | T-35 | Q-08 |
| C-04-AC-08 | Ganti bulan → re-evaluasi dengan limit yang sama | T-36 | Q-08, Q-06 |

---

## C-05 · Dark / Light Mode (5 AC)

| ID | Deskripsi singkat | Implementasi | Verifikasi |
|---|---|---|---|
| C-05-AC-01 | Tombol toggle aksesibel | T-07, T-38 | Q-09 |
| C-05-AC-02 | Preferensi tersimpan sebagai string mentah; script inline terapkan sebelum render | T-02, T-37 | Q-04, Q-09 |
| C-05-AC-03 | Fallback ke `prefers-color-scheme`, lalu light | T-02 | Q-09 *(refresh di incognito tanpa preferensi)* |
| C-05-AC-04 | Semua teks/komponen/chart terbaca di kedua tema | T-03, T-24, T-40 | Q-09, Q-10, Q-13 *(NFR-03)* |
| C-05-AC-05 | Label tombol mencerminkan aksi yang akan terjadi | T-37, T-39 | Q-09 |

---

## NFR (8)

| ID | Kategori | Implementasi | Verifikasi |
|---|---|---|---|
| NFR-01 | Kesederhanaan | T-03, T-04, T-07, T-43 | Q-13 *(langkah NFR-01: label, empty state, tombol)* |
| NFR-02 | Performa | T-01, T-06 | Q-13 *(langkah NFR-02: respons UI tambah/hapus)* |
| NFR-03 | Desain Visual | T-03, T-04 | Q-13 *(langkah NFR-03: hierarki Total Balance, mobile, kedua tema)* |
| NFR-04 | Responsivitas 320 px+ | T-04 | Q-10 *(320 px dan 375 px)* |
| NFR-05 | Label eksplisit, `aria-describedby`, indikator non-warna | T-07, T-14, T-34 | T-40, Q-09 |
| NFR-06 | Ketahanan data: validasi struktur, tidak timpa data rusak, notif gagal simpan | T-08, T-09, T-10, T-11 | Q-11 |
| NFR-07 | Kompatibilitas Chrome, Firefox, Edge, Safari | T-01 | T-45 |
| NFR-08 | Struktur file: satu HTML/CSS/JS, path relatif | T-01, T-03, T-05 | Q-14 *(path lokal via live server — pra-deploy)*; T-49b *(path di GitHub Pages — pasca-deploy)* |

---

## Gap Tersisa

| ID | Keterangan |
|---|---|
| *(tidak ada gap yang tersisa sebagai "tercakup implisit")* | Semua 67 ID kini memiliki verifikasi yang dapat dijalankan sebagai langkah pass/fail atau pemeriksaan kode/aset manual. |

**Catatan per ID yang sebelumnya tercatat sebagai gap:**

| ID lama | Status baru |
|---|---|
| NFR-01 | Ditutup oleh Q-13 langkah NFR-01 |
| NFR-02 | Ditutup oleh Q-13 langkah NFR-02 |
| NFR-03 | Ditutup oleh Q-13 langkah NFR-03 |
| F-04-AC-06 *(versi CDN)* | Ditutup oleh Q-14: periksa URL CDN di `index.html` dan isi `js/` |
| F-02-AC-02 *(scroll)* | Ditutup oleh Q-15: tambah 15+ transaksi, verifikasi scroll dan tombol |
| C-02-AC-03, C-02-AC-04 *(tanggal lokal)* | Ditutup oleh Q-15: simulasi timezone via DevTools |

---

## Hitungan Total

| Kelompok | Jumlah |
|---|---|
| F-01 | 8 AC |
| F-02 | 6 AC |
| F-03 | 5 AC |
| F-04 | 9 AC |
| C-01 | 6 AC |
| C-02 | 7 AC |
| C-03 | 5 AC |
| C-04 | 8 AC |
| C-05 | 5 AC |
| **Subtotal AC** | **59** |
| NFR | 8 |
| **Total ID** | **67** |
| Task implementasi | T-01–T-50 + T-49b = **51** |
| Skenario QA | Q-01–Q-15 = **15** |

---

*Diperbarui ke v1.2 pada 28 November 2026 — Q-14 dipisah pra/pasca-deploy; F-01-AC-05 dan C-04-AC-03 diperbarui untuk mencerminkan pembedaan pengujian UI vs konsol; NFR-08 dipetakan ke Q-14 (lokal) dan T-49b (publik).*
