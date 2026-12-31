/**
 * CropFlow — Firebase & Cloudinary Configuration
 *
 * 1) ضع بيانات مشروع Firebase الخاصة بك هنا (من Firebase Console > Project Settings > Your apps > Web).
 * 2) ضع بيانات Cloudinary الخاصة بك (Unsigned Upload Preset) لرفع صور المحاصيل.
 *
 * ملاحظة: طالما بقيت القيم الافتراضية (YOUR_...) سيعمل التطبيق تلقائياً بوضع التجربة المحلي
 * (Local Demo Mode) بنفس هيكل بيانات Firestore تماماً لتتمكن من اختبار جميع الشاشات فوراً.
 */
window.CROPFLOW_CONFIG = {
  firebase: {
    apiKey: "AIzaSyCvpxgzpt_vvZH5aqZnSwdlLZdozdabHl4",
    authDomain: "cropflow-jo-eda00.firebaseapp.com",
    projectId: "cropflow-jo-eda00",
    storageBucket: "cropflow-jo-eda00.firebasestorage.app",
    messagingSenderId: "784289567717",
    appId: "1:784289567717:web:7362a19e0d1fb46e0ad50c"
  },
  cloudinary: {
    cloudName: "pmctflim",
    uploadPreset: "cropflow_unsigned_preset",
    folder: "cropflow/products"
  }
};

window.isFirebaseConfigured = function () {
  const cfg = window.CROPFLOW_CONFIG && window.CROPFLOW_CONFIG.firebase;
  if (!cfg || !cfg.apiKey || !cfg.projectId) return false;
  return !cfg.apiKey.startsWith("YOUR_") && !cfg.projectId.startsWith("YOUR_");
};

window.isCloudinaryConfigured = function () {
  const cfg = window.CROPFLOW_CONFIG && window.CROPFLOW_CONFIG.cloudinary;
  if (!cfg || !cfg.cloudName || !cfg.uploadPreset) return false;
  return !cfg.cloudName.startsWith("YOUR_") && !cfg.uploadPreset.startsWith("YOUR_");
};
