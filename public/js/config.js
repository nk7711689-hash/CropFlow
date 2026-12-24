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
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  },
  cloudinary: {
    cloudName: "YOUR_CLOUDINARY_CLOUD_NAME",
    uploadPreset: "YOUR_UNSIGNED_UPLOAD_PRESET",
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
