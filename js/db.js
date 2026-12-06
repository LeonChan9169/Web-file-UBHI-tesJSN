/* db.js — adaptor data untuk index.html (login), dashboard.html, dan admin.html.
   Saat Apps Script aktif, daftar akun dan autentikasi memakai cloud; localStorage hanya menyimpan sesi dan data demo/offline. */
const DB=(()=>{
"use strict";
const K="situasi.db",SS="situasi.sesi",KM="situasi.kumpul",JAM=36e5,pad=n=>String(n).padStart(2,"0");
const baca=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const tulis=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const loc=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`};
const iso=h=>loc(Date.now()+h*JAM);
let pengumpulanCloud={};

/* Password disimpan sebagai hash + salt, bukan teks asli */
function cyrb(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
 a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(16)}
async function hash(pw,salt){const s=salt+":"+pw;
 try{if(globalThis.crypto&&crypto.subtle){const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return "s:"+[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,"0")).join("")}}catch(e){}
 return "c:"+cyrb(s)}

/* Data contoh. Versi data = 4: dibuat saat pertama dibuka; data versi lama hanya ditambah contoh baru (data Anda tidak dihapus) */
const T0=[ // [judul, mata kuliah, keterangan, mulai (jam dari sekarang), deadline (jam dari sekarang)]
 ["Tugas Kecerdasan Buatan: Algoritma A*","Kecerdasan Buatan","Implementasikan algoritma pencarian A* untuk mencari rute terpendek pada peta grid 10x10. Kumpulkan kode program dan laporan singkat (PDF) berisi analisis heuristik yang dipakai.",-48,72],
 ["Tugas Algoritma Pemrograman: Struktur Perulangan","Algoritma Pemrograman","Selesaikan 10 soal latihan perulangan (for, while, do-while) pada lampiran. Sertakan flowchart untuk soal nomor 5 dan 8.",-24,30],
 ["Tugas Interaksi Manusia dan Komputer: Analisis Antarmuka","Interaksi Manusia dan Komputer","Pilih satu aplikasi mobile, lalu analisis antarmukanya berdasarkan 8 aturan emas Shneiderman. Minimal 3 tangkapan layar.",-200,-20],
 ["Tugas Jaringan Komputer Dasar: Subnetting","Jaringan Komputer Dasar","Rancang pembagian subnet untuk 4 departemen dengan metode VLSM. Tampilkan tabel alamat jaringan, broadcast, dan rentang host.",-10,140],
 ["Esai Pengantar Teknologi Informasi","Pengantar Teknologi Informasi","Tulis esai 800–1000 kata tentang dampak kecerdasan buatan terhadap dunia pendidikan. Gunakan minimal 3 referensi.",-6,200],
 ["Tugas Kecerdasan Buatan: Logika Proposisional","Kecerdasan Buatan","Ubah 8 pernyataan bahasa alami ke logika proposisional, buat tabel kebenarannya, lalu buktikan kesetaraan dua kalimat dengan hukum De Morgan.",-300,-130],
 ["Tugas Kecerdasan Buatan: Jaringan Saraf Tiruan","Kecerdasan Buatan","Latih perceptron sederhana untuk gerbang AND dan OR, lalu jelaskan perubahan bobot pada setiap iterasi dalam bentuk tabel.",-4,216],
 ["Tugas Algoritma Pemrograman: Percabangan","Algoritma Pemrograman","Buat program kalkulator sederhana memakai if-else dan switch-case. Kumpulkan kode sumber dan tangkapan layar hasil uji 5 kasus.",-420,-260],
 ["Tugas Interaksi Manusia dan Komputer: Wireframe Aplikasi","Interaksi Manusia dan Komputer","Rancang wireframe 5 layar aplikasi perpustakaan kampus (beranda, pencarian, detail buku, peminjaman, profil), lalu ekspor sebagai PDF.",-60,96],
 ["Tugas Jaringan Komputer Dasar: Topologi Jaringan","Jaringan Komputer Dasar","Gambarkan dan jelaskan lima topologi jaringan (bus, star, ring, mesh, tree) beserta kelebihan, kekurangan, dan contoh penggunaannya.",-380,-210],
 ["Tugas Pengantar TI: Sejarah Komputer","Pengantar Teknologi Informasi","Buat linimasa perkembangan komputer dari generasi pertama sampai kelima, minimal 10 peristiwa penting, dalam satu halaman.",-500,-330],
 ["Tugas Perawatan dan Perbaikan Komputer: Perakitan PC","Perawatan dan Perbaikan Komputer","Susun daftar komponen PC kantor dengan anggaran Rp6.000.000, jelaskan alasan pemilihan tiap komponen, dan periksa kompatibilitas soket, RAM, dan PSU.",-30,168],
 ["Tugas Perawatan dan Perbaikan Komputer: Diagnosa Kerusakan","Perawatan dan Perbaikan Komputer","Dokumentasikan tiga kasus kerusakan umum (tidak menyala, layar hitam, lambat) beserta langkah diagnosis dan solusinya.",-250,-60]];
const M0=[ // [judul, mata kuliah, keterangan, ukuran KB, diunggah (jam dari sekarang)]
 ["Pengantar Kecerdasan Buatan","Kecerdasan Buatan","Sejarah, definisi, dan cabang-cabang kecerdasan buatan beserta contoh penerapannya.",1820,-120],
 ["Pencarian dan Heuristik","Kecerdasan Buatan","Pencarian buta vs. terinformasi: BFS, DFS, Greedy, dan A*. Dilengkapi contoh soal.",1385,-30],
 ["Struktur Perulangan","Algoritma Pemrograman","Perulangan for, while, dan do-while, serta kapan memakai masing-masing.",560,-40],
 ["Prinsip Desain Antarmuka","Interaksi Manusia dan Komputer","Prinsip desain, 8 aturan emas Shneiderman, dan heuristik Nielsen.",1890,-100],
 ["Subnetting dan VLSM","Jaringan Komputer Dasar","Konsep subnet mask, CIDR, dan pembagian jaringan dengan VLSM.",940,-200],
 ["Logika dan Representasi Pengetahuan","Kecerdasan Buatan","Logika proposisional dan predikat, tabel kebenaran, serta cara merepresentasikan pengetahuan.",2105,-700],
 ["Jaringan Saraf Tiruan","Kecerdasan Buatan","Neuron buatan, fungsi aktivasi, perceptron, dan dasar propagasi balik.",1245,-60],
 ["Deep Learning","Kecerdasan Buatan","Arsitektur jaringan dalam: CNN dan RNN, serta contoh penerapannya pada citra dan teks.",2310,-20],
 ["Variabel dan Tipe Data","Algoritma Pemrograman","Deklarasi variabel, tipe data dasar, konversi tipe, dan operator.",620,-380],
 ["Struktur Percabangan","Algoritma Pemrograman","If, if-else, else-if bertingkat, dan switch-case dengan contoh kasus.",705,-230],
 ["Pengantar Interaksi Manusia dan Komputer","Interaksi Manusia dan Komputer","Ruang lingkup IMK, pengguna, tugas, dan konteks penggunaan.",1520,-1300],
 ["Topologi dan Model OSI","Jaringan Komputer Dasar","Topologi jaringan dan tujuh lapisan model OSI beserta fungsi tiap lapisan.",1130,-420],
 ["Sejarah Teknologi Informasi","Pengantar Teknologi Informasi","Perkembangan alat hitung dan komputer dari abakus sampai era komputasi awan.",780,-900],
 ["Pengenalan Komponen Perangkat Keras","Perawatan dan Perbaikan Komputer","Prosesor, RAM, penyimpanan, motherboard, dan PSU: fungsi dan cara memilihnya.",1640,-650],
 ["Troubleshooting Dasar","Perawatan dan Perbaikan Komputer","Alur diagnosis kerusakan komputer dan daftar periksa sebelum membawa ke teknisi.",1010,-90]];
const mkT=a=>({id:uid(),judul:a[0],mk:a[1],ket:a[2],mulai:iso(a[3]),deadline:iso(a[4]),berkas:null,dibuat:Date.now()+a[3]*JAM});
const mkM=a=>({id:uid(),judul:a[0],mk:a[1],ket:a[2],kb:a[3],berkas:null,tgl:iso(a[4]),dibuat:Date.now()+a[4]*JAM});

/* Data contoh tambahan yang tersebar Januari sampai Desember (tahun berjalan). Tanggal ditulis absolut lewat tg(bulan, hari, jam, menit); deadline tugas pukul 23.59.
   Materi yang tanggalnya belum tiba (mis. Desember saat ini masih November) disimpan, tetapi baru tampil di dashboard mahasiswa pada tanggalnya (lihat terapkan). */
const Y0=new Date().getFullYear(),tg=(b,h,j=23,m=59)=>`${Y0}-${pad(b)}-${pad(h)}T${pad(j)}:${pad(m)}`;
const T1=[ // [judul, mata kuliah, keterangan, mulai, deadline]
 ["Tugas Pengantar TI: Sistem Bilangan","Pengantar Teknologi Informasi","Konversikan 10 bilangan antar sistem biner, oktal, desimal, dan heksadesimal, lalu tunjukkan langkah perhitungannya.",tg(1,5,8,0),tg(1,16)],
 ["Tugas Algoritma Pemrograman: Variabel dan Tipe Data","Algoritma Pemrograman","Buat program yang membaca nama, umur, dan tinggi badan, lalu menampilkannya dengan tipe data yang sesuai. Sertakan tangkapan layar hasil.",tg(1,12,8,0),tg(1,23)],
 ["Tugas Jaringan Komputer Dasar: Model OSI","Jaringan Komputer Dasar","Petakan tujuh lapisan model OSI ke protokol dan perangkat yang bekerja pada tiap lapisan dalam bentuk tabel.",tg(2,2,8,0),tg(2,13)],
 ["Tugas Interaksi Manusia dan Komputer: Persona Pengguna","Interaksi Manusia dan Komputer","Susun dua persona pengguna untuk aplikasi perpustakaan kampus lengkap dengan tujuan, kebutuhan, dan hambatannya.",tg(2,9,8,0),tg(2,25)],
 ["Tugas Kecerdasan Buatan: Pencarian Buta BFS dan DFS","Kecerdasan Buatan","Telusuri graf contoh dengan BFS dan DFS, tuliskan urutan simpul yang dikunjungi, lalu bandingkan kompleksitas keduanya.",tg(3,2,8,0),tg(3,13)],
 ["Tugas Perawatan dan Perbaikan Komputer: Pengenalan Komponen","Perawatan dan Perbaikan Komputer","Identifikasi komponen utama pada gambar motherboard dan jelaskan fungsi tiap komponen secara singkat.",tg(3,9,8,0),tg(3,27)],
 ["Tugas Algoritma Pemrograman: Array dan Pencarian","Algoritma Pemrograman","Simpan 10 nilai ujian dalam array, hitung rata-rata dan nilai tertinggi, lalu cari nilai tertentu dengan pencarian linear.",tg(4,6,8,0),tg(4,17)],
 ["Tugas Pengantar TI: Perangkat Lunak dan Lisensi","Pengantar Teknologi Informasi","Bandingkan perangkat lunak berbayar, gratis, dan sumber terbuka beserta contoh dan jenis lisensinya.",tg(4,13,8,0),tg(4,24)],
 ["Tugas Jaringan Komputer Dasar: Pengalamatan IPv4","Jaringan Komputer Dasar","Tentukan kelas, alamat jaringan, dan alamat broadcast untuk 8 alamat IPv4 yang diberikan.",tg(5,4,8,0),tg(5,15)],
 ["Tugas Interaksi Manusia dan Komputer: Evaluasi Heuristik","Interaksi Manusia dan Komputer","Evaluasi sebuah situs web kampus dengan 10 heuristik Nielsen, lalu urutkan temuan berdasarkan tingkat keparahannya.",tg(5,11,8,0),tg(5,22)],
 ["Tugas Kecerdasan Buatan: Representasi Pengetahuan","Kecerdasan Buatan","Rancang jaringan semantik untuk domain akademik (mahasiswa, dosen, matakuliah) dan jelaskan relasi antarnode.",tg(6,2,8,0),tg(6,12)],
 ["Tugas Perawatan dan Perbaikan Komputer: Instalasi Sistem Operasi","Perawatan dan Perbaikan Komputer","Dokumentasikan langkah instalasi sistem operasi pada mesin virtual, dari pembuatan media instalasi sampai konfigurasi awal.",tg(6,8,8,0),tg(6,19)],
 ["Tugas Algoritma Pemrograman: Fungsi dan Prosedur","Algoritma Pemrograman","Pecah program kalkulator menjadi minimal lima fungsi, lalu jelaskan parameter dan nilai kembalian tiap fungsi.",tg(7,6,8,0),tg(7,17)],
 ["Tugas Pengantar TI: Keamanan Informasi","Pengantar Teknologi Informasi","Susun panduan satu halaman tentang kata sandi yang kuat, verifikasi dua langkah, dan cara mengenali phishing.",tg(7,13,8,0),tg(7,24)],
 ["Tugas Jaringan Komputer Dasar: Konfigurasi Router","Jaringan Komputer Dasar","Rancang konfigurasi router untuk dua jaringan lokal pada simulator, uji konektivitas dengan ping, dan tampilkan hasilnya.",tg(8,3,8,0),tg(8,14)],
 ["Tugas Interaksi Manusia dan Komputer: Prototipe Kertas","Interaksi Manusia dan Komputer","Buat prototipe kertas tiga layar aplikasi pemesanan kantin, lalu ujikan kepada dua orang pengguna.",tg(8,10,8,0),tg(8,21)],
 ["Tugas Kecerdasan Buatan: Klasifikasi dengan k-NN","Kecerdasan Buatan","Klasifikasikan lima data uji dengan k-NN (k=3) pada dataset kecil yang diberikan dan tunjukkan perhitungan jaraknya.",tg(9,7,8,0),tg(9,18)],
 ["Tugas Perawatan dan Perbaikan Komputer: Perawatan Berkala","Perawatan dan Perbaikan Komputer","Susun jadwal dan prosedur perawatan berkala laboratorium komputer, lengkap dengan daftar alat dan bahan.",tg(9,14,8,0),tg(9,25)],
 ["Tugas Algoritma Pemrograman: Pengurutan","Algoritma Pemrograman","Implementasikan bubble sort dan selection sort, lalu bandingkan jumlah perbandingan pada data yang sama.",tg(10,5,8,0),tg(10,16)],
 ["Tugas Pengantar TI: Komputasi Awan","Pengantar Teknologi Informasi","Jelaskan model layanan IaaS, PaaS, dan SaaS, masing-masing dengan dua contoh layanan nyata.",tg(10,12,8,0),tg(10,23)],
 ["Tugas Jaringan Komputer Dasar: Keamanan Jaringan","Jaringan Komputer Dasar","Identifikasi tiga ancaman umum pada jaringan kampus (sniffing, spoofing, DoS) beserta cara pencegahannya.",tg(11,2,8,0),tg(11,13)],
 ["Tugas Interaksi Manusia dan Komputer: Uji Kegunaan","Interaksi Manusia dan Komputer","Uji kegunaan prototipe Anda dengan tiga skenario tugas, lalu catat waktu penyelesaian dan kesalahan pengguna.",tg(11,9,8,0),tg(11,20)],
 ["Tugas Kecerdasan Buatan: Studi Kasus Etika AI","Kecerdasan Buatan","Analisis satu kasus penggunaan AI di bidang pendidikan dari sisi bias, privasi, dan akuntabilitas.",tg(12,7,8,0),tg(12,18)],
 ["Tugas Perawatan dan Perbaikan Komputer: Laporan Akhir Praktikum","Perawatan dan Perbaikan Komputer","Gabungkan seluruh dokumentasi praktikum semester ini menjadi satu laporan akhir lengkap dengan kata pengantar dan daftar isi.",tg(12,14,8,0),tg(12,23)]];
const M1=[ // [judul, mata kuliah, keterangan, ukuran KB, tanggal unggah]
 ["Sistem Bilangan dan Konversi","Pengantar Teknologi Informasi","Sistem bilangan biner, oktal, desimal, dan heksadesimal beserta cara konversinya.",640,tg(1,5,8,0)],
 ["Pengenalan Algoritma dan Flowchart","Algoritma Pemrograman","Pengertian algoritma, ciri-cirinya, dan cara menggambarkannya dengan flowchart dan pseudocode.",710,tg(1,8,8,0)],
 ["Protokol dan Perangkat Jaringan","Jaringan Komputer Dasar","Protokol umum (HTTP, DNS, DHCP) dan perangkat jaringan seperti switch, router, dan access point.",1260,tg(2,3,8,0)],
 ["Persona dan Riset Pengguna","Interaksi Manusia dan Komputer","Metode wawancara, observasi, dan survei untuk memahami pengguna, serta cara menyusun persona.",1480,tg(2,10,8,0)],
 ["Pencarian Buta: BFS dan DFS","Kecerdasan Buatan","Cara kerja BFS dan DFS pada graf dan pohon, lengkap dengan perbandingan kompleksitasnya.",1120,tg(3,3,8,0)],
 ["Anatomi Motherboard","Perawatan dan Perbaikan Komputer","Bagian-bagian motherboard, jenis soket, slot ekspansi, dan konektor yang umum dijumpai.",1730,tg(3,10,8,0)],
 ["Array dan Pencarian Data","Algoritma Pemrograman","Deklarasi array satu dimensi, penelusuran elemen, serta pencarian linear dan biner.",820,tg(4,7,8,0)],
 ["Perangkat Lunak dan Lisensi","Pengantar Teknologi Informasi","Jenis perangkat lunak sistem dan aplikasi, serta perbedaan lisensi berbayar, gratis, dan sumber terbuka.",590,tg(4,14,8,0)],
 ["Alamat IPv4 dan Kelas Jaringan","Jaringan Komputer Dasar","Struktur alamat IPv4, kelas A sampai C, alamat privat, dan alamat khusus.",880,tg(5,5,8,0)],
 ["Evaluasi Heuristik Nielsen","Interaksi Manusia dan Komputer","Sepuluh heuristik usability Nielsen beserta contoh pelanggarannya pada antarmuka nyata.",1350,tg(5,12,8,0)],
 ["Jaringan Semantik dan Frame","Kecerdasan Buatan","Cara merepresentasikan pengetahuan dengan jaringan semantik dan frame beserta contohnya.",1560,tg(6,2,8,0)],
 ["Instalasi Sistem Operasi","Perawatan dan Perbaikan Komputer","Tahapan instalasi sistem operasi, partisi disk, dan konfigurasi awal pada mesin fisik maupun virtual.",1980,tg(6,9,8,0)],
 ["Fungsi dan Prosedur","Algoritma Pemrograman","Mendefinisikan fungsi dan prosedur, parameter, nilai kembalian, serta ruang lingkup variabel.",760,tg(7,7,8,0)],
 ["Keamanan Informasi Dasar","Pengantar Teknologi Informasi","Prinsip kerahasiaan, integritas, dan ketersediaan, ancaman umum, serta kebiasaan aman berinternet.",930,tg(7,14,8,0)],
 ["Konfigurasi Dasar Router","Jaringan Komputer Dasar","Perintah dasar konfigurasi router, pengalamatan antarmuka, dan pengujian konektivitas dengan ping.",1420,tg(8,4,8,0)],
 ["Prototipe dan Wireframe","Interaksi Manusia dan Komputer","Tingkat kedetailan prototipe (low-fidelity sampai high-fidelity) dan alat bantu pembuatannya.",1690,tg(8,11,8,0)],
 ["Pembelajaran Mesin Dasar","Kecerdasan Buatan","Perbedaan pembelajaran terawasi dan tak terawasi, serta pengantar algoritma k-NN.",1870,tg(9,8,8,0)],
 ["Perawatan Berkala Komputer","Perawatan dan Perbaikan Komputer","Jadwal dan prosedur perawatan perangkat keras dan perangkat lunak, termasuk pembersihan dan pembaruan.",1090,tg(9,15,8,0)],
 ["Algoritma Pengurutan","Algoritma Pemrograman","Bubble sort, selection sort, dan insertion sort beserta ilustrasi langkah demi langkah.",970,tg(10,6,8,0)],
 ["Komputasi Awan dan Layanannya","Pengantar Teknologi Informasi","Model layanan IaaS, PaaS, dan SaaS, serta keuntungan dan risiko penggunaan komputasi awan.",1210,tg(10,13,8,0)],
 ["Keamanan Jaringan Dasar","Jaringan Komputer Dasar","Ancaman umum pada jaringan, firewall, dan praktik pengamanan jaringan kampus.",1330,tg(11,3,8,0)],
 ["Uji Kegunaan (Usability Testing)","Interaksi Manusia dan Komputer","Merencanakan skenario uji, merekrut partisipan, dan menganalisis hasil uji kegunaan.",1540,tg(11,10,8,0)],
 ["Etika dan Bias dalam Kecerdasan Buatan","Kecerdasan Buatan","Isu bias data, privasi, dan akuntabilitas pada sistem AI beserta kerangka etika yang umum dipakai.",1690,tg(12,1,8,0)],
 ["Panduan Penyusunan Laporan Praktikum","Perawatan dan Perbaikan Komputer","Struktur laporan praktikum, tata cara penulisan, dan kelengkapan lampiran.",860,tg(12,2,8,0)]];
/* Tugas tambahan agar jumlah tugas tiap bulan TIDAK rata (T1 saja = 2 tugas per bulan).
   Jumlah akhir per bulan (T1 + T2): Jan 2, Feb 5, Mar 3, Apr 2, Mei 6, Jun 3, Jul 4, Agu 2, Sep 5, Okt 3, Nov 2, Des 2.
   Semua judul, topik, dan tanggal deadline berbeda satu sama lain; beberapa deadline sengaja tidak pukul 23.59. */
const T2=[ // [judul, mata kuliah, keterangan, mulai, deadline]
 ["Tugas Algoritma Pemrograman: Flowchart dan Pseudocode","Algoritma Pemrograman","Ubah tiga masalah sehari-hari (menghitung diskon belanja, menentukan kelulusan, mencari bilangan terbesar dari tiga angka) menjadi flowchart dan pseudocode.",tg(2,5,8,0),tg(2,18)],
 ["Tugas Perawatan dan Perbaikan Komputer: Keselamatan Kerja dan Peralatan Servis","Perawatan dan Perbaikan Komputer","Susun daftar peralatan servis dasar (obeng, gelang antistatis, kuas, pasta termal) beserta fungsinya, lalu tulis prosedur keselamatan kerja saat membongkar komputer.",tg(2,12,13,0),tg(2,21)],
 ["Tugas Kecerdasan Buatan: Agen Cerdas dan Lingkungannya","Kecerdasan Buatan","Pilih tiga contoh agen (termostat, mobil otonom, asisten suara), lalu tentukan jenis agen, sensor, aktuator, dan karakteristik lingkungannya (PEAS).",tg(2,16,10,0),tg(2,27,17,0)],
 ["Tugas Pengantar TI: Gerbang Logika dan Aljabar Boolean","Pengantar Teknologi Informasi","Gambarkan rangkaian gerbang AND, OR, NOT, NAND, dan XOR, lengkapi tabel kebenarannya, lalu sederhanakan dua ekspresi Boolean yang diberikan.",tg(3,16,8,0),tg(3,20)],
 ["Tugas Pengantar TI: Literasi Informasi dan Pencarian Web","Pengantar Teknologi Informasi","Cari informasi tentang satu topik teknologi memakai operator pencarian lanjutan, nilai kredibilitas lima sumber dengan kriteria CRAAP, lalu tuliskan daftar pustakanya.",tg(5,2,8,0),tg(5,9)],
 ["Tugas Algoritma Pemrograman: Array Dua Dimensi","Algoritma Pemrograman","Simpan nilai tiga mahasiswa untuk empat matakuliah dalam array dua dimensi, tampilkan dalam bentuk tabel, lalu hitung rata-rata tiap mahasiswa dan tiap matakuliah.",tg(5,8,8,0),tg(5,19)],
 ["Tugas Kecerdasan Buatan: Minimax pada Permainan Tic-Tac-Toe","Kecerdasan Buatan","Bangun pohon permainan tic-tac-toe sedalam tiga tingkat dari kondisi papan yang diberikan, hitung nilai minimax tiap simpul, lalu tunjukkan cabang yang dipangkas dengan alfa-beta.",tg(5,14,10,0),tg(5,26,12,0)],
 ["Tugas Perawatan dan Perbaikan Komputer: Pengujian Catu Daya dengan Multimeter","Perawatan dan Perbaikan Komputer","Ukur tegangan keluaran catu daya (jalur 3,3 V, 5 V, dan 12 V) memakai multimeter, catat hasilnya dalam tabel, lalu nilai apakah masih dalam batas toleransi.",tg(5,18,8,0),tg(5,29)],
 ["Tugas Jaringan Komputer Dasar: Kabel UTP Straight dan Crossover","Jaringan Komputer Dasar","Susun urutan warna kabel UTP standar T568A dan T568B untuk kabel straight dan crossover, jelaskan kapan masing-masing dipakai, dan lampirkan foto hasil crimping.",tg(6,15,8,0),tg(6,26)],
 ["Tugas Kecerdasan Buatan: Sistem Pakar Berbasis Aturan","Kecerdasan Buatan","Rancang basis aturan JIKA-MAKA (minimal 8 aturan) untuk mendiagnosis kerusakan laptop, lalu telusuri satu kasus dengan forward chaining dan backward chaining.",tg(7,1,8,0),tg(7,10)],
 ["Tugas Interaksi Manusia dan Komputer: Tata Letak dan Warna","Interaksi Manusia dan Komputer","Redesain halaman login aplikasi pilihan Anda dengan memperhatikan kontras warna, tipografi, dan prinsip Gestalt; tampilkan perbandingan sebelum dan sesudah.",tg(7,15,8,0),tg(7,30)],
 ["Tugas Algoritma Pemrograman: Rekursi","Algoritma Pemrograman","Tulis fungsi rekursif untuk menghitung faktorial dan deret Fibonacci, lalu gambarkan jejak pemanggilan fungsi untuk n = 5.",tg(9,1,8,0),tg(9,9)],
 ["Tugas Pengantar TI: Dasar Basis Data","Pengantar Teknologi Informasi","Rancang tabel mahasiswa, matakuliah, dan nilai, tentukan kunci utama dan kunci tamu, lalu gambarkan relasi antartabelnya dalam diagram sederhana.",tg(9,8,13,0),tg(9,14)],
 ["Tugas Jaringan Komputer Dasar: Layanan DNS dan DHCP","Jaringan Komputer Dasar","Jelaskan alur resolusi nama pada DNS dan proses DORA pada DHCP dengan diagram urutan, lalu tampilkan hasil konfigurasi DHCP pada simulator.",tg(9,10,8,0),tg(9,22)],
 ["Tugas Kecerdasan Buatan: Klasterisasi K-Means","Kecerdasan Buatan","Kelompokkan 8 titik data ke dalam 2 klaster dengan K-Means (centroid awal ditentukan), tunjukkan perhitungan jarak dan posisi centroid pada dua iterasi.",tg(10,19,8,0),tg(10,30)]];
const mkT1=a=>({id:uid(),judul:a[0],mk:a[1],ket:a[2],mulai:a[3],deadline:a[4],berkas:null,dibuat:Math.min(new Date(a[3]).getTime(),Date.now()-48*JAM)}); // dibuat paling baru 2 hari lalu, agar tugas yang baru dibuka tidak membanjiri notifikasi
const mkM1=a=>({id:uid(),judul:a[0],mk:a[1],ket:a[2],kb:a[3],berkas:null,tgl:a[4],dibuat:new Date(a[4]).getTime()});

/* Tandai semua tugas yang ada sebagai sudah dikumpulkan tepat waktu oleh satu mahasiswa */
function selesaikanSemua(d,u){
 const n=Date.now(),a=baca(KM,{}),k=a[u]=a[u]||{};
 d.tugas.forEach((t,i)=>{if(k[t.id]||new Date(t.mulai).getTime()>n)return; // tugas yang belum dibuka (mulai di masa depan) tidak mungkin sudah dikumpulkan
  const m=new Date(t.mulai).getTime(),e=Math.min(n,new Date(t.deadline).getTime()),w=m<e?m+.6*(e-m):e;
  k[t.id]={kirim:{tgl:w,nama:"Jawaban-"+t.judul.replace(/[^\w]+/g,"-").slice(0,40)+".pdf",kb:200+i*137%800},riw:[{tgl:w,st:"tepat"}]}});
 tulis(KM,a)}

async function seed(){
 let d=baca(K,null);
 const akun=async(username,pw,o)=>{const salt=uid();return{id:uid(),username,salt,pw:await hash(pw,salt),...o}};
 if(d&&d.v>=4){
  if(d.akun.length&&!d.akun.some(a=>a.username==="dosen")){
   d.akun.push(await akun("dosen","Dosen 123",{nama:"Dosen Pengampu",nim:"",prodi:"Pendidikan Teknologi Informasi",kelas:"",role:"dosen"}));
   tulis(K,d);
  }
  return;
 }
 if(d)d.v=4;
 else{
  d={v:4,tugas:[],materi:[],akun:[
   await akun("admin","Admin 123",{nama:"Administrator",nim:"",prodi:"",kelas:"",role:"admin"}),
   await akun("dosen","Dosen 123",{nama:"Dosen Pengampu",nim:"",prodi:"Pendidikan Teknologi Informasi",kelas:"",role:"dosen"}),
   await akun("LeonChan","Admin 123",{nama:"Leon Chan",nim:"2026010001",prodi:"Pendidikan Teknologi Informasi",kelas:"3A",angkatan:"2023",email:"leon.chan@kampus.example",role:"mahasiswa"})]}}
 const adaT=new Set(d.tugas.map(x=>x.judul)),adaM=new Set(d.materi.map(x=>x.judul));
 T0.forEach(a=>adaT.has(a[0])||d.tugas.push(mkT(a)));
 M0.forEach(a=>adaM.has(a[0])||d.materi.push(mkM(a)));
 T1.forEach(a=>adaT.has(a[0])||d.tugas.push(mkT1(a)));
 T2.forEach(a=>adaT.has(a[0])||d.tugas.push(mkT1(a)));
 M1.forEach(a=>adaM.has(a[0])||d.materi.push(mkM1(a)));
 tulis(K,d);
 if(d.akun.some(a=>a.username==="LeonChan"))selesaikanSemua(d,"LeonChan")}

/* Berkas (lampiran tugas/materi) disimpan di IndexedDB karena localStorage hanya ~5 MB; metadatanya (id, nama, ukuran, tipe) ada di localStorage */
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open("situasi-berkas",1);r.onupgradeneeded=()=>r.result.createObjectStore("f");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,fn)=>{const db=await idb();return new Promise((ok,no)=>{const t=db.transaction("f",mode),r=fn(t.objectStore("f"));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)})};
async function simpanBerkas(file){const id=uid();await tx("readwrite",s=>s.put(file,id));return{id,nama:file.name,kb:Math.max(1,Math.ceil(file.size/1024)),tipe:file.type||""}}
const ambilBerkas=id=>tx("readonly",s=>s.get(id)).then(r=>r||null);
const hapusBerkas=id=>tx("readwrite",s=>s.delete(id));
const kosongkanBerkas=()=>tx("readwrite",s=>s.clear()).catch(()=>{});
const siap=seed();

/* Akses data */
const muat=()=>baca(K,{akun:[],tugas:[],materi:[]});
const simpan=d=>tulis(K,d);

/* Sumber publik untuk materi/tugas; sesi dan progres lokal hanya menjadi fallback saat Apps Script tidak aktif. */
let publikCache=null;
const adaPub=p=>!!p&&Array.isArray(p.materi)&&Array.isArray(p.tugas);
const sumber=pub=>adaPub(pub)?pub:(publikCache||muat()); // urutan: argumen pub, cache data.json, lalu fallback localStorage
const tp=t=>String(t||"pdf").toLowerCase().replace(/[^a-z0-9]/g,"")||"pdf"; // tipe berkas aman dipakai sebagai ekstensi
const gasUrl=()=>String(window.SiTUASI_APPS_SCRIPT_URL||"").trim();
let gasSequence=0;
const jeda=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function gasJsonp(action,params){
 return new Promise((resolve,reject)=>{
  let endpoint;
  try{
   endpoint=new URL(gasUrl());
   if(endpoint.protocol!=="https:"||endpoint.hostname!=="script.google.com")throw new Error();
  }catch(e){reject(new Error("URL Apps Script tidak valid. Gunakan URL deployment /exec."));return}
  const callback="__situasi_"+Date.now().toString(36)+"_"+(++gasSequence);
  const script=document.createElement("script");let timer;
  const selesai=()=>{clearTimeout(timer);delete window[callback];script.remove()};
  window[callback]=response=>{selesai();if(response&&response.ok)resolve(response.data);else reject(new Error(String(response&&response.error||"Apps Script mengembalikan kesalahan.")))};
  script.onerror=()=>{selesai();reject(new Error("Tidak dapat membaca respons Apps Script."))};
  timer=setTimeout(()=>{selesai();reject(new Error("Apps Script tidak merespons. Periksa URL dan deployment web app."))},20000);
  endpoint.searchParams.set("action",action);endpoint.searchParams.set("callback",callback);
  Object.keys(params||{}).forEach(key=>endpoint.searchParams.set(key,params[key]));
  endpoint.searchParams.set("_",String(Date.now()));
  script.src=endpoint.toString();document.head.appendChild(script);
 });
}
function requestId(){
 const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);
 return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
}
async function panggilGas(method,payload){
 if(method==="getContent")return gasJsonp("content",{});
 const id=requestId();
 await fetch(gasUrl(),{
  method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=UTF-8"},
  body:JSON.stringify({...payload,action:method,requestId:id})
 });
 const end=Date.now()+30000;
 while(Date.now()<end){
  const status=await gasJsonp("status",{id});
  if(!status.pending){
   if(status.ok)return status.value;
   throw new Error(String(status.error||"Apps Script gagal memproses permintaan."));
  }
  await jeda(700);
 }
 throw new Error("Permintaan Apps Script melewati batas waktu.");
}
const appsScriptAktif=()=>!!gasUrl();
const verifikasiAdmin=token=>panggilGas("verifyAdmin",{token});
async function simpanPublik(data,token){
 const result=await panggilGas("saveContent",{content:data,token});
 publikCache={...data,updatedAt:result.updatedAt};
 return result;
}
function fileBase64(file){return new Promise((resolve,reject)=>{
 const reader=new FileReader();reader.onerror=()=>reject(reader.error||new Error("Berkas gagal dibaca."));
 reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");reader.readAsDataURL(file);
})}
async function unggahPublik(file,token){
 if(file.size>5*1024*1024)throw new Error("Unggahan langsung ke Drive dibatasi 5 MB. Untuk berkas lebih besar, gunakan link Google Drive.");
 return panggilGas("uploadFile",{token,file:{name:file.name,type:file.type,base64:await fileBase64(file)}});
}
function drafLokal(pub){
 let penanda="";
 try{penanda=localStorage.getItem("situasi.admin.sinkron")||""}catch(e){}
 const lokal=Date.parse(penanda),publik=Date.parse(pub&&pub.updatedAt);
 if(penanda!=="draf"&&(!Number.isFinite(lokal)||(Number.isFinite(publik)&&lokal<=publik)))return null;
 const d=muat();
 return{materi:d.materi,tugas:d.tugas,updatedAt:penanda};
}
async function muatPublik(paksa=false){
 if(appsScriptAktif()){
  if(publikCache&&!paksa)return publikCache;
  const remote=await panggilGas("getContent",{});
  if(!adaPub(remote))throw new Error("Apps Script mengembalikan format data yang tidak valid.");
  pengumpulanCloud=remote.pengumpulan&&typeof remote.pengumpulan==="object"?remote.pengumpulan:{};
  publikCache=remote;return publikCache;
 }
 const draf=drafLokal(publikCache);
 if(draf)return(publikCache=draf);
 if(publikCache&&!paksa)return publikCache;
 try{
  const res=await fetch('data.json?v='+Date.now(),{cache:'no-store'});
  if(res.ok){const json=await res.json();
   if(adaPub(json)){const lokal=drafLokal(json);publikCache=lokal||json;return publikCache}}
 }catch(e){} // mis. dibuka lewat file:// tanpa server lokal: jatuh ke data localStorage di bawah
 try{await siap}catch(e){}
 return muat()} // fallback tidak disimpan ke publikCache, supaya pemanggilan berikutnya mencoba data.json lagi
async function reset(){try{Object.keys(localStorage).filter(k=>k.startsWith("situasi.profil.")).forEach(k=>localStorage.removeItem(k));[K,KM,SS].forEach(k=>localStorage.removeItem(k))}catch(e){}await kosongkanBerkas();await seed()}

/* Sesi login */
function sesi(){
 const s=baca(SS,null);if(!s||s.exp<Date.now())return null;
 if(s.cloud&&s.profile)return{...s.profile,username:s.username,role:s.role,cloud:true,profileToken:s.profileToken||""};
 const a=muat().akun.find(x=>x.username===s.username);return a?{username:a.username,role:a.role,nama:a.nama,nim:a.nim,prodi:a.prodi,kelas:a.kelas,angkatan:a.angkatan,email:a.email}:null
}
async function masuk(u,p){
 await siap;
 if(appsScriptAktif()){
  try{
   const remote=await panggilGas("loginAccount",{username:u,password:p});
   if(remote&&remote.account){
    const account=remote.account;
     tulis(SS,{username:account.username,role:account.role,profile:account,profileToken:remote.profileToken||"",cloud:true,exp:Date.now()+8*JAM});
    return{ok:true,role:account.role}
   }
   if(!remote||!remote.notFound)return{ok:false};
   const local=muat().akun.find(x=>x.username.toLowerCase()===String(u).trim().toLowerCase());
   if(local&&local.role==="admin"&&await hash(p,local.salt)===local.pw){
    tulis(SS,{username:local.username,role:local.role,exp:Date.now()+8*JAM});
    return{ok:true,role:local.role}
   }
   return{ok:false,message:"Akun belum ditemukan di cloud. Minta admin menyinkronkan akun dari halaman admin."}
  }catch(error){
   if(/Operasi sinkronisasi tidak dikenal|Penyimpanan akun belum disiapkan/i.test(error.message)){
    const local=muat().akun.find(x=>x.username.toLowerCase()===String(u).trim().toLowerCase());
    if(local&&local.role==="admin"&&await hash(p,local.salt)===local.pw){
     tulis(SS,{username:local.username,role:local.role,exp:Date.now()+8*JAM});
     return{ok:true,role:local.role}
    }
   }
   return{ok:false,message:error.message}
  }
 }
 const a=muat().akun.find(x=>x.username.toLowerCase()===String(u).trim().toLowerCase());
 if(!a||await hash(p,a.salt)!==a.pw)return{ok:false};
 tulis(SS,{username:a.username,role:a.role,exp:Date.now()+8*JAM});return{ok:true,role:a.role}
}
function kosongkanAkunLokal(accountList){
 const current=sesi(),stored=baca(SS,null),profile=accountList&&current?accountList.find(a=>a.username===current.username):current;
 const d=muat();d.akun=[];tulis(K,d);
 if(profile&&stored)tulis(SS,{username:profile.username,role:profile.role,profile,profileToken:stored.profileToken||"",cloud:true,exp:stored.exp||Date.now()+8*JAM});
}
const keluar=()=>{try{localStorage.removeItem(SS)}catch(e){}try{sessionStorage.removeItem("situasi.musik.sesi")}catch(e){}};
function wajib(role){
 const s=sesi();
 if(!s){
  location.replace("index.html");
  return null;
 }
 const boleh=Array.isArray(role)?role.includes(s.role):s.role===role;
 if(!boleh){
  location.replace(s.role==="admin"||s.role==="dosen"?"admin.html":"dashboard.html");
  return null;
 }
 return s;
}

/* Pengumpulan tugas milik mahasiswa yang login */
const kumpul=u=>{
 const lokal=baca(KM,{});
 const gabungan={...(pengumpulanCloud[u]||{}),...(lokal[u]||{})};
 return gabungan;
};
/* Dipakai admin: ganti seluruh catatan pengumpulan satu mahasiswa (objek kosong = hapus catatannya) */
function setKumpul(u,o){const a=baca(KM,{});if(o&&Object.keys(o).length)a[u]=o;else delete a[u];return tulis(KM,a)}
function simpanKumpul(id,kirim,riw,file=null){
 const s=sesi();if(!s)return Promise.resolve(false);
 const a=baca(KM,{});(a[s.username]=a[s.username]||{})[id]={kirim,riw};tulis(KM,a);
 if(!appsScriptAktif())return Promise.resolve(false);
 return (async()=>{
  let cloudKirim=kirim;
  if(file){
   const up=await panggilGas("uploadSubmission",{username:s.username,file:{name:file.name,type:file.type,base64:await fileBase64(file)}});
   cloudKirim={...kirim,driveId:up.id,driveUrl:up.viewUrl||up.url,kb:up.kb||kirim.kb};
   const lokal=baca(KM,{});(lokal[s.username]=lokal[s.username]||{})[id]={kirim:cloudKirim,riw};tulis(KM,lokal);
  }
  await panggilGas("saveSubmission",{username:s.username,taskId:id,submission:{kirim:cloudKirim,riw}});
  pengumpulanCloud[s.username]=pengumpulanCloud[s.username]||{};
  pengumpulanCloud[s.username][id]={kirim:cloudKirim,riw};
  return true;
 })();
}
async function daftarAkunCloud(token){
 const result=[];let offset=0;
 do{
  const page=await panggilGas("listAccounts",{token,offset,limit:25});
  if(!page||!Array.isArray(page.accounts))throw new Error("Respons daftar akun cloud tidak valid.");
  result.push(...page.accounts);
  if(page.nextOffset===null)break;
  const next=Number(page.nextOffset);
  if(!Number.isInteger(next)||next<=offset)throw new Error("Paginasi akun cloud tidak valid.");
  offset=next;
 }while(true);
 return result;
}
async function imporAkunCloud(accounts,token){
 const result=await panggilGas("mergeAccounts",{accounts,token});
 return{accounts:await daftarAkunCloud(token),added:result.added};
}
async function buatAkunCloud(account,password,token){return panggilGas("createAccount",{account,password,token})}
async function ubahAkunCloud(account,password,token){return panggilGas("updateAccount",{account,password,token})}
async function hapusAkunCloud(id,token){return panggilGas("deleteAccount",{id,token})}
async function muatProfilCloud(){
 const s=sesi();
 if(!s||!s.profileToken)throw new Error("Sesi login lama belum mendukung sinkronisasi profil. Keluar lalu login kembali.");
 return panggilGas("getProfile",{profileToken:s.profileToken});
}
async function simpanProfilCloud(profile){
 const s=sesi();
 if(!s||!s.profileToken)throw new Error("Sesi login lama belum mendukung sinkronisasi profil. Keluar lalu login kembali.");
 return panggilGas("saveProfile",{profileToken:s.profileToken,profile});
}

/* Penghubung ke dashboard: isi DATA (format lama dashboard) dari localStorage */
function terapkan(D,pub){
 const s=sesi();if(!s)return;const d=muat(),p=sumber(pub),a=d.akun.find(x=>x.username===s.username)||s,n=Date.now(),kum=kumpul(s.username);
 const mk=[...new Set([...p.tugas,...p.materi].map(x=>x.mk))],ix=x=>mk.indexOf(x);
 const u={username:a.username,nama:a.nama,nim:a.nim,prodi:a.prodi,kelas:a.kelas,angkatan:a.angkatan,email:a.email};
 Object.keys(u).forEach(k=>{if(!u[k])delete u[k]});
 D.user={nama:"-",nim:"-",prodi:"-",kelas:"-",...u,role:"peserta",foto:""};
 D.matakuliah=mk;D.matakuliahInfo=mk.map(()=>({kode:"-",kelas:D.user.kelas,prodi:D.user.prodi}));
 const mt=p.materi.filter(x=>new Date(x.tgl).getTime()<=n); // materi bertanggal masa depan baru tampil pada tanggalnya
 D.tugasId=p.tugas.map(t=>t.id);D.materiId=mt.map(x=>x.id);
 D.tugas=p.tugas.map(t=>{const k=kum[t.id];return[t.judul,ix(t.mk),(new Date(t.deadline)-n)/JAM,k&&k.riw.length?k.riw[k.riw.length-1].st:"belum"]});

 D.materi=mt.map(x=>{const ek=x.berkas?(x.berkas.nama.match(/\.\w{2,5}$/)||[""])[0]:"."+tp(x.tipe);
  return[x.judul.toLowerCase().endsWith(ek.toLowerCase())?x.judul:x.judul+ek,ix(x.mk),(new Date(x.tgl)-n)/JAM,x.berkas?x.berkas.kb:x.kb||500]});
 D.notifikasi=[...p.tugas.map(t=>({judul:"Tugas baru: "+t.judul,ikon:"task",w:t.dibuat})),...mt.map(x=>({judul:"Materi baru: "+x.judul,ikon:"file",w:x.dibuat}))]
  .sort((p,q)=>q.w-p.w).slice(0,4).map((x,i)=>({judul:x.judul,h:Math.min(-0.1,(x.w-n)/JAM),ikon:x.ikon,baru:i<2}))}
/* Setelah dashboard mengolah data: pasang keterangan, tanggal mulai, dan pengumpulan asli */
function pasca(o,r,pub){
 const s=sesi();if(!s)return o;const d=sumber(pub),kum=kumpul(s.username);
 o.tugas.forEach(t=>{const x=d.tugas.find(y=>y.id===r.tugasId[t.id]);if(!x)return;
  const drive=!!(x.driveId||x.driveUrl); // lampiran soal di Google Drive: kartu lampiran tetap muncul walau x.berkas (IndexedDB) kosong
  t.dbId=x.id;t.desk=x.ket||"Tidak ada keterangan.";t.lamp=x.berkas?{nama:x.berkas.nama,kb:x.berkas.kb}:drive?{nama:x.judul+"."+(x.tipe||"pdf"),kb:x.kb||500}:null;t.berkasId=x.berkas?x.berkas.id:null;t.mulai=new Date(x.mulai).getTime();t.dibuat=x.dibuat||t.mulai;
  t.driveUrl=x.driveUrl||"";t.driveId=x.driveId||"";t.tipe=x.tipe||"pdf";
  const k=kum[x.id];t.kirim=k?k.kirim:null;t.riw=k?k.riw:[]});
 o.materi.forEach(m=>{const x=d.materi.find(y=>y.id===r.materiId[m.id]);m.ket=x?x.ket||"":"";m.berkasId=x&&x.berkas?x.berkas.id:null;
  m.driveUrl=x&&x.driveUrl||"";m.driveId=x&&x.driveId||"";m.tipe=x&&x.tipe||"pdf"});
 return o}

return{siap,muat,simpan,uid,loc,hash,reset,simpanBerkas,ambilBerkas,hapusBerkas,sesi,masuk,keluar,wajib,kumpul,setKumpul,simpanKumpul,daftarAkunCloud,imporAkunCloud,buatAkunCloud,ubahAkunCloud,hapusAkunCloud,kosongkanAkunLokal,terapkan,pasca,muatPublik,appsScriptAktif,verifikasiAdmin,simpanPublik,unggahPublik,muatProfilCloud,simpanProfilCloud}})();
