# HANDOFF.md — HfzzGlobalChat-GLOBAL

Terakhir diperbarui: 2026-12-05
Status penyimpanan: **BELUM di-commit / di-push ke GitHub.** File ini baru dibuat sebagai template.

Legenda keterangan:
- **[Dari user]** = disebutkan langsung oleh pemilik project.
- **[Terverifikasi]** = benar-benar diperiksa dari file yang diunggah ke sesi Claude.
- **[Belum diverifikasi]** = belum bisa dicek, jangan dianggap fakta.

---

## 1. Identitas dan tujuan project

- Nama repository: `HfzzGlobalChat-GLOBAL` [Dari user]
- URL: https://github.com/hafizhghaisanaldizy29-cell/HfzzGlobalChat-GLOBAL [Dari user]
- Branch utama: `main` [Dari user]
- Repository ini adalah **sumber utama** project. Jangan membuat repository baru. [Dari user]
- Tujuan project: [Belum diverifikasi — isi sendiri setelah isi repo bisa dibaca]

## 2. Status project saat ini

- Isi repository **belum bisa dibaca** pada sesi pembuatan file ini (akses ke GitHub gagal karena batas laju permintaan). Isi, struktur file, dan riwayat commit repo belum diketahui.
- Kode project **belum diubah** sama sekali. [Terverifikasi]
- Satu file diunggah user ke sesi: `index.html` (sekitar 4,6 MB, 6.403 baris, judul halaman "FZHPROJECT — Executive"). Dikonfirmasi user sebagai file terbaru dan **acuan file website** untuk pekerjaan selanjutnya. [Dari user] Belum dicocokkan dengan isi repository, jadi belum pasti sama dengan versi di `main`. [Belum diverifikasi]
- Pengecekan sintaks JavaScript pada `index.html`: seluruh 8 blok script lolos (`node --check`). Aplikasi belum dijalankan di browser atau di Android. [Terverifikasi]

## 3. Daftar fitur yang sudah ada

Hanya yang terdeteksi di `index.html` yang diunggah (dari nama fungsi, style, dan teks). Belum diuji berjalan.

- Menu Bug dengan beberapa tipe bug (mis. CRASH INVIS, MEGA CRASH FUSION, DELAYCOROUSEL, DOCUSQL, FORCEEXPIRE, UiNEW) dan referensi dokumen Firebase `bugFunctions`. [Terverifikasi: teks ada]
- Firebase 10.14.1: Auth, Firestore, Functions. [Terverifikasi]
- Halaman/fitur lain yang terdeteksi lewat nama fungsi atau style: Reseller Shop, Role Shop, Redeem Code, Owner Ban, Online Users, Owner Events, Wallet/pembayaran badge, Music Library, profil dan fitur sosial (video, story), inbox/chat, arcade/game, integrasi AI, halaman login landing. [Terverifikasi: nama ada; fungsi belum diuji]
- Catatan tambahan dari user soal menu Bug: 16 tipe bug, dua kolom, hanya satu bug bisa dipilih; Owner Function Editor (hanya Owner, auto-save localStorage, tombol SIMPAN FUNCTION ke Firebase `settings/bugFunctions` field `functions`). [Dari user — belum dicek di kode]

## 4. File yang diubah

| Tanggal | File | Perubahan | Status |
|---|---|---|---|
| — | — | Belum ada perubahan kode | — |

Isi tabel ini setiap selesai satu tahap kerja.

## 5. Masalah atau bug yang ditemukan

- Belum ada bug yang terkonfirmasi. Lolos cek sintaks bukan berarti bebas error saat runtime.
- Aturan nama file: acuan website adalah `index.html` (menggantikan nama lama `Fzh-Project-Website-Bug-Menu-Persistent-16-Types.html`). Jika dimasukkan ke repository, pertahankan nama `index.html`; jangan ganti nama atau buat file pengganti tanpa izin user. [Dari user]

## 6. Pekerjaan yang belum selesai

- [ ] Membaca isi repo `main` (struktur file, README, riwayat commit) dan mencocokkannya dengan `index.html` unggahan.
- [ ] Mengubah desain sesuai referensi dari user (referensi belum dikirim; halaman/bagian yang diubah belum ditentukan). **Status: menunggu instruksi dan referensi dari user; jangan ubah kode dulu.**
- [ ] Mengisi bagian "Tujuan project" di atas.
- [ ] Menguji di browser dan di Android setelah perubahan.

## 7. Instruksi untuk melanjutkan pada sesi berikutnya

1. Baca file ini dulu, lalu cek status terbaru repo `main`. Jangan menebak isi project.
2. Pakai repository di atas sebagai sumber utama. Jangan membuat repository baru atau mengulang project dari awal.
3. Analisis dan persiapan perubahan boleh langsung dilakukan. Perubahan dibuat sekecil mungkin, hanya pada bagian yang diminta.
4. Jangan menghapus fitur atau mengubah desain tanpa izin user. Jangan melakukan perubahan destruktif (hapus file/riwayat, force-push, timpa pekerjaan) tanpa izin.
5. **Sebelum commit:** tampilkan ringkasan perubahan ke user, lalu tunggu persetujuan sebelum commit dan push.
6. Setelah tiap tahap selesai, perbarui bagian 2, 4, 5, dan 6 di file ini.
7. Jangan menyatakan sesuatu sudah tersimpan, diuji, di-commit, atau di-deploy kalau belum benar-benar terjadi.
8. Jika mendekati usage limit, hentikan pekerjaan baru dan utamakan memperbarui file ini serta menyerahkan semua file hasil edit ke user.
