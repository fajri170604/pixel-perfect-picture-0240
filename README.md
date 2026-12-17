# TukarMart – Marketplace dan Tukar Tambah

Aplikasi web jual beli barang dengan fitur tukar tambah. Dibuat untuk tugas perkuliahan:
dua jenis pengguna (Admin dan Client), data contoh (mockup), dan seluruh perubahan
tersimpan di LocalStorage browser. Tidak memerlukan database maupun API berbayar.

## Akun demo

| Jenis akun | Email                  | Password    |
| ---------- | ---------------------- | ----------- |
| Admin      | `admin@tukarmart.com`  | `admin123`  |
| Client     | `client@tukarmart.com` | `client123` |

## Cara instalasi dan menjalankan (terminal VS Code)

Prasyarat: Node.js versi 20 atau lebih baru.

1. Buka folder proyek di VS Code, lalu buka terminal (`Ctrl` + `` ` ``).
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Jalankan aplikasi:
   ```bash
   npm run dev
   ```
4. Buka alamat yang muncul di terminal (biasanya `http://localhost:8080`).

Perintah lain: `npm run test` (pengujian) dan `npm run build` (versi produksi).

Untuk mengembalikan data ke kondisi awal, login sebagai Admin lalu tekan
**Reset Data Demo** di Dashboard Admin.

## Teknologi

React 19, Vite, TypeScript, Tailwind CSS v4, TanStack Router (navigasi antarhalaman),
dan LocalStorage untuk penyimpanan data.

## Halaman

| Alamat                | Halaman                                   |
| --------------------- | ----------------------------------------- |
| `/`                   | Beranda                                   |
| `/marketplace`        | Marketplace (cari, filter kategori/harga) |
| `/produk/:id`         | Detail produk                             |
| `/tukar-tambah`       | Ajukan tukar tambah                       |
| `/login`              | Login                                     |
| `/akun`               | Dashboard Client                          |
| `/akun/profil`        | Profil                                    |
| `/akun/produk`        | Produk Saya                               |
| `/akun/keranjang`     | Keranjang dan simulasi pembelian          |
| `/akun/transaksi`     | Riwayat transaksi                         |
| `/akun/tukar-tambah`  | Status permintaan tukar tambah            |
| `/admin`              | Dashboard Admin                           |
| `/admin/produk`       | Manajemen produk                          |
| `/admin/pengguna`     | Manajemen pengguna                        |
| `/admin/transaksi`    | Manajemen transaksi                       |
| `/admin/tukar-tambah` | Permintaan tukar tambah                   |

## Struktur folder

```text
├── public/                  favicon dan robots.txt
├── src/
│   ├── assets/              gambar banner dan gambar produk
│   ├── components/
│   │   ├── ui/              komponen dasar (tombol, input, dialog, …)
│   │   ├── site-layout.tsx  navbar dan footer halaman publik
│   │   ├── dashboard-shell.tsx   sidebar dashboard + pembatasan akses per jenis akun
│   │   ├── product-card.tsx      card produk
│   │   ├── product-manager.tsx   tabel tambah/edit/hapus produk
│   │   ├── product-form-dialog.tsx
│   │   ├── trade-card.tsx        card permintaan tukar tambah
│   │   └── bits.tsx              badge status, kartu statistik, dll.
│   ├── lib/
│   │   ├── seed.ts          data mockup (pengguna, produk, transaksi, tukar tambah)
│   │   ├── store.tsx        penyimpanan data + LocalStorage
│   │   ├── trade.ts         perhitungan selisih harga
│   │   ├── auth.ts          pencocokan akun dan halaman tujuan
│   │   ├── format.ts        format Rupiah dan tanggal
│   │   └── types.ts
│   ├── routes/              satu berkas per halaman (lihat tabel di atas)
│   ├── test/                pengujian
│   └── styles.css           warna dan tema
├── package.json
└── vite.config.ts
```
