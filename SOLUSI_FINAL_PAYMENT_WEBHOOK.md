# 🎯 SOLUSI FINAL: Payment Webhook Issue

## 📋 Ringkasan Masalah

Status order tidak berubah setelah payment karena **webhook dari Xendit tidak sampai ke backend**.

### Root Cause:
Frontend menggunakan `window.location` (localhost) untuk membuat invoice, bukan ngrok URL dari environment variable.

---

## ✅ Solusi yang Sudah Diterapkan

### 1. **Update `config.js`** ✅
File: `frontend/src/lib/config.js`

**Perubahan:**
- Prioritas menggunakan `NEXT_PUBLIC_BACKEND_URL` dari `.env`
- Fallback ke `window.location` hanya jika env variable tidak ada

### 2. **Update `.env` Frontend** ✅
File: `frontend/.env`

```env
NEXT_PUBLIC_BACKEND_URL=https://separably-proindustrial-noreen.ngrok-free.dev
```

### 3. **Webhook URL di Xendit** ✅
URL: `https://separably-proindustrial-noreen.ngrok-free.dev/api/confirmPayment`
Event: `invoice.paid` ✅

---

## ⚠️ PENTING: Untuk Order Selanjutnya

### **Setiap Kali Ngrok Restart:**

Ngrok free tier akan **generate URL baru** setiap restart. Anda harus:

1. **Dapatkan URL ngrok baru**
2. **Update `.env` frontend:**
   ```env
   NEXT_PUBLIC_BACKEND_URL=https://NEW-NGROK-URL.ngrok-free.dev
   ```
3. **Update webhook di Xendit Dashboard**
4. **Restart frontend** (Ctrl+C → npm run dev)

---

## 🔧 Alternatif: Ngrok dengan Custom Domain (Recommended)

Untuk menghindari update URL setiap restart:

### **Opsi 1: Ngrok Paid Plan**
- Custom domain yang tidak berubah
- Tidak perlu update `.env` dan Xendit setiap restart

### **Opsi 2: Deploy ke Server Production**
- Gunakan domain tetap (misal: `api.yourdomain.com`)
- Tidak perlu ngrok
- Webhook langsung ke server production

---

## 📊 Flow yang Benar (Setelah Fix)

```
User Checkout
    ↓
Frontend hit: https://your-ngrok.ngrok-free.dev/api/order/checkout
    ↓
Backend buat invoice dengan:
  - successRedirectUrl: https://your-ngrok.ngrok-free.dev/pesananSaya?payment=success
  - failureRedirectUrl: https://your-ngrok.ngrok-free.dev/pesananSaya?payment=failed
    ↓
User bayar via Xendit
    ↓
Xendit kirim webhook → https://your-ngrok.ngrok-free.dev/api/confirmPayment ✅
    ↓
Backend terima webhook → Update status (pending → paid) ✅
    ↓
Xendit redirect user → /pesananSaya?payment=success ✅
    ↓
Toast notification muncul ✅
```

---

## 🎯 Checklist untuk Order Baru

Sebelum buat order baru, pastikan:

- [ ] Ngrok masih running
- [ ] `.env` frontend sudah benar (NEXT_PUBLIC_BACKEND_URL)
- [ ] Frontend sudah restart setelah update `.env` atau `config.js`
- [ ] Webhook URL di Xendit Dashboard sudah benar
- [ ] Test webhook dari Xendit Dashboard (optional)

---

## 🧪 Testing

### **Verifikasi Config Benar:**

1. Buka browser console (F12)
2. Jalankan:
   ```javascript
   fetch('/api/order/checkout', {method: 'HEAD'})
     .then(r => console.log('API URL:', r.url))
   ```
3. Seharusnya muncul ngrok URL, bukan localhost

### **Test Order Baru:**

1. Buat order baru
2. Bayar via Xendit
3. Cek log backend:
   ```
   🔔 Webhook Xendit Diterima!
   ✅ SUKSES! Order #XXX status updated to: paid
   ```
4. Status otomatis berubah (tidak perlu script)

---

## 📝 Untuk Order yang Sudah Dibuat

Order lama (#114, #115, #116, #117) sudah diupdate dengan script karena invoice mereka dibuat dengan localhost URL.

**Untuk order baru** (setelah fix), webhook akan otomatis berfungsi!

---

## 🚀 Production Deployment

Untuk production, ganti ngrok dengan domain production:

```env
# Production .env
NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com
```

Webhook URL di Xendit:
```
https://api.yourdomain.com/api/confirmPayment
```

Tidak perlu ngrok, tidak perlu update URL setiap restart!

---

## ❓ Troubleshooting

### Webhook masih tidak sampai?

1. **Cek ngrok masih running**
2. **Cek URL di `.env` sama dengan ngrok**
3. **Restart frontend** setelah update `.env`
4. **Test webhook dari Xendit Dashboard**
5. **Cek log backend** untuk error

### Invoice masih pakai localhost?

1. **Pastikan frontend sudah restart**
2. **Clear browser cache** (Ctrl+Shift+R)
3. **Cek console** untuk API URL yang digunakan

---

## ✅ Status Akhir

- ✅ Code sudah diperbaiki
- ✅ Environment variable sudah benar
- ✅ Webhook sudah dikonfigurasi
- ✅ Order lama sudah diupdate
- ✅ Siap untuk order baru!

**Untuk order selanjutnya, webhook akan otomatis berfungsi tanpa perlu script!** 🎉
