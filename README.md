# KIRANA ZIP MASTER
© KIRANA CANTIK

## Uji di komputer
`python -m http.server 8000`, lalu buka http://localhost:8000

## GitHub Pages
Unggah semua isi folder ke repositori, lalu Settings > Pages > Deploy from a branch > main / root.
Setelah memperbarui file, naikkan versi cache di sw.js.

## APK Android
Di GitHub: tab Actions > Buat APK > Run workflow, lalu unduh artifact. Di komputer: `npm install && npm run build && npx cap add android && python3 native/android-setup.py && npx cap sync`.
Izin "akses semua file" dibatasi ketat oleh Google Play.

## Batasan
- Browser hanya mengakses file/folder yang dipilih. "Semua File" adalah penyimpanan internal aplikasi (IndexedDB), bukan seluruh isi HP.
- RAR/7Z hanya bisa diekstrak (libarchive.js); arsip multi-bagian belum didukung.
- File besar dibatasi memori perangkat.

## Workflow ekstrak ZIP ke root
Simpan `.github/workflows/extract-zip.yml`, lalu unggah ZIP ke root repositori. Isinya diekstrak, file bernama sama ditimpa, dan ZIP dihapus. Folder `.github/workflows` di dalam ZIP dilewati. ZIP berpassword tidak didukung.

- Pembuatan 7Z memakai 7z-wasm (maks. 500 MB, tanpa jeda). Pembuatan RAR tidak tersedia.

## Versi 6.0.0
Catatan Kirana, Info & Istilah, sinkron Gist, info kontak. Nama paket selalu kirana-zip-master.zip.
