# 🛠️ Backend Utility Scripts

Folder ini berisi script-script utility untuk testing, debugging, dan maintenance.

## 📁 Struktur Folder

```
backend/
├── scripts/           # Utility scripts (organized)
│   ├── auth/         # Authentication related
│   ├── payment/      # Payment & order related  
│   ├── testing/      # Testing scripts
│   └── maintenance/  # Database maintenance
└── src/              # Source code
```

---

## 🔧 **Utility Scripts (Frequently Used)**

### **Payment & Order Management**

#### `update-order-status.js`
**Purpose:** Manually update order status to "paid"  
**Usage:**
```bash
node update-order-status.js <ORDER_ID>
```
**Example:**
```bash
node update-order-status.js 102
```

#### `check-pending-payments.js`
**Purpose:** Auto-check payment status from Xendit API and update orders  
**Usage:**
```bash
node check-pending-payments.js
```
**When to use:** After customer pays, to auto-update order status without webhook

---

### **User & Authentication**

#### `check-user-roles.js`
**Purpose:** Check user roles in database  
**Usage:**
```bash
node check-user-roles.js
```

#### `check-and-reset-password.js`
**Purpose:** Check password hash and reset if needed  
**Usage:**
```bash
node check-and-reset-password.js
```

#### `cleanup-unverified.js`
**Purpose:** Clean up unverified users from database  
**Usage:**
```bash
node cleanup-unverified.js
```

---

### **Testing Scripts**

#### `test-email.js`
**Purpose:** Test email sending (SMTP configuration)  
**Usage:**
```bash
node test-email.js
```

#### `test-rajaongkir.js`
**Purpose:** Test RajaOngkir API connection  
**Usage:**
```bash
node test-rajaongkir.js
```

#### `test-wa.js` / `test-wa-manual.js`
**Purpose:** Test WhatsApp notification (Fonnte)  
**Usage:**
```bash
node test-wa.js
```

---

## 🗑️ **Deprecated Scripts (Can be deleted)**

These scripts were created for one-time debugging and are no longer needed:

- `alter-cartitems.js` - Database migration (already done)
- `check-admin.js` - One-time admin check
- `check-user-password.js` - Duplicate of check-and-reset-password.js
- `check-users.js` - One-time user check
- `debug-login.js` - Login debugging (no longer needed)
- `migrate-order-status.js` - One-time migration
- `remove-csrf.js` - CSRF debugging (no longer needed)
- `test-backend-rajaongkir.js` - Duplicate of test-rajaongkir.js
- `test-ongkir-debug.js` - Debugging script
- `test-ongkir-error.js` - Debugging script
- `test-ongkir.js` - Duplicate of test-rajaongkir.js
- `test-route.js` - Route testing (no longer needed)
- `users-output.txt` - Output file (can be deleted)

---

## 🧹 **Cleanup Recommendation**

### **Keep (Move to `scripts/` folder):**
- ✅ `update-order-status.js` → `scripts/payment/`
- ✅ `check-pending-payments.js` → `scripts/payment/`
- ✅ `check-user-roles.js` → `scripts/auth/`
- ✅ `check-and-reset-password.js` → `scripts/auth/`
- ✅ `cleanup-unverified.js` → `scripts/maintenance/`
- ✅ `test-email.js` → `scripts/testing/`
- ✅ `test-rajaongkir.js` → `scripts/testing/`
- ✅ `test-wa.js` → `scripts/testing/`

### **Delete (No longer needed):**
- ❌ All other test/debug scripts
- ❌ `users-output.txt`

---

## 📝 **Usage Guidelines**

### **Development:**
- Use `check-pending-payments.js` after customer pays (if webhook not setup)
- Use `test-*.js` scripts to verify API connections

### **Production:**
- Setup Xendit webhook properly (no need for manual scripts)
- Use `cleanup-unverified.js` as cron job (daily)

---

## 🚀 **Next Steps**

1. Create `scripts/` folder structure
2. Move useful scripts to organized folders
3. Delete deprecated scripts
4. Update paths in documentation

---

**Last Updated:** 16 Desember 2025
