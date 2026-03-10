# Travel Story App

## Deskripsi Aplikasi

Travel Story App adalah aplikasi web sederhana yang digunakan untuk berbagi cerita perjalanan.  
Pengguna dapat melihat berbagai cerita perjalanan dari pengguna lain, melihat lokasi cerita pada peta, serta menyimpan cerita favorit agar dapat dibaca kembali.

---

## Fitur Aplikasi

Fitur utama yang terdapat pada aplikasi ini antara lain:

- Menampilkan daftar story perjalanan dari API
- Menambahkan atau mengupload story perjalanan
- Menampilkan lokasi story pada peta
- Melihat detail story
- Menyimpan story ke database lokal
- Menampilkan kembali story yang sudah disimpan
- Menghapus story dari daftar saved stories

---

## Teknologi yang Digunakan

Beberapa teknologi yang digunakan dalam pembuatan aplikasi ini antara lain:

- **JavaScript (ES6)**  
  Digunakan sebagai bahasa pemrograman utama untuk mengatur logika aplikasi.

- **HTML dan CSS**  
  Digunakan untuk membuat struktur dan tampilan antarmuka aplikasi.

- **Leaflet.js**  
  Digunakan untuk menampilkan peta dan marker lokasi story.

- **IndexedDB**  
  Digunakan sebagai database lokal untuk menyimpan story yang dipilih oleh pengguna.

- **idb**  
  Library yang digunakan untuk mempermudah pengelolaan IndexedDB.

- **Font Awesome**  
  Digunakan untuk menampilkan ikon pada tampilan aplikasi.

---

## Struktur Folder Utama Project

Struktur folder utama pada project ini adalah sebagai berikut:
```
src
├── scripts
│ ├── base
│ │ └── base-page.js
│ ├── data
│ │ ├── api.js
│ │ └── database.js
│ ├── pages
│ │ ├── add-story
│ │ │ └── add-story-page.js
│ │ ├── detail-page
│ │ │ └── detail-page.js
│ │ └── home
│ │ └── home-page.js
│ └── utils
│ ├── index.js
│ └── leaflet.js
```

Penjelasan struktur folder:

- **base**  
  Berisi class dasar yang digunakan oleh halaman lain.

- **data**  
  Berisi pengelolaan data seperti pengambilan data dari API dan pengelolaan database lokal.

- **pages**  
  Berisi halaman utama aplikasi seperti Add Story, halaman Home dan Detail Story.

- **utils**  
  Berisi fungsi bantuan seperti inisialisasi peta dan fungsi utilitas lainnya.

---

## Cara Menjalankan Aplikasi

Untuk menjalankan aplikasi ini secara lokal, langkah-langkahnya adalah sebagai berikut:

1. Download atau clone project ini ke komputer.
2. Buka folder project menggunakan terminal atau command prompt.
3. Install dependency yang dibutuhkan dengan menjalankan perintah:

npm install

4. Setelah proses instalasi selesai, jalankan aplikasi dengan perintah:

npm run dev

5. Setelah server berjalan, buka browser dan akses alamat yang ditampilkan pada terminal (biasanya http://localhost:5173).

