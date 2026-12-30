# Layar jadwal sholat masjid

Web statis untuk TV masjid. Jadwal dihitung di perangkat, jadi tetap jalan tanpa internet setelah pernah dibuka sekali.

## Memasang di GitHub Pages

1. Buat akun di github.com, lalu buat repositori baru bertipe **Public**, misalnya `jadwal-masjid`.
2. Pilih **Add file > Upload files**, unggah semua berkas di folder ini, lalu **Commit changes**.
3. Buka **Settings > Pages**. Pada *Source* pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Setelah beberapa menit, alamatnya aktif: `https://NAMA-AKUN.github.io/jadwal-masjid/`

## Memasang di TV Android (Changhong 32")

1. Di TV, buka toko aplikasi dan pasang browser layar penuh, misalnya **Fully Kiosk Browser**. Bila tidak ada, ambil APK hanya dari situs resminya, fully-kiosk.com.
2. Isi **Start URL** dengan alamat GitHub Pages masjid. Alamat panjang lebih mudah diketik dengan keyboard USB.
3. Aktifkan **Keep Screen On** dan **Launch on Boot**, supaya layar tidak tidur dan jadwal terbuka sendiri setelah listrik mati.
4. Bila ada pilihan putar suara otomatis (autoplay audio), aktifkan. Bila tidak, tekan OK di remote pada layar jadwal sekali setiap TV dinyalakan.
5. Di pengaturan TV, atur jam **otomatis dari internet** dan zona waktu Jakarta. Matikan timer tidur dan mode hemat daya yang mematikan layar.
6. Cocokkan jam layar dengan jam HP. Bila jam TV salah, waktu adzan ikut salah.

Bila tampilannya berantakan, kemungkinan versi Android TV terlalu lama. Perbarui **Android System WebView** atau pakai TV box.

## Mengubah isi

1. Dari HP atau laptop, buka alamat web dengan tambahan `#atur` (atau tekan nama masjid di layar).
2. Ubah isian, lalu tekan **Unduh config.json**.
3. Unggah berkas itu ke repositori, menimpa yang lama. TV memperbarui diri, biasanya dalam 15 menit.

**Simpan di perangkat ini** hanya mengubah perangkat yang sedang dipakai, dan perangkat itu berhenti mengikuti `config.json` di server.
Isi ayat dan hadis diubah langsung di `config.json`, bagian `ayat`.

Repositori ini bisa dilihat umum. Jangan menaruh data pribadi jamaah di dalamnya.

## Susunan berkas

- `index.html`, `config.json`, `sw.js`, `manifest.json`, `ikon.png` harus tetap di folder utama.
- `src/css`, `src/js`: tampilan dan program.
- `src/flyer`, `src/background`: gambar. Tulis jalurnya dari folder utama, misalnya `src/flyer/Pekan-1.jpeg`. Huruf besar, huruf kecil, dan akhiran berkas harus sama persis.

Flyer tegak tampil setinggi layar di sebelah kiri; gambar mendatar tampil di panel. Kecilkan flyer ke tinggi sekitar 1080 piksel, di bawah 500 KB, supaya ringan di TV.

Untuk mencoba di laptop, buka lewat Live Server di VS Code. Bila `index.html` dibuka dengan klik dua kali, `config.json` tidak terbaca.

## Layar saat sholat

Selama sholat (setelah iqamah, sepanjang `lamaSholatMenit`) layar menampilkan `pesanSholat` di atas gambar `latarSholat`. `redupSholat` mengatur gelapnya, 0 sampai 90. Kosongkan `latarSholat` untuk layar hitam.

## Mengganti latar

Buka Pengaturan, bagian **Latar layar**: hijau bermotif, atau video/gambar sendiri.

Untuk video sendiri: unggah berkasnya ke repositori, misalnya `latar.mp4`, lalu tulis nama yang sama di Pengaturan. Gunakan MP4 (H.264) tanpa suara, 1280x720, 10 sampai 20 detik, di bawah 10 MB. Unggahan lewat situs GitHub dibatasi 25 MB per berkas. Bila mengganti isi video, pakai nama baru supaya TV langsung mengambilnya. Bila video gagal diputar, layar kembali ke latar hijau.

## Sebelum dipakai

- Pantau jadwal beberapa hari dan bandingkan dengan jadwal Kemenag Kab. Bandung.
- Minta ustadz atau pengurus memeriksa teks Arab dan maknanya.

## Metode hitung

Subuh 20 derajat, Isya 18 derajat, Ashar bayangan satu kali, ihtiyat 2 menit (Dzuhur 3 menit). Setelan masjid ini (ketinggian 800 m, koreksi Maghrib +2, waktu sholat lain +1) adalah hasil penyesuaian ke jadwal Kemenag Kab. Bandung, bukan ukuran tinggi lokasi. Jangan dipakai begitu saja untuk daerah lain. Memilih kota lain di Pengaturan tidak mengubah ketinggian dan koreksi; isi ulang keduanya.

Tanggal Hijriah memakai kalender Ummul Qura; awal bulan bisa berbeda dari ketetapan pemerintah. Sesuaikan lewat isian koreksi tanggal Hijriah.
