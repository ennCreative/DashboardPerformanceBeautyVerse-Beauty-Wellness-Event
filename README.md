# Dashboard Performance EDC Pameran — BeautyVerse

Dashboard publik performa EDC untuk **BeautyVerse – Beauty & Wellness Event**, dengan halaman Admin untuk upload file Excel. **1 file Excel = 1 merchant, dan nama file menjadi nama merchant.** Database memakai **Google Spreadsheet + Google Apps Script**, tampilan di-host di **GitHub Pages**.

| Halaman | Untuk | Alamat (setelah GitHub Pages aktif) |
|---|---|---|
| `index.html` | Publik (view only) | `https://<username>.github.io/<nama-repo>/` |
| `admin.html` | Admin upload Excel | `https://<username>.github.io/<nama-repo>/admin.html` |

## Isi repo

```
index.html            Dashboard publik
admin.html            Dashboard admin (login password, upload Excel)
config.js             ← satu-satunya file yang perlu diedit (API_URL)
assets/
  logo.png, favicon.png
  style.css           Tampilan
  common.js           Definisi kolom & format angka
apps-script/
  Code.gs             Backend → disalin ke Google Apps Script (BUKAN dijalankan di GitHub)
```

---

## Langkah 1 — Siapkan database (Google Apps Script)

1. Buka Google Drive → **Baru → Google Spreadsheet**. Beri nama, misalnya `DB EDC BeautyVerse`.
2. Di spreadsheet: **Ekstensi → Apps Script**.
3. Hapus isi `Code.gs` bawaan, lalu tempel seluruh isi `apps-script/Code.gs` dari repo ini. Klik **Simpan**.
4. Atur password admin: ikon ⚙️ **Project Settings → Script Properties → Add script property**
   - Property: `ADMIN_PASSWORD`
   - Value: password pilihan Anda
5. Kembali ke Editor, pilih fungsi **`setup`** → klik **Run** → izinkan akses (Review permissions → pilih akun → Advanced → Go to … → Allow).
   Sheet `Data` (kolom `merchant`, `tanggal`, lalu 27 kolom angka), `Meta`, dan `Log` akan dibuat otomatis.
6. **Deploy → New deployment** → jenis **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Klik **Deploy**, lalu salin **Web app URL** (berakhiran `/exec`).

## Langkah 2 — Hubungkan dashboard

Buka `config.js`, tempel URL tadi:

```js
API_URL: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

> Selama `API_URL` masih kosong, `index.html` tampil dalam **Mode Demo** memakai contoh data dari file Excel.

## Langkah 3 — Upload ke GitHub & aktifkan Pages

1. Buat repo baru di GitHub (Public).
2. **Add file → Upload files** → tarik semua file & folder (`index.html`, `admin.html`, `config.js`, `assets/`, `apps-script/`, `README.md`) → **Commit changes**.
3. **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main` / `(root)` → **Save**.
4. Tunggu ±1 menit, dashboard aktif di `https://<username>.github.io/<nama-repo>/`.

---

## Cara update data (Admin)

1. Buka `admin.html` → masukkan password.
2. Tarik file Excel laporan EDC milik satu merchant ke kotak upload.
3. **Nama Merchant** terisi otomatis dari nama file — bisa diedit sebelum publikasi:
   - `MURNI_X_BEAUTIVERS.xlsx` → **MURNI** (garis bawah jadi spasi, akhiran `X BEAUTIVERS…` dibuang)
   - `Glow_Skin.xlsx` → **Glow Skin**
   - Nama merchant dicocokkan tanpa membedakan huruf besar/kecil, jadi upload ulang `murni_x_beautivers.xlsx` tetap masuk ke MURNI.
4. Cek pratinjau: tanggal **Baru / Perbarui** (untuk merchant itu) dan kolom **Cek Total** (✓ jika Total = jumlah rincian).
5. Pilih mode:
   - **Gabungkan** (disarankan) — tanggal baru merchant ini ditambahkan, tanggal yang sama ditimpa.
   - **Ganti data merchant ini** — semua data lama merchant ini dihapus. Merchant lain tidak tersentuh.
6. Klik **Publikasikan ke Dashboard**. Waktu "Terakhir diperbarui" di dashboard publik langsung ikut berubah.

Di bagian **Data Tersimpan** admin bisa menghapus satu tanggal atau seluruh data satu merchant.

Di dashboard publik pengunjung bisa memfilter per **merchant**, per **hari**, dan memilih ukuran **Sales Volume / Transaksi / MDF**; ada juga **Ranking Merchant**.

Dashboard publik memuat ulang data otomatis tiap 60 detik (atur di `config.js` → `AUTO_REFRESH_SECONDS`).

### Format Excel yang dibaca

Sama dengan laporan EDC (`MURNI_X_BEAUTIVERS.xlsx`):

| Tgl. | Total | Regular → Kredit-On us, Kredit-Off us, Debit-On us, Debit-Off us, Label Privat | Cicilan | Prabayar | QR |
|---|---|---|---|---|---|

Setiap kelompok berisi 3 kolom **S/V, Trx., MDF**. Satu baris = satu tanggal; baris `Total` di bawah diabaikan (dihitung ulang otomatis). Kolom dicari berdasarkan **judulnya**, jadi file boleh berisi beberapa tanggal sekaligus.

---

## Catatan

- **Edit `Code.gs` di kemudian hari?** Setelah menyimpan: **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. URL tetap sama, `config.js` tidak perlu diubah.
- **Ganti password admin:** ubah nilai `ADMIN_PASSWORD` di Script Properties (tidak perlu deploy ulang).
- **Keamanan:** halaman `admin.html` bisa dibuka siapa saja, tapi semua perubahan data dicek password-nya di server (Apps Script), dan percobaan salah dibatasi 10x per 10 menit. Jangan pernah menulis password di file repo.
- Riwayat upload/hapus tercatat di sheet `Log`.
- Data publik di-cache 60 detik di server dan langsung dibersihkan setiap kali admin upload.
