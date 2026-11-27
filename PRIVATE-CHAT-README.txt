PRIVATE CHAT - PERBAIKAN IZIN FIRESTORE

Versi ini memperbaiki pemeriksaan dokumen chat baru yang sebelumnya dapat ditolak oleh Firestore Rules.

WAJIB: Setelah upload ke Vercel, buka Firebase Console > Firestore Database > Rules, ganti seluruh rules dengan file firestore.rules dari ZIP ini, lalu tekan Publish.

Akses dokumen chat tetap dibatasi kepada dua UID yang tercantum sebagai participants. Pemeriksaan dokumen chat yang belum ada hanya mengizinkan pembacaan status tidak ditemukan; daftar chat tetap hanya dapat dibaca oleh peserta.
