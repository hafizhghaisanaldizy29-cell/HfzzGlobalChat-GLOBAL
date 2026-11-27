# HfzzGlobalChat — Email Login + Profile Showcase + Badge Shop

## Isi paket
- `index.html`: aplikasi web satu file dengan Firebase Authentication Email/Password dan Cloud Firestore.
- `assets/qris-hfzzstore.jpg`: QRIS HfzzStore.
- `firestore.rules`: aturan keamanan untuk profil, chat, dan permintaan pembelian badge.

## Fitur
- Navigasi Badge Shop sudah terhubung ke halaman toko.
- Profile Showcase: foto profil, cover/background, username, dan bio.
- Badge Shop: Premium Rp1.000, Legend Rp2.000, Grandmaster Rp2.500, Immortal Rp3.000.
- QRIS, upload bukti pembayaran, riwayat order, dan verifikasi manual admin.

## Deploy
Upload `index.html`, folder `assets`, dan `firestore.rules` ke hosting/proyek Firebase yang sesuai. Untuk Vercel yang terhubung ke Git, deploy file-file tersebut melalui metode deployment yang digunakan proyek. Pastikan folder `assets` ikut terunggah agar QRIS tampil.

Di Firebase Console → Firestore Database → Rules, publikasikan isi `firestore.rules` dari paket ini. Pastikan Email/Password Authentication tetap aktif.

## Verifikasi pembelian
Pengguna hanya dapat membuat dan membaca order miliknya. Pengguna tidak dapat mengubah status order atau menambahkan badge sendiri. Admin perlu memeriksa bukti pada `badgeOrders`, mengubah status menjadi `approved` atau `rejected`, lalu menambahkan badge ID yang sesuai ke `users/{uid}.badges`.

ID badge: `premium`, `legend`, `grandmaster`, `immortal`.

QRIS menggunakan verifikasi manual; website tidak menerima notifikasi pembayaran otomatis dari bank/penyedia QRIS.

## Penyimpanan gambar
Foto profil dan cover dikompres di browser lalu disimpan pada dokumen Firestore. Untuk skala besar, gunakan Firebase Storage dengan aturan keamanan yang sesuai.


## Super Admin (baru)
Email Super Admin yang diizinkan: `hafizhghaisanaldizy29@gmail.com`. Saat akun tersebut login, aplikasi memberikan empat badge secara gratis dan menampilkan panel verifikasi pesanan. Admin dapat menyetujui/menolak pesanan; persetujuan memberikan badge ke profil pemesan.

**Penting:** Setelah deploy file website, salin seluruh isi `firestore.rules` ke Firebase Console → Firestore Database → Rules, lalu klik **Publish**. Aturan keamanan Firebase tidak ikut aktif hanya karena file ZIP diunggah ke Vercel. Pastikan akun Firebase Authentication yang dipakai login memang menggunakan email admin di atas. Jangan pernah membagikan password.

## Fitur Badge pada Global Chat
- Buka **My Profile** lalu pilih satu badge yang sudah dimiliki pada bagian **Badge yang tampil di Global Chat**.
- Tekan **Simpan perubahan**.
- Badge terpilih akan muncul di samping nama pengguna pada pesan Global Chat berikutnya.
- Untuk mengganti atau menghilangkan badge, pilih badge lain atau **Tanpa badge**, lalu simpan.
- Setelah memperbarui website, salin `firestore.rules` terbaru ke Firebase Console → Firestore Database → Rules, lalu tekan **Publish**.


## Update Badge di Global Chat
- Buka menu Profile Showcase, lalu bagian **Atur badge yang tampil di Global Chat**.
- Centang satu atau beberapa badge yang sudah dimiliki, lalu tekan **Simpan perubahan**.
- Badge terpilih akan tampil di samping nama pada pesan Global Chat yang dikirim setelah pengaturan disimpan.
- Pesan lama tidak diubah; kirim pesan baru untuk melihat badge.
- Semua jenis badge yang tersedia di Badge Shop (Premium, Legend, Grandmaster, Immortal) dapat dipilih setelah dimiliki.
- Setelah mengganti file website, publish juga isi `firestore.rules` di Firebase Console > Firestore Database > Rules.

## Batas pemasangan badge + Gift Badge OWNER
- Member biasa hanya dapat memasang maksimal **1 badge** pada Global Chat. Untuk mengganti, lepaskan centang badge aktif lalu centang badge lain dan simpan.
- OWNER (`hafizhghaisanaldizy29@gmail.com`) dapat memasang beberapa badge sekaligus.
- Panel **OWNER · Gift Badge** tersedia di Badge Shop khusus OWNER. Masukkan UID penerima, pilih badge, lalu tekan **Kirim Gift Badge**.
- UID penerima dapat dilihat di halaman Profile Showcase milik pengguna (bagian `@...` hanya menampilkan sebagian UID; untuk UID lengkap, gunakan Firebase Console > Firestore Database > users, atau minta pengguna mengirim UID lengkap).
- Gift menambahkan badge ke inventaris penerima; penerima tetap memilih badge mana yang dipasang di Global Chat.
- Wajib publikasikan ulang `firestore.rules` dari ZIP ini di Firebase Console agar pembatasan satu badge untuk member dan hak Gift OWNER benar-benar berlaku di server.


## Fitur Reseller (versi terbaru)
- Menu **Reseller Shop** terpisah dari Badge Shop utama.
- Role Reseller seharga **Rp10.000**, aktif setelah OWNER memverifikasi bukti pembayaran.
- Harga badge reseller: Premium Rp500, Legend Rp1.000, Grandmaster Rp1.500, Immortal Rp2.000.
- Akun reseller dapat mengirim bukti pembayaran untuk badge diskon.
- OWNER memverifikasi pembelian role dan badge dari panel OWNER pada Badge Shop; bukti pembayaran ditampilkan di setiap pesanan.
- Setelah role disetujui, role `reseller` disimpan pada dokumen `users/{uid}` dan ditampilkan di profil.

**Penting:** Setelah memperbarui website, salin `firestore.rules` dari paket ini ke Firebase Console → Firestore Database → Rules, lalu tekan Publish. Perubahan HTML/JavaScript memerlukan deployment Vercel baru; perubahan rules tidak.


## Dashboard sebagai halaman awal + chat 10 menit
- Setelah login berhasil, website langsung membuka menu **Dashboard**.
- Global Chat hanya menampilkan pesan yang dibuat dalam 10 menit terakhir. Tampilan diperbarui berkala (setiap 15 detik), sehingga pesan yang melewati 10 menit otomatis hilang dari tampilan chat.
- **Catatan penting:** versi ini menyaring/menyembunyikan pesan lama dari tampilan; pesan lama belum dihapus permanen dari Firestore. Penghapusan permanen otomatis membutuhkan backend tepercaya seperti Cloud Functions terjadwal dan konfigurasi tambahan.
- Setelah mengganti website, deploy ulang file ke Vercel. Fitur penyaringan chat ini tidak memerlukan perubahan Firestore Rules.

## Private Chat update
- Tambahkan menu **Private Chat** untuk melihat daftar percakapan.
- Pada **Discover Users**, cari nama pengguna lalu tekan **Chat Pribadi**.
- Percakapan pribadi disimpan di Firestore pada `privateChats/{chatId}/messages`.
- Hanya dua UID yang menjadi anggota percakapan yang dapat membaca dan mengirim pesan.
- Setelah mengganti file website, **Firestore Rules terbaru wajib dipublikasikan** dari file `firestore.rules` di Firebase Console.

## Dashboard update: Daily Login, Badge Shop, Redeem Code
- Daily Login dapat diklaim sekali per tanggal WIB (Asia/Jakarta), reset pukul 00.00 WIB. Hari 1–5 masing-masing memberi 500P ke field `users/{uid}.points`. Jika melewatkan satu hari, urutan kembali ke Hari 1. Hari ke-5 hanya dapat diklaim oleh akun dengan `role: "premium"` (OWNER dikecualikan).
- Jester Shop pada dashboard diganti menjadi **Badge Shop** dan langsung membuka halaman Badge Shop. Tautan Bug dihapus.
- **Redeem Code** menggantikan tautan Redeem & Wallet. OWNER dapat membuat kode sekali pakai dengan hadiah berupa badge, role (`premium`, `reseller`, `member`), atau saldo Wallet. Pengguna login dapat menukarkan kode.
- Setelah deploy, wajib publikasikan `firestore.rules` terbaru di Firebase Console → Firestore Database → Rules. Aturan baru menambahkan koleksi `redemptionCodes`.
- Daily Login menyimpan poin terpisah dari saldo Wallet. Kode hadiah Wallet menambahkan saldo ke `walletBalance`.
