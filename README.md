# Trimeka Board

Papan publik: siapa saja bisa membaca; hanya administrator (dengan PIN) yang bisa mengedit.

## Cara masuk ke mode edit (tidak ada tombol yang terlihat)
- Tekan **Alt + Shift + E**, atau
- **Ketuk/klik logo "TRIMEKA" 5 kali** berturut-turut (cocok untuk HP).

Masukkan PIN → editor terbuka. Sesi berlaku 8 jam; selama sesi aktif, bar kecil "Sesi admin aktif" muncul hanya di browser Anda.

## Jalankan lokal
```bash
npm install
cp .env.example .env.local   # isi ADMIN_PIN dan SESSION_SECRET
npm run dev
```
Tanpa Redis, data tersimpan di memori (hilang saat server restart), hanya untuk pengembangan.

## Deploy: GitHub → Vercel
1. `git init && git add . && git commit -m "Trimeka Board"` lalu push ke repo GitHub.
2. Vercel → **Add New → Project** → impor repo tersebut.
3. Di proyek Vercel: **Storage / Marketplace → Upstash Redis → Connect** ke proyek (variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN` terisi otomatis).
4. **Settings → Environment Variables**, tambahkan `ADMIN_PIN` dan `SESSION_SECRET` (`openssl rand -hex 32`).
5. **Redeploy**.

PIN hanya ada di environment variable server, tidak pernah dikirim ke browser. Mengganti `ADMIN_PIN` otomatis mengeluarkan semua sesi lama.

## Keamanan singkat
- Cookie sesi `httpOnly`, `sameSite=strict`, ditandatangani HMAC.
- Percobaan PIN dibatasi 5x / 15 menit per IP.
- HTML dari editor disanitasi di server sebelum disimpan.
