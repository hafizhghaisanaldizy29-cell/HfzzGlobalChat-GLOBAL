HFZZ GLOBAL CHAT - YOUTUBE MUSIC LIBRARY

Perubahan:
- Mengganti pemutar preview iTunes 30 detik dengan YouTube embedded player.
- Pengguna dapat memutar video/lagu YouTube melalui pemutar resmi YouTube.
- Music Library menyimpan sampai 100 video di localStorage browser.
- Mendukung favorit, filter koleksi, putar, dan hapus lagu tersimpan.
- Link yang didukung: youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/..., youtube.com/embed/..., serta ID video 11 karakter.
- Tidak membutuhkan Firebase Storage, Spotify Client ID, atau YouTube API key.

Cara menggunakan:
1. Buka Home > Music Library.
2. Ketik judul lagu/artis lalu tekan "Cari di YouTube".
3. Pilih video/lagu di YouTube dan salin link-nya.
4. Kembali ke HfzzGlobalChat, tempel link di kolom URL.
5. Isi judul dan artis jika mau, lalu tekan "Tambahkan ke Library".
6. Video akan muncul di area NOW PLAYING. Tekan tombol Play pada pemutar YouTube.
7. Lagu yang tersimpan dapat diputar lagi dari daftar Library. Gunakan bintang untuk favorit.

Catatan penting:
- Pencarian dilakukan di halaman hasil YouTube (tab baru), bukan daftar hasil otomatis di dalam modal. Pencarian hasil otomatis di dalam aplikasi memerlukan YouTube Data API key.
- Koleksi disimpan di browser/perangkat yang digunakan (localStorage), bukan disinkronkan antar perangkat atau akun.
- YouTube mengatur ketersediaan embed. Video privat, dibatasi pemilik, dibatasi wilayah, atau tidak mengizinkan embedding mungkin tidak dapat diputar.
- Pemutar resmi YouTube menampilkan kontrol dan branding sesuai ketentuan YouTube; audio tidak berjalan sebagai pemutar latar tersembunyi.
- Pemutaran otomatis dapat diblokir browser. Tekan tombol Play pada pemutar.
