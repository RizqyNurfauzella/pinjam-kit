<p align="center">
  <img src="frontend/public/pinjamkit.svg" width="96" height="96" alt="Logo PinjamKit">
</p>
<h1 align="center">PinjamKit</h1>
<p align="center">Cek alat yang tersedia, catat peminjaman, dan kelola pengembalian di laboratorium kampus.</p>

## Tentang aplikasi

Aplikasi latihan peminjaman alat laboratorium kelompok Nia Pren. React 19 dan Tailwind CSS 4 menyusun antarmuka, Vite 7 membangun berkas statis, dan Express 5 melayani REST API melalui HTTP. Tidak ada database.

## Menjalankan di VS Code

Gunakan Node.js 22.12+ atau 24 LTS dan npm. Jika sudah pernah clone, gunakan git pull --ff-only di folder proyek dan lewati dua baris pertama.

```sh
git clone https://github.com/RizqyNurfauzella/pinjam-kit.git
cd pinjam-kit
npm ci
npm test
npm start
```

Buka http://127.0.0.1:3000. npm start menjalankan build Vite dan menyajikan dist serta API melalui Express. Hentikan dengan Ctrl+C. Jangan membuka index.html langsung.

Untuk mengembangkan antarmuka, jalankan npm run api di terminal pertama dan npm run dev di terminal kedua. Buka alamat Vite yang ditampilkan. Vite meneruskan /api ke server lokal pada port 3000. Gunakan salinan .env.example bernama .env di root untuk mengubah PORT dan HOST. Restart kedua proses setelah mengganti konfigurasi.

## Struktur dan ketentuan tugas

- frontend/ memuat formulir akun, dasbor React, dan halaman tim. backend/ memuat API Express, sesi dan pengujian. ops/ berisi contoh konfigurasi praktik.
- Barang, peminjam, dan transaksi masing-masing mendukung CRUD. Transaksi merujuk satu ID barang dan satu ID peminjam. Unit yang belum kembali tidak dapat dipinjam ulang.
- Semua koleksi, akun, dan sesi hanya ada dalam memori satu proses. Jangan menjalankan beberapa replika backend dengan asumsi datanya tersinkron.
- Untuk Tugas 13 gunakan satu repositori, package.json, package-lock.json dan konfigurasi lingkungan. npm ci memasang versi terkunci. Jangan mengunggah .env, node_modules atau kredensial.
- Untuk Tugas 12 jalankan npm run build dari root. Direktori keluaran dist dapat disajikan secara statis. Tanpa /api, situs menampilkan data contoh hanya-baca dan profil tim. Login dan CRUD memerlukan backend. Versi publik hanya memuat nama kelompok. Logo SVG di [frontend/public/pinjamkit.svg](frontend/public/pinjamkit.svg) digunakan pada header, halaman tim dan favicon. Vite menyalinnya ke dist saat build. Gunakan salinan khusus kelas dengan profil anggota untuk tugas internal dan pastikan izin anggota sebelum menerbitkan identitas.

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

## Praktik AWS
Gunakan akun dan anggaran lab yang diizinkan. Pakai data latihan saja. Akses inventaris memerlukan sesi petugas. Batasi port 22 ke IP pengelola. Pisahkan mesin Apache, frontend dan backend bila dijalankan bersamaan.
- Tugas 11 jalankan bash ops/cek.sh pada Linux, dokumentasikan hasil dan penghentian resource.
- Tugas 14 unggah proyek ke /opt/PinjamKit pada backend. Cek node -v dan command -v node, sesuaikan ExecStart jika perlu. Salin ops/pinjamkit.service ke /etc/systemd/system/ lalu jalankan sudo systemctl daemon-reload dan sudo systemctl enable --now pinjamkit. Izinkan TCP 3000 dari security group frontend serta IP pemeriksa saat pengujian DNS langsung. Untuk bukti JSON langsung di mesin backend, gunakan npm ci dan npm run build jika perlu menyajikan UI di mesin itu. Masuk di origin backend lalu buka /api/barang. Tanpa sesi, respons yang benar adalah HTTP 401. Tutup akses langsung sesudahnya.
- Di frontend Ubuntu pasang nginx, salin isi dist hasil npm run build ke /var/www/pinjamkit, ganti placeholder di ops/nginx.conf dengan IP privat backend, lalu pasang sebagai /etc/nginx/sites-available/default. Jalankan sudo nginx -t && sudo systemctl reload nginx. Periksa http://DNS-FRONTEND/api dan halaman utama.
- Tugas 15 gunakan ops/alb.sh sebagai user data pada Ubuntu. Jangan gunakan mesin aplikasi dengan data di memori sebagai replika. Ikuti lembar kerja untuk pengujian.
- Sesudah dokumentasi, hapus aksi jadwal, turunkan min dan desired ASG ke nol, hapus ASG, ALB dan target group percobaan, hentikan permanen instance lab yang tersisa, lalu cek volume, alamat publik, template dan grup keamanan milik latihan. Jangan hapus resource bersama.
