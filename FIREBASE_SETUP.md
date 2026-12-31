# إعداد Firebase و Cloudinary لمشروع CropFlow

تم إعادة بناء واجهة وتدفق **CropFlow** داخل المجلد [`public/`](public/) بنفس تصميم البروتوتايب تماماً (Soft Modern RTL) مع دعم كامل لـ **Firebase Auth + Firestore** و **Cloudinary**، بالإضافة إلى وضع تجربة محلي تلقائي يعمل فوراً قبل إدخال المفاتيح.

## 1) التشغيل المحلي السريع (فوراً)

من داخل مجلد المشروع `d:\CropFlow`:

```bash
python -m http.server 8000 --directory public
```

ثم افتح المتصفح على: `http://localhost:8000`

*(كما يمكن فتح `public/index.html` مباشرة لأن المشروع يستخدم Firebase Compat CDN بدون الحاجة لـ Node.js أو build step).*

---

## 2) ربط Firebase (Auth + Firestore)

1. أنشئ مشروعاً جديداً على [Firebase Console](https://console.firebase.google.com/).
2. فعّل **Authentication → Sign-in method → Email/Password**.
3. أنشئ قاعدة بيانات **Firestore Database**.
4. ارفع قواعد الأمان من الملف `firestore.rules` إلى تبويب **Rules** في Firestore.
5. من **Project Settings → Your apps → Web**، انسخ `firebaseConfig` وضعه في:
   `public/js/config.js` داخل `window.CROPFLOW_CONFIG.firebase`.

---

## 3) ربط Cloudinary لرفع الصور

1. سجّل دخولك إلى [Cloudinary](https://cloudinary.com/).
2. اذهب إلى **Settings → Upload → Upload presets → Add upload preset**.
3. اختر **Signing Mode: Unsigned** واحفظ الاسم.
4. ضع `cloudName` و `uploadPreset` في:
   `public/js/config.js` داخل `window.CROPFLOW_CONFIG.cloudinary`.

---

## 4) إنشاء حسابات التجربة والمحاصيل في Firestore (Seed)

بعد وضع مفاتيح Firebase ورفع `firestore.rules`، افتح:

```text
http://localhost:8000/seed.html
```

واضغط زر **«إنشاء الحسابات والمحاصيل التجريبية الآن»**. سيقوم السكربت تلقائياً وبشكل قابل لإعادة التشغيل (Idempotent) بإنشاء:

- **مزارع:** `farmer@cropflow.demo` / `Crop1234!` (`role: 'farmer'`, `farmName: 'مزرعة الوادي الأخضر'`, `location: 'الأغوار الشمالية'`, `phone: '0791234567'`)
- **مشتري:** `buyer@cropflow.demo` / `Crop1234!` (`role: 'buyer'`, `name: 'مطعم الريف الطازج'`, `phone: '0789876543'`)
- **6 محاصيل تجريبية** مرتبطة بـ `farmId` الخاص بمزرعة الوادي الأخضر.

---

## 5) هيكل مجموعات Firestore

- `users`: `{ uid, name, email, role: 'buyer' | 'farmer', phone, farmName?, location?, farmImage? }`
- `products`: `{ id, title, category, price, unit, qtyAvailable, availableFrom, availableUntil, imageUrl, farmId, farmName, createdAt }`
- `orders`: `{ id, buyerId, buyerName, buyerPhone, farmerId, items: [{ productId, title, qty, price }], total, status: 'pending', createdAt }`

> **ملاحظة خصوصية للإنتاج:** في النسخة الإنتاجية الكبيرة يُفضّل فصل رقم هاتف المزرعة داخل مجموعة خاصة (مثل `farmContacts/{uid}`) تُقرأ فقط للمستخدمين المسجلين (`request.auth != null`) بدلاً من الاعتماد فقط على إخفاء الرقم في الواجهة.

## 6) النشر على Firebase Hosting (اختياري)

الملف `firebase.json` جاهز ومضبوط على مجلد `public`:

```bash
firebase deploy
```
