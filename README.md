# 🇮🇩 Ragam Budaya Nusantara

Website game edukasi bertema **Pancasila (Sila ke-3: Persatuan Indonesia & Bhinneka Tunggal Ika)** untuk mahasiswa. 100% lokal (HTML + CSS + JavaScript murni), tanpa backend, tanpa database online, dan tanpa build tool.

## Cara Menjalankan
1. Buka folder `ragam-budaya-nusantara`.
2. Klik dua kali file **`index.html`** — game langsung berjalan di browser (Chrome, Edge, Firefox, Safari) melalui protokol `file://` tanpa perlu server lokal.
3. Semua data papan peringkat dan status pemain tersimpan otomatis di `localStorage` browser yang digunakan.

## Struktur Folder
```
ragam-budaya-nusantara/
├── index.html          # Struktur 4 layar utama, 2 popup, dan modal
├── style.css           # Gaya visual neo-brutalism playful + motif batik Kawung
├── script.js           # Logika game, timer, audio, konfeti, localStorage, CSV, PIN
├── data.js             # Data 6 kategori (48 item), daftar Prodi & Angkatan
├── credits.js          # Kredit sumber dan lisensi tiap gambar lokal
├── README.md           # Panduan singkat ini
└── assets/
    └── images/
        ├── permainan-tradisional/
        ├── pakaian-adat/
        ├── rumah-adat/
        ├── tarian-daerah/
        ├── alat-musik-tradisional/
        └── makanan-khas-daerah/
```

## Cara Mengubah Batas Waktu & PIN Admin
Buka file **`script.js`**, lalu edit konstanta di bagian paling atas file:

```javascript
const MAX_TIME_SECONDS = 180; // Batas waktu maksimal dalam detik (default: 180 = 3 menit)
const ADMIN_PIN = '1234';     // PIN panitia/admin untuk reset papan peringkat
```

Simpan file dan refresh browser.

## Cara Menambah atau Mengganti Item / Foto Kategori
1. **Ganti foto:** Timpa file `.jpg` yang ada di `assets/images/<kategori>/<nama-item>.jpg` dengan foto baru (disarankan lebar maks ~600px agar ringan).
2. **Edit atau tambah item:** Buka **`data.js`**, cari kategori yang diinginkan di `window.GAME_CATEGORIES`, lalu ubah atau tambahkan objek item:
   ```javascript
   {
     id: 'nama-unik',
     name: 'Nama Budaya',
     origin: 'Daerah Asal',
     image: 'assets/images/<kategori>/<nama-file>.jpg'
   }
   ```
3. **Perbarui kredit gambar:** Buka **`credits.js`** dan sesuaikan entri sumber/lisensi gambar di `window.IMAGE_CREDITS`.

## Fitur untuk Panitia / Acara Kampus
- **1 Identitas = 1x Main:** Kombinasi Nama + Prodi + Angkatan (tidak membedakan huruf besar/kecil) dicek otomatis agar tiap mahasiswa hanya bermain sekali.
- **Ekspor CSV:** Unduh papan peringkat sebagai file `.csv` (siap dibuka di Microsoft Excel / Google Sheets).
- **Reset Papan Peringkat:** Dilindungi PIN admin dan konfirmasi ganda.
- **Main Lagi (Pemain Baru):** Kembali ke halaman awal sehingga 1 laptop bisa dipakai bergiliran di booth/kelas.
