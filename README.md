# PinjamKit
Prototipe peminjaman alat kampus untuk latihan. Gunakan Node.js 22.9+ atau 24. Tidak perlu database atau npm install.

## Mulai dari VS Code

```sh
git clone https://github.com/RizqyNurfauzella/pinjam-kit.git
cd pinjam-kit
code .
npm test
npm start
```

Jika perintah code belum tersedia, buka folder pinjam-kit lewat File → Open Folder di VS Code.

## Lokal
Jalankan npm test, kemudian npm start di folder ini. Buka http://127.0.0.1:3000. Salin .env.example menjadi .env jika ingin mengubah HOST dan PORT. Tekan Ctrl+C untuk berhenti. Gunakan satu proses. Data contoh di memori hilang saat proses dimulai ulang.

## Akun petugas
Klik “Belum punya akun? Daftar”. Isi nama, email contoh dan kata sandi latihan minimal 12 karakter sebanyak dua kali. Setelah mendaftar, masuk dengan email dan kata sandi tadi. Muat ulang halaman untuk memeriksa sesi. Klik Keluar untuk menutup sesi.

Semua petugas mengakses inventaris lab yang sama. Pendaftaran terbuka tanpa verifikasi email. Gunakan hanya lingkungan latihan dan data fiktif. Akun, sesi, dan transaksi hilang saat proses berhenti. Kata sandi disimpan sebagai hasil scrypt dengan salt acak. Sesi menggunakan cookie HttpOnly selama dua jam. Untuk HTTPS aktifkan COOKIE_SECURE=1 pada proses Node. Jangan gunakan kredensial nyata di HTTP.

POST /api/auth/register menerima nama, email dan password. POST /api/auth/login menerima email dan password. GET /api/auth/session mengembalikan profil sesi atau null. POST /api/auth/logout menghapus sesi. Kirim Content-Type application/json untuk semua operasi tulis. Semua endpoint inventaris memerlukan cookie sesi. Halaman tim tetap publik untuk tugas profil.

## Uji manual setelah masuk
1. Tambah barang Mikrofon dan peminjam Rani melalui tab masing-masing.
2. Tambahkan transaksi untuk kedua data itu. Jumlah unit tersedia berkurang satu.
3. Ulangi transaksi aktif pada Mikrofon. Server harus menolak dengan 409.
4. Ubah status ke Kembali. Hapus transaksi sebelum menghapus data barang dan peminjam.
5. GET /api mengembalikan semua koleksi. Setiap /api/barang, /api/peminjam dan /api/pinjam mendukung GET dan POST, serta GET, PUT, DELETE pada /api/koleksi/id. Contoh badan JSON untuk barang atau peminjam {"nama":"Contoh"} dan untuk transaksi {"barang":1,"peminjam":1,"status":"Dipinjam"}.

## Versi dan pengumpulan
Jangan sertakan .env atau kredensial. Halaman tim versi publik hanya mencantumkan nama kelompok. Gunakan salinan lokal dengan profil anggota untuk tugas internal. Frontend statis tanpa API hanya menampilkan pratinjau. Gunakan npm start untuk menjalankan aplikasi lengkap.

## Praktik AWS
Gunakan akun dan anggaran lab yang diizinkan. Pakai data latihan saja. Akses inventaris memerlukan sesi petugas. Batasi port 22 ke IP pengelola. Pisahkan mesin Apache, frontend dan backend bila dijalankan bersamaan.
- Tugas 11 jalankan bash ops/cek.sh pada Linux, dokumentasikan hasil dan penghentian resource.
- Tugas 14 unggah proyek ke /opt/PinjamKit pada backend. Cek node -v dan command -v node, sesuaikan ExecStart jika perlu. Salin ops/pinjamkit.service ke /etc/systemd/system/ lalu jalankan sudo systemctl daemon-reload dan sudo systemctl enable --now pinjamkit. Izinkan TCP 3000 dari security group frontend serta IP pemeriksa saat pengujian DNS langsung. Masuk melalui alamat backend yang sama sebelum membuka GET /api/barang untuk bukti. Tutup akses langsung sesudahnya.
- Di frontend Ubuntu pasang nginx, salin isi frontend ke /var/www/pinjamkit, ganti placeholder di ops/nginx.conf dengan IP privat backend, lalu pasang sebagai /etc/nginx/sites-available/default. Jalankan sudo nginx -t && sudo systemctl reload nginx. Periksa http://DNS-FRONTEND/api dan halaman utama.
- Tugas 15 gunakan ops/alb.sh sebagai user data pada Ubuntu. Jangan gunakan mesin aplikasi dengan data di memori sebagai replika. Ikuti lembar kerja untuk pengujian.
- Sesudah dokumentasi, hapus aksi jadwal, turunkan min dan desired ASG ke nol, hapus ASG, ALB dan target group percobaan, hentikan permanen instance lab yang tersisa, lalu cek volume, alamat publik, template dan grup keamanan milik latihan. Jangan hapus resource bersama.
