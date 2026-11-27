DASHBOARD UPDATE
- Menu Dashboard ditambahkan di sidebar.
- Music Player: pilih file audio dari perangkat masing-masing; pemutaran lokal, tidak diunggah ke server.
- Video dashboard berada di assets/dashboard-video.mp4 dan disetel muted + autoplay + loop + playsinline.
- Untuk menerapkan perubahan, deploy ulang isi folder HfzzGlobalChat ke Vercel.
- Firestore Rules tidak perlu diubah untuk fitur dashboard ini.

Tambahan: Setelah login, halaman awal otomatis Dashboard. Global Chat hanya menampilkan pesan 10 menit terakhir (pesan lama disembunyikan dari tampilan, bukan dihapus permanen dari Firestore).
