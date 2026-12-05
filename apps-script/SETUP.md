# Sinkronisasi SiTUASI dengan Google Apps Script

Backend ini menyimpan daftar materi/tugas dan lampiran di Google Drive. Daftar materi/tugas dapat dibaca oleh pengunjung situs; perubahan dan unggahan hanya dapat dilakukan dengan kunci admin.

## 1. Buat dan siapkan Apps Script

1. Buka [script.google.com](https://script.google.com/) dan buat proyek baru.
2. Salin isi [`Code.gs`](./Code.gs) ke file `Code.gs`.
3. Tambahkan file HTML bernama `Bridge`, lalu salin isi [`Bridge.html`](./Bridge.html).
4. Simpan proyek, lalu pilih fungsi `setupSituasi` (tanpa garis bawah) di editor dan klik **Run**. Berikan izin Google Drive. Salin kunci admin dari execution log dan simpan secara pribadi.
5. Pilih **Deploy > New deployment > Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
6. Deploy, lalu salin URL web app yang berakhiran `/exec`.

## 2. Hubungkan GitHub Pages

1. Buka [`js/apps-script-config.js`](../js/apps-script-config.js) dan isi URL deployment:

   ```js
   window.SiTUASI_APPS_SCRIPT_URL = "https://script.google.com/macros/s/ID_DEPLOYMENT/exec";
   ```

2. Pastikan isi `ALLOWED_ORIGINS` di `Bridge.html` mencakup origin situs GitHub Pages, saat ini `https://leonchan9169.github.io`.
3. Unggah perubahan aplikasi ke repositori GitHub Pages dan tunggu deployment selesai.
4. Masuk sebagai admin, masukkan kunci dari execution log, lalu klik **Gunakan kunci**.
5. Saat cloud masih kosong, klik **Salin data lokal ke cloud** satu kali. Perubahan berikutnya pada tugas/materi akan tersinkron otomatis.

## Lampiran dan keamanan

- Unggahan langsung dari admin dibatasi 5 MB per file. File disimpan di Drive dan diatur agar dapat dibuka oleh siapa saja yang memiliki link.
- File lebih besar dapat diunggah ke Drive secara manual, lalu link-nya ditempel pada kolom Google Drive.
- Jangan menaruh kunci admin di repositori atau membagikannya. Kunci disimpan di Script Properties pada Apps Script dan dimasukkan di admin saat dibutuhkan.
- Akun mahasiswa dan catatan pengumpulan masih memakai penyimpanan lokal browser; backend ini menyinkronkan tugas, materi, dan lampirannya.
