# Frist Digital Store — Top-Up Pulsa Reguler All Operator

Website frontend statis multi-halaman untuk **Frist Digital Store**, layanan informasi katalog top-up pulsa reguler semua operator (Telkomsel, Indosat, XL, Axis, Tri, dan Smartfren) serta pusat layanan pengaduan dan saran pelanggan.

Proyek ini disusun sebagai **Proyek Akhir (UAS P16)** mata kuliah **Pemrograman Web 1**.

---

## Identitas Mahasiswa & Proyek

* **Nama Proyek:** Frist Digital Store
* **Nama Mahasiswa:** Muhamad Faris Abdillah
* **NIM:** 60225094
* **Kelas:** Informatika C
* **Program Studi:** S1 Informatika, Fakultas Sains dan Teknologi, UIN K.H. Abdurrahman Wahid Pekalongan
* **Repository GitHub:** `https://github.com/m-farisabdillah/<nama-repository>` *(sesuaikan dengan nama repo)*
* **Live URL (GitHub Pages):** `https://m-farisabdillah.github.io/<nama-repository>/` *(isi setelah deploy)*
* **Commit Hash Final:** `<isi-commit-hash-final>` *(jalankan `git rev-parse --short HEAD`)*

---

## Target Pengguna & Tujuan Proyek

* **Target Pengguna:** Mahasiswa, pelajar, dan masyarakat umum (khususnya di area Pemalang, Pekalongan, dan sekitarnya) yang membutuhkan informasi nominal, harga pulsa reguler lintas operator, panduan awalan nomor (*prefix*), serta saluran pengaduan transaksi.
* **Tujuan:** Menyediakan katalog pulsa reguler yang transparan, responsif di berbagai ukuran layar (HP, tablet, dan desktop), mudah dinavigasi, serta dilengkapi formulir pengaduan dan saran dengan validasi aksesibel.

---

## Struktur Halaman & Fitur Utama

Website terdiri dari 5 halaman HTML semantik yang saling terhubung melalui navigasi utama dan footer:

1. **Beranda (`index.html`)**
   * Pengenalan layanan **Frist Digital Store**, ringkasan operator yang didukung, keunggulan layanan, serta bagian **Produk Pulsa Unggulan** yang dimuat secara dinamis dari `data/products.json`.
2. **Tentang (`tentang.html`)**
   * Profil layanan, jangkauan area operasional, jam layanan (06.00 – 23.00 WIB), metode pembayaran non-tunai (QRIS, DANA, GoPay, ShopeePay, Transfer Bank), serta informasi ketentuan layanan.
3. **Produk (`produk.html`)**
   * **Katalog Pulsa Reguler Dinamis:** Mengambil data dari `data/products.json` secara asinkron menggunakan `fetch()` dan `async/await`.
   * **Filter Kategori Operator & Penyimpanan Lokal:** Tombol filter (*Semua, Telkomsel, Indosat, XL, Axis, Tri, Smartfren*) yang menyimpan pilihan terakhir pengguna ke `localStorage` dalam format JSON.
   * **Penanganan 4 State UI:** Mendukung tampilan `loading`, `success`, `empty` (dapat diuji pada kategori **Axis**), dan `error` lengkap dengan tombol *Coba Lagi*.
   * **Tabel Panduan Prefix Operator:** Tabel aksesibel (`<caption>`, `scope="col"`, `scope="row"`) berisi daftar awalan nomor setiap operator.
4. **Galeri (`galeri.html`)**
   * Dokumentasi visual aktivitas layanan dan operasional toko menggunakan elemen semantik `<figure>` dan `<figcaption>`.
5. **Kontak (`kontak.html`)**
   * **Validasi Form Real-Time & Aksesibel:** Validasi langsung (`input`, `blur`) dan saat pengiriman menggunakan *Constraint Validation API*, atribut `aria-invalid`, `aria-describedby`, `aria-live`, serta pemindahan fokus otomatis ke *field* tidak valid pertama.
   * **Penyimpanan Draf & Riwayat Lokal (`localStorage`):** Menyimpan draf ketikan sementara (`frist_kontak_draft`), pilihan kategori terakhir (`frist_last_jenis_pesan`), serta riwayat aduan/saran terkirim (`frist_kontak_riwayat`) dalam format JSON dengan penanganan `try...catch`.
   * **Preview Aman:** Menampilkan ringkasan pesan terkirim secara aman menggunakan DOM API (`textContent`).

---

## Struktur Folder Proyek

```text
├── index.html
├── tentang.html
├── produk.html
├── galeri.html
├── kontak.html
├── README.md
├── assets/
│   ├── gambar/
│   │   ├── logo-website.png
│   │   ├── telkomsel.png
│   │   ├── indosat.png
│   │   ├── xl.png
│   │   ├── tri.png
│   │   ├── smartfren.png
│   │   └── ... (foto dokumentasi galeri)
│   └── vendor/
│       └── bootstrap/
│           ├── bootstrap.min.css
│           └── bootstrap.bundle.min.js
├── css/
│   └── style.css
├── data/
│   └── products.json
└── js/
    ├── produk.js
    └── kontak.js