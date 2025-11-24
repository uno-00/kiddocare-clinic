# 🔗 Separate URLs for Admin and Patient

## ✅ Complete Separation Implemented

Admin at Patient ay may **hiwalay na URLs** na. Parehong may sariling landing page.

---

## 🔐 Admin Portal - Separate URL

### URL:
```
http://localhost:5173/#/admin
```

### Features:
- **Admin Login Page ONLY** - walang patient options
- Para sa clinic staff lang
- Separate monitor/page para sa admin

### Admin Credentials:
- **Email:** `admin@clinic.com`
- **Password:** `admin123`

### After Login:
- Redirects to: `#/admin/dashboard`
- Shows Admin Dashboard

### Logout:
- Redirects back to: `#/admin` (admin login page)

---

## 👤 Patient Portal - Separate URL

### URL:
```
http://localhost:5173/#/patient
```
O kaya:
```
http://localhost:5173/
```
(Root URL defaults to patient portal)

### Features:
- **Patient Login/Signup Page ONLY** - walang admin options
- Para sa patients/guardians lang
- Separate monitor/page para sa patients

### After Login:
- Redirects to: `#/patient/dashboard`
- Shows Patient Dashboard

### Logout:
- Redirects back to: `#/patient` (patient login page)

---

## 📋 URL Structure Summary

| URL | Shows | For |
|-----|-------|-----|
| `/#/admin` | Admin Login Page | Clinic Staff |
| `/#/patient` | Patient Login/Signup | Patients/Guardians |
| `/` (root) | Patient Login/Signup | Patients/Guardians (default) |

---

## 🖥️ Monitor Setup

### Admin Monitor:
- Open: `http://localhost:5173/#/admin`
- Bookmark this URL
- Use for admin operations only

### Patient Monitor:
- Open: `http://localhost:5173/#/patient` or `http://localhost:5173/`
- Bookmark this URL
- Use for patient operations only

---

## ✅ Benefits

1. **Complete Separation** - Admin at Patient ay completely separate
2. **Different Monitors** - Puwede mong gamitin sa different monitors
3. **No Confusion** - Walang mixed options, clear kung admin o patient
4. **Better Security** - Separate access points
5. **Clean URLs** - Easy to bookmark and remember

---

## 🎯 Quick Access

**Admin:**
```
http://localhost:5173/#/admin
```

**Patient:**
```
http://localhost:5173/#/patient
```

---

**Ready na! Parehong may sariling URL at landing page.** 🚀

