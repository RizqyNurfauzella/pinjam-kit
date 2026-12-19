<p align="center">
  <img src="frontend/public/pinjamkit.svg" width="88" alt="Logo PinjamKit">
</p>
<h1 align="center">PinjamKit</h1>
<p align="center">
  Petugas laboratorium kampus dapat mengecek ketersediaan alat, mencatat siapa yang meminjam, dan menandai pengembalian dalam satu dasbor.
</p>

## Kelompok Nia Pren

**Telkom University** · S1 Informatika · Komputasi Awan dan Terdistribusi · 2026

| No. | Anggota |
|:---:|---|
| 1 | Krisnia Syahwadani |
| 2 | Siti Zahra Alysa Shafiyyah |
| 3 | Fajar Nurrohman Sahab |
| 4 | Rizqy Nurfauzella |

## Fitur

| Bagian | Fungsi |
|---|---|
| Katalog | Cari enam contoh alat berdasarkan nama atau kategori, lalu lihat foto dan panduan peminjaman. |
| Akun petugas | Daftar, masuk, dan keluar. Sesi berlaku dua jam. |
| Profil | Buka inisial di navigasi untuk melihat nama dan email akun yang sedang aktif. |
| Dasbor | Lihat jumlah unit tersedia, unit dipinjam, dan peminjam terdaftar. |
| Barang dan peminjam | Tambah, lihat, ubah, dan hapus data yang tidak terikat transaksi. |
| Transaksi | Catat peminjaman dan pengembalian. Satu unit hanya boleh memiliki satu pinjaman aktif. |

## Instalasi

Siapkan **Git**, **Node.js 22.12+ atau 24 LTS**, dan **npm**.

```sh
git clone https://github.com/RizqyNurfauzella/pinjam-kit.git
cd pinjam-kit
npm ci
npm start
```

Buka [PinjamKit lokal](http://127.0.0.1:3000), pilih **Daftar petugas**, lalu masuk dengan akun latihan. Gunakan kata sandi minimal 12 karakter. Saat menambah barang, pilih foto ilustrasi dari galeri.

> [!IMPORTANT]
> Semua petugas berbagi inventaris. Akun, sesi, dan perubahan data tersimpan di memori satu proses dan hilang saat server dimulai ulang. Gunakan data fiktif.

## Pengembangan

| Perintah | Kegunaan |
|---|---|
| `npm run api` | Jalankan Express 5 di terminal pertama. |
| `npm run dev` | Jalankan React 19 dan Tailwind CSS 4 dengan Vite 7 di terminal kedua. |
| `npm test` | Uji autentikasi, CRUD, integritas data, dan hasil build. |
| `npm run build` | Buat situs statis di `dist/`. |
| `npm start` | Bangun frontend lalu jalankan aplikasi dan API bersama. |

Salin [`.env.example`](.env.example) menjadi `.env` untuk mengatur `HOST` dan `PORT`. Mulai ulang kedua proses setelah mengubah konfigurasi.

<details>
<summary><strong>API dan deployment</strong></summary>

- **API** — `/api/barang`, `/api/peminjam`, dan `/api/pinjam` memerlukan sesi. Gunakan GET/POST pada koleksi dan GET/PUT/DELETE pada `/:id`. Kirim JSON untuk operasi tulis.
- **[Vercel](https://pinjamkit-nia-pren.vercel.app/)** — Deploy dari root proyek dengan preset Vite. `vercel.json` mengarahkan `/api/*` ke Express di `api/index.js`. Gunakan [Daftar](https://pinjamkit-nia-pren.vercel.app/daftar) lalu masuk untuk mengelola inventaris. Data latihan hanya ada di memori tiap instans dan bisa hilang saat instans berganti.
- **EC2** — Sesuaikan [Nginx](ops/nginx.conf) dengan IP privat backend. Untuk [systemd](ops/pinjamkit.service), isi `TRUSTED_PROXY_IP` di `/etc/pinjamkit.env` dengan IP privat Nginx saja. Batasi akses backend ke proxy tepercaya. Aktifkan `COOKIE_SECURE=1` untuk HTTPS.
- **Praktik** — Gunakan [cek.sh](ops/cek.sh) untuk memeriksa mesin Linux dan [alb.sh](ops/alb.sh) untuk target Apache terpisah. Hindari replikasi API karena sesi dan data tidak dibagikan antarproses.

</details>
