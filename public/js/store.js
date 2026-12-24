/**
 * CropFlow — Unified Data Service (Firebase Auth + Firestore + Cloudinary)
 *
 * عند وجود إعدادات Firebase في config.js يعمل التطبيق مباشرة مع Firebase Auth و Firestore.
 * عند عدم وجودها يعمل تلقائياً في وضع التجربة المحلي (localStorage) بنفس الهيكل تماماً.
 */
(function () {
  const LS_USERS = "cropflow_demo_users_v1";
  const LS_PRODUCTS = "cropflow_demo_products_v1";
  const LS_ORDERS = "cropflow_demo_orders_v1";
  const LS_SESSION = "cropflow_demo_session_v1";

  let useFirebase = false;
  let auth = null;
  let db = null;
  let initialized = false;

  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeLS(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function ensureLocalSeed() {
    const demo = window.CROPFLOW_DEMO;
    if (!readLS(LS_USERS, null)) {
      writeLS(LS_USERS, [demo.farmer, demo.buyer]);
    }
    if (!readLS(LS_PRODUCTS, null)) {
      const now = Date.now();
      const seeded = demo.products.map((p, idx) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        price: Number(p.price),
        unit: p.unit,
        qtyAvailable: Number(p.qtyAvailable),
        availableFrom: p.availableFrom,
        availableUntil: p.availableUntil,
        imageUrl: p.imageUrl,
        farmId: demo.farmer.uid,
        farmName: demo.farmer.farmName,
        createdAt: new Date(now - idx * 60000).toISOString()
      }));
      writeLS(LS_PRODUCTS, seeded);
    }
    if (!readLS(LS_ORDERS, null)) {
      writeLS(LS_ORDERS, []);
    }
  }

  function sanitizeUser(u) {
    if (!u) return null;
    const copy = { ...u };
    delete copy.password;
    return copy;
  }

  function mapFirebaseAuthError(err) {
    const code = (err && err.code) || "";
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      case "auth/email-already-in-use":
        return "هذا البريد الإلكتروني مسجل مسبقاً.";
      case "auth/invalid-email":
        return "صيغة البريد الإلكتروني غير صحيحة.";
      case "auth/weak-password":
        return "كلمة المرور يجب أن تكون 6 أحرف على الأقل.";
      case "auth/too-many-requests":
        return "محاولات كثيرة متكررة، يرجى الانتظار قليلاً والمحاولة مجدداً.";
      case "auth/network-request-failed":
        return "تعذر الاتصال بالخادم، تحقق من اتصال الإنترنت.";
      default:
        return (err && err.message) || "حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.";
    }
  }

  function init() {
    if (initialized) return { useFirebase };
    initialized = true;

    if (window.isFirebaseConfigured && window.isFirebaseConfigured() && window.firebase) {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(window.CROPFLOW_CONFIG.firebase);
      }
      auth = window.firebase.auth();
      db = window.firebase.firestore();
      useFirebase = true;
    } else {
      ensureLocalSeed();
      useFirebase = false;
    }
    return { useFirebase };
  }

  function isLiveFirebase() {
    init();
    return useFirebase;
  }

  function onAuthChange(cb) {
    init();
    if (useFirebase) {
      return auth.onAuthStateChanged(async (fbUser) => {
        if (!fbUser) {
          cb(null);
          return;
        }
        try {
          const doc = await db.collection("users").doc(fbUser.uid).get();
          if (doc.exists) {
            cb(doc.data());
          } else {
            cb({
              uid: fbUser.uid,
              name: fbUser.displayName || fbUser.email || "مستخدم",
              email: fbUser.email || "",
              role: "buyer",
              phone: ""
            });
          }
        } catch (err) {
          console.error("Error loading user profile:", err);
          cb({
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email || "مستخدم",
            email: fbUser.email || "",
            role: "buyer",
            phone: ""
          });
        }
      });
    } else {
      const uid = localStorage.getItem(LS_SESSION);
      if (uid) {
        const users = readLS(LS_USERS, []);
        const found = users.find((u) => u.uid === uid);
        cb(found ? sanitizeUser(found) : null);
      } else {
        cb(null);
      }
      return () => {};
    }
  }

  async function signIn(email, password) {
    init();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (useFirebase) {
      try {
        const cred = await auth.signInWithEmailAndPassword(cleanEmail, password);
        const doc = await db.collection("users").doc(cred.user.uid).get();
        if (doc.exists) return doc.data();
        return {
          uid: cred.user.uid,
          name: cred.user.displayName || cleanEmail,
          email: cleanEmail,
          role: "buyer",
          phone: ""
        };
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    } else {
      const users = readLS(LS_USERS, []);
      const found = users.find(
        (u) => String(u.email).toLowerCase() === cleanEmail && u.password === password
      );
      if (!found) {
        throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      }
      localStorage.setItem(LS_SESSION, found.uid);
      return sanitizeUser(found);
    }
  }

  async function signUp(payload) {
    init();
    const cleanEmail = String(payload.email || "").trim().toLowerCase();
    const role = payload.role === "farmer" ? "farmer" : "buyer";
    const profileBase = {
      name: String(payload.name || "").trim() || (role === "farmer" ? payload.farmName : cleanEmail),
      email: cleanEmail,
      role,
      phone: String(payload.phone || "").trim()
    };
    if (role === "farmer") {
      profileBase.farmName = String(payload.farmName || "").trim();
      profileBase.location = String(payload.location || "").trim();
      profileBase.farmImage = payload.farmImage || window.CROPFLOW_DEMO.defaultFarmImage;
    }

    if (useFirebase) {
      try {
        const cred = await auth.createUserWithEmailAndPassword(cleanEmail, payload.password);
        const profile = { uid: cred.user.uid, ...profileBase };
        await db.collection("users").doc(cred.user.uid).set(profile);
        return profile;
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    } else {
      const users = readLS(LS_USERS, []);
      if (users.some((u) => String(u.email).toLowerCase() === cleanEmail)) {
        throw new Error("هذا البريد الإلكتروني مسجل مسبقاً.");
      }
      if (!payload.password || payload.password.length < 6) {
        throw new Error("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
      }
      const uid = "user-" + Date.now();
      const record = { uid, password: payload.password, ...profileBase };
      users.push(record);
      writeLS(LS_USERS, users);
      localStorage.setItem(LS_SESSION, uid);
      return sanitizeUser(record);
    }
  }

  async function signOut() {
    init();
    if (useFirebase) {
      await auth.signOut();
    } else {
      localStorage.removeItem(LS_SESSION);
    }
  }

  async function fetchFarmersMap() {
    init();
    const map = {};
    if (useFirebase) {
      const snap = await db.collection("users").where("role", "==", "farmer").get();
      snap.forEach((doc) => {
        map[doc.id] = doc.data();
      });
    } else {
      const users = readLS(LS_USERS, []);
      users
        .filter((u) => u.role === "farmer")
        .forEach((u) => {
          map[u.uid] = sanitizeUser(u);
        });
    }
    return map;
  }

  async function fetchProducts() {
    init();
    if (useFirebase) {
      const snap = await db.collection("products").orderBy("createdAt", "desc").get();
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } else {
      const list = readLS(LS_PRODUCTS, []);
      return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  }

  async function addProduct(data) {
    init();
    const nowIso = new Date().toISOString();
    const record = {
      title: String(data.title || "").trim(),
      category: data.category || "خضار",
      price: Number(data.price),
      unit: data.unit || "كغ",
      qtyAvailable: Number(data.qtyAvailable),
      availableFrom: data.availableFrom || nowIso.slice(0, 10),
      availableUntil: data.availableUntil || "",
      imageUrl: data.imageUrl || window.CROPFLOW_DEMO.defaultProductImage,
      farmId: data.farmId,
      farmName: data.farmName,
      createdAt: nowIso
    };

    if (useFirebase) {
      const ref = db.collection("products").doc();
      const finalDoc = { id: ref.id, ...record };
      await ref.set(finalDoc);
      return finalDoc;
    } else {
      const list = readLS(LS_PRODUCTS, []);
      const finalDoc = { id: "prod-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), ...record };
      list.unshift(finalDoc);
      writeLS(LS_PRODUCTS, list);
      return finalDoc;
    }
  }

  async function addProductsBatch(items) {
    init();
    if (!items.length) return [];
    const nowMs = Date.now();

    if (useFirebase) {
      const batch = db.batch();
      const created = [];
      items.forEach((data, idx) => {
        const ref = db.collection("products").doc();
        const createdAt = new Date(nowMs - idx * 1000).toISOString();
        const doc = {
          id: ref.id,
          title: String(data.title || "").trim(),
          category: data.category || "خضار",
          price: Number(data.price),
          unit: data.unit || "كغ",
          qtyAvailable: Number(data.qtyAvailable),
          availableFrom: data.availableFrom || createdAt.slice(0, 10),
          availableUntil: data.availableUntil || "",
          imageUrl: data.imageUrl || window.CROPFLOW_DEMO.defaultProductImage,
          farmId: data.farmId,
          farmName: data.farmName,
          createdAt
        };
        batch.set(ref, doc);
        created.push(doc);
      });
      await batch.commit();
      return created;
    } else {
      const list = readLS(LS_PRODUCTS, []);
      const created = items.map((data, idx) => {
        const createdAt = new Date(nowMs - idx * 1000).toISOString();
        return {
          id: "prod-" + (nowMs + idx) + "-" + Math.random().toString(36).slice(2, 6),
          title: String(data.title || "").trim(),
          category: data.category || "خضار",
          price: Number(data.price),
          unit: data.unit || "كغ",
          qtyAvailable: Number(data.qtyAvailable),
          availableFrom: data.availableFrom || createdAt.slice(0, 10),
          availableUntil: data.availableUntil || "",
          imageUrl: data.imageUrl || window.CROPFLOW_DEMO.defaultProductImage,
          farmId: data.farmId,
          farmName: data.farmName,
          createdAt
        };
      });
      writeLS(LS_PRODUCTS, [...created, ...list]);
      return created;
    }
  }

  async function updateProduct(productId, updates) {
    init();
    const clean = {
      title: String(updates.title || "").trim(),
      category: updates.category || "خضار",
      price: Number(updates.price),
      unit: updates.unit || "كغ",
      qtyAvailable: Number(updates.qtyAvailable),
      availableFrom: updates.availableFrom || "",
      availableUntil: updates.availableUntil || "",
      imageUrl: updates.imageUrl || window.CROPFLOW_DEMO.defaultProductImage
    };

    if (useFirebase) {
      await db.collection("products").doc(productId).update(clean);
      return { id: productId, ...clean };
    } else {
      const list = readLS(LS_PRODUCTS, []);
      const idx = list.findIndex((p) => p.id === productId);
      if (idx === -1) {
        throw new Error("المحصول غير موجود.");
      }
      const updated = { ...list[idx], ...clean };
      list[idx] = updated;
      writeLS(LS_PRODUCTS, list);
      return updated;
    }
  }

  async function deleteProduct(productId) {
    init();
    if (useFirebase) {
      await db.collection("products").doc(productId).delete();
    } else {
      const list = readLS(LS_PRODUCTS, []).filter((p) => p.id !== productId);
      writeLS(LS_PRODUCTS, list);
    }
  }

  async function createOrders(orderPayloads) {
    init();
    const created = [];
    const nowIso = new Date().toISOString();

    if (useFirebase) {
      const batch = db.batch();
      orderPayloads.forEach((o) => {
        const ref = db.collection("orders").doc();
        const doc = {
          id: ref.id,
          buyerId: o.buyerId,
          buyerName: o.buyerName,
          buyerPhone: o.buyerPhone,
          farmerId: o.farmerId,
          items: o.items,
          total: Number(Number(o.total).toFixed(2)),
          status: "pending",
          createdAt: nowIso
        };
        batch.set(ref, doc);
        created.push(doc);
      });
      await batch.commit();
    } else {
      const orders = readLS(LS_ORDERS, []);
      orderPayloads.forEach((o, idx) => {
        const doc = {
          id: "ord-" + Date.now() + "-" + idx,
          buyerId: o.buyerId,
          buyerName: o.buyerName,
          buyerPhone: o.buyerPhone,
          farmerId: o.farmerId,
          items: o.items,
          total: Number(Number(o.total).toFixed(2)),
          status: "pending",
          createdAt: nowIso
        };
        orders.unshift(doc);
        created.push(doc);
      });
      writeLS(LS_ORDERS, orders);
    }
    return created;
  }

  async function fetchFarmerOrders(farmerId) {
    init();
    if (useFirebase) {
      const snap = await db
        .collection("orders")
        .where("farmerId", "==", farmerId)
        .get();
      return snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      const orders = readLS(LS_ORDERS, []);
      return orders
        .filter((o) => o.farmerId === farmerId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  }

  async function updateOrderStatus(orderId, status) {
    init();
    if (useFirebase) {
      await db.collection("orders").doc(orderId).update({ status });
    } else {
      const orders = readLS(LS_ORDERS, []);
      const target = orders.find((o) => o.id === orderId);
      if (target) {
        target.status = status;
        writeLS(LS_ORDERS, orders);
      }
    }
  }

  /**
   * Upload image directly to Cloudinary (unsigned upload preset).
   * If Cloudinary is not configured yet, returns a local DataURL in demo mode so preview & publish still work.
   */
  async function uploadImageToCloudinary(file) {
    if (!file) return "";
    if (!file.type || !file.type.startsWith("image/")) {
      throw new Error("يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP).");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت).");
    }

    if (window.isCloudinaryConfigured && window.isCloudinaryConfigured()) {
      const cfg = window.CROPFLOW_CONFIG.cloudinary;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", cfg.uploadPreset);
      if (cfg.folder) formData.append("folder", cfg.folder);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`,
        { method: "POST", body: formData }
      );
      if (!res.ok) {
        throw new Error("فشل رفع الصورة إلى Cloudinary. تحقق من Cloud Name و Unsigned Upload Preset.");
      }
      const data = await res.json();
      return data.secure_url || data.url;
    }

    // Fallback when Cloudinary isn't configured yet (reads local preview as DataURL)
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة."));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Seed the two demo accounts and 6 demo products into Firestore (or reset local demo store).
   * Idempotent: safe to run more than once.
   */
  async function seedDemoData(logFn) {
    init();
    const log = typeof logFn === "function" ? logFn : console.log;
    const demo = window.CROPFLOW_DEMO;

    if (!useFirebase) {
      localStorage.removeItem(LS_USERS);
      localStorage.removeItem(LS_PRODUCTS);
      localStorage.removeItem(LS_ORDERS);
      ensureLocalSeed();
      log("تمت تهيئة البيانات التجريبية في الوضع المحلي (localStorage).");
      return { mode: "local", farmerUid: demo.farmer.uid };
    }

    // 1) Farmer demo account
    log("1/3 تجهيز حساب المزارع التجريبي...");
    let farmerUid;
    try {
      const cred = await auth.createUserWithEmailAndPassword(demo.farmer.email, demo.farmer.password);
      farmerUid = cred.user.uid;
      log("تم إنشاء حساب المزارع في Firebase Auth.");
    } catch (err) {
      if (err && err.code === "auth/email-already-in-use") {
        const cred = await auth.signInWithEmailAndPassword(demo.farmer.email, demo.farmer.password);
        farmerUid = cred.user.uid;
        log("حساب المزارع موجود مسبقاً — تم تسجيل الدخول لتحديث بياناته.");
      } else {
        throw err;
      }
    }

    const farmerDoc = {
      uid: farmerUid,
      name: demo.farmer.name,
      email: demo.farmer.email,
      role: "farmer",
      phone: demo.farmer.phone,
      farmName: demo.farmer.farmName,
      location: demo.farmer.location,
      farmImage: demo.farmer.farmImage
    };
    await db.collection("users").doc(farmerUid).set(farmerDoc, { merge: true });
    log("تم حفظ ملف مزرعة الوادي الأخضر في مجموعة users.");

    // 2) Seed 6 demo products linked to farmerUid (while signed in as farmer!)
    log("2/3 إضافة المحاصيل التجريبية (6 محاصيل)...");
    const batch = db.batch();
    const nowMs = Date.now();
    demo.products.forEach((p, idx) => {
      const ref = db.collection("products").doc(p.id);
      batch.set(
        ref,
        {
          id: p.id,
          title: p.title,
          category: p.category,
          price: Number(p.price),
          unit: p.unit,
          qtyAvailable: Number(p.qtyAvailable),
          availableFrom: p.availableFrom,
          availableUntil: p.availableUntil,
          imageUrl: p.imageUrl,
          farmId: farmerUid,
          farmName: demo.farmer.farmName,
          createdAt: new Date(nowMs - idx * 60000).toISOString()
        },
        { merge: true }
      );
    });
    await batch.commit();
    log("تم حفظ 6 محاصيل تجريبية مرتبطة بمزرعة الوادي الأخضر.");

    await auth.signOut();

    // 3) Buyer demo account
    log("3/3 تجهيز حساب المشتري التجريبي...");
    let buyerUid;
    try {
      const cred = await auth.createUserWithEmailAndPassword(demo.buyer.email, demo.buyer.password);
      buyerUid = cred.user.uid;
      log("تم إنشاء حساب المشتري في Firebase Auth.");
    } catch (err) {
      if (err && err.code === "auth/email-already-in-use") {
        const cred = await auth.signInWithEmailAndPassword(demo.buyer.email, demo.buyer.password);
        buyerUid = cred.user.uid;
        log("حساب المشتري موجود مسبقاً — تم تسجيل الدخول لتحديث بياناته.");
      } else {
        throw err;
      }
    }

    const buyerDoc = {
      uid: buyerUid,
      name: demo.buyer.name,
      email: demo.buyer.email,
      role: "buyer",
      phone: demo.buyer.phone
    };
    await db.collection("users").doc(buyerUid).set(buyerDoc, { merge: true });
    log("تم حفظ ملف مطعم الريف الطازج في مجموعة users.");

    await auth.signOut();
    log("تمت العملية بنجاح! تم تسجيل الخروج لتعود للبدء كزائر.");

    return { mode: "firebase", farmerUid, buyerUid };
  }

  window.CropFlowStore = {
    init,
    isLiveFirebase,
    onAuthChange,
    signIn,
    signUp,
    signOut,
    fetchFarmersMap,
    fetchProducts,
    addProduct,
    addProductsBatch,
    updateProduct,
    deleteProduct,
    createOrders,
    fetchFarmerOrders,
    updateOrderStatus,
    uploadImageToCloudinary,
    seedDemoData
  };

  window.seedCropFlowDemo = seedDemoData;
})();
