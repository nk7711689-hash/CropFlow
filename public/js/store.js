/**
 * CropFlow JO — Unified Data Service (Firebase Auth + Firestore + Cloudinary)
 *
 * - يدعم تسجيل الدخول وإنشاء الحساب برقم الهاتف الأردني (مع تحويل داخلي إلى @phone.cropflow.jo لـ Firebase Auth)
 *   بدون الحاجة لأي خدمة SMS OTP مدفوعة، مع الحفاظ التام على تسجيل الدخول بالإيميل للحسابات القديمة.
 * - يحفظ varietyKey و categoryLabel في كل منتج، ويدعم تخزين وحساب متوسط أسعار السوق.
 * - يعمل تلقائياً في وضع التجربة المحلي (localStorage) إن لم تُضبط مفاتيح Firebase في config.js.
 */
(function () {
  const LS_USERS = "cropflow_demo_users_v2";
  const LS_PRODUCTS = "cropflow_demo_products_v2";
  const LS_AVERAGES = "cropflow_market_averages_v1";
  const LS_ORDERS = "cropflow_demo_orders_v1";
  const LS_SESSION = "cropflow_demo_session_v2";

  const PHONE_AUTH_DOMAIN = "phone.cropflow.jo";

  let useFirebase = false;
  let auth = null;
  let db = null;
  let initialized = false;

  function toAsciiDigits(input) {
    return String(input || "")
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  }

  function normalizeJordanPhone(input) {
    let digits = toAsciiDigits(input).replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("00962")) digits = digits.slice(5);
    else if (digits.startsWith("962")) digits = digits.slice(3);
    if (digits.length === 9 && digits.startsWith("7")) {
      digits = "0" + digits;
    }
    return digits;
  }

  function isValidJordanPhone(input) {
    const norm = normalizeJordanPhone(input);
    return /^07[789]\d{7}$/.test(norm);
  }

  function phoneToAuthEmail(input) {
    const norm = normalizeJordanPhone(input);
    return norm ? `${norm}@${PHONE_AUTH_DOMAIN}` : "";
  }

  function isSyntheticPhoneEmail(email) {
    return String(email || "").toLowerCase().endsWith(`@${PHONE_AUTH_DOMAIN}`);
  }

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

  const KNOWN_BAD_IMAGE_IDS = [
    "photo-1615484477778-ca3b77940c25", // wrong pear photo used on eggplant
    "photo-1597362925123-77861d3fbac7", // wrong mixed veg photo used on zucchini & dates
    "photo-1518977822534-7049a61ee0c2", // wrong rainfed tomato photo
    "photo-1561136594-7f68413baa99",    // replaced trellis tomato photo
    "photo-1623428187969-5da2dcea5ebf", // replaced okra photo
    "photo-1615485290382-441e4d049cb5", // replaced pomegranate photo
    "photo-1537640538966-79f369143f8f", // replaced grapes photo
    "photo-1594282486553-05b4d8fbff9f", // unavailable cabbage image
    "photo-1563114773-84221bd6223d"     // unavailable watermelon image
  ];

  function repairProductImage(p) {
    if (!p || typeof p !== "object") return p;
    const url = String(p.imageUrl || "");
    const catalog = window.CROPFLOW_VARIETIES;
    const vKey = p.varietyKey || (catalog && catalog.guessVarietyFromTitle(p.title)?.key) || "";
    const meta = vKey && catalog ? catalog.findVarietyByKey(vKey) : null;
    const mappedImage = window.CROPFLOW_DEMO.cropImageMap && window.CROPFLOW_DEMO.cropImageMap.get(vKey);
    const isStaleOrWrong =
      !url ||
      /^(seed-prod-|seed-myfarm-|seed-cropflow-)/.test(String(p.id || "")) ||
      KNOWN_BAD_IMAGE_IDS.some((badId) => url.includes(badId)) ||
      (vKey === "parsley" && url.includes("photo-1576045057995-568f588f82fb")) ||
      ((vKey === "thyme_green" || vKey === "sage") && url.includes("photo-1515586000433-45406d8e6662"));

    if (isStaleOrWrong && (mappedImage || (meta && meta.defaultImage))) {
      return { ...p, varietyKey: vKey || p.varietyKey, imageUrl: mappedImage || meta.defaultImage };
    }
    return p;
  }

  function ensureLocalSeed() {
    const demo = window.CROPFLOW_DEMO;
    if (!readLS(LS_USERS, null)) {
      const allUsers = (demo.farms || [demo.farmer]).filter(Boolean);
      writeLS(LS_USERS, allUsers);
    }
    if (!readLS(LS_PRODUCTS, null)) {
      const seededProducts = demo.buildLocalSeedProducts
        ? demo.buildLocalSeedProducts()
        : [];
      writeLS(LS_PRODUCTS, seededProducts);
    } else {
      // Auto-repair stale/wrong image URLs in existing localStorage cache without losing user data
      const existing = readLS(LS_PRODUCTS, []);
      let changed = false;
      const repaired = existing.map((p) => {
        const fixed = repairProductImage(p);
        if (fixed !== p) changed = true;
        return fixed;
      });
      if (changed) {
        writeLS(LS_PRODUCTS, repaired);
      }
    }
    if (!readLS(LS_ORDERS, null)) {
      writeLS(LS_ORDERS, []);
    }
    if (!readLS(LS_AVERAGES, null) && window.CropFlowMarketAverages) {
      const seededProducts = readLS(LS_PRODUCTS, []);
      writeLS(LS_AVERAGES, window.CropFlowMarketAverages.compute(seededProducts, 72));
    }
  }

  function sanitizeUser(u) {
    if (!u) return null;
    const copy = { ...u };
    delete copy.password;
    return copy;
  }

  function mapFirebaseAuthError(err, isPhoneFlow) {
    const code = (err && err.code) || "";
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return isPhoneFlow
          ? "رقم الهاتف أو كلمة المرور غير صحيحة."
          : "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      case "auth/email-already-in-use":
        return isPhoneFlow
          ? "رقم الهاتف هذا مسجل مسبقاً."
          : "هذا البريد الإلكتروني مسجل مسبقاً.";
      case "auth/invalid-email":
        return isPhoneFlow
          ? "صيغة رقم الهاتف الأردني غير صحيحة (مثال: 0791234567)."
          : "صيغة البريد الإلكتروني غير صحيحة.";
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
              email: isSyntheticPhoneEmail(fbUser.email) ? "" : (fbUser.email || ""),
              authEmail: fbUser.email || "",
              role: "buyer",
              phone: isSyntheticPhoneEmail(fbUser.email)
                ? String(fbUser.email || "").split("@")[0]
                : ""
            });
          }
        } catch (err) {
          console.error("Error loading user profile:", err);
          cb({
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email || "مستخدم",
            email: isSyntheticPhoneEmail(fbUser.email) ? "" : (fbUser.email || ""),
            authEmail: fbUser.email || "",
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

  /**
   * Sign in with EITHER a Jordanian phone number OR a legacy email address.
   */
  async function signIn(identifier, password) {
    init();
    const rawId = String(identifier || "").trim();
    const isEmail = rawId.includes("@");
    let authEmail = "";
    let normPhone = "";

    if (isEmail) {
      authEmail = rawId.toLowerCase();
    } else {
      normPhone = normalizeJordanPhone(rawId);
      if (!isValidJordanPhone(normPhone)) {
        throw new Error("أدخل رقم هاتف أردني صحيح (مثل 0791234567) أو بريداً إلكترونياً.");
      }
      authEmail = phoneToAuthEmail(normPhone);
    }

    if (useFirebase) {
      try {
        const cred = await auth.signInWithEmailAndPassword(authEmail, password);
        const doc = await db.collection("users").doc(cred.user.uid).get();
        if (doc.exists) return doc.data();
        return {
          uid: cred.user.uid,
          name: cred.user.displayName || normPhone || authEmail,
          email: isEmail ? authEmail : "",
          authEmail,
          role: "buyer",
          phone: normPhone
        };
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err, !isEmail));
      }
    } else {
      const users = readLS(LS_USERS, []);
      const found = users.find((u) => {
        if (u.password !== password) return false;
        if (isEmail) {
          return (
            String(u.authEmail || "").toLowerCase() === authEmail ||
            String(u.email || "").toLowerCase() === authEmail
          );
        }
        return (
          String(u.authEmail || "").toLowerCase() === authEmail ||
          normalizeJordanPhone(u.phone) === normPhone
        );
      });
      if (!found) {
        throw new Error(
          isEmail
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            : "رقم الهاتف أو كلمة المرور غير صحيحة."
        );
      }
      localStorage.setItem(LS_SESSION, found.uid);
      return sanitizeUser(found);
    }
  }

  /**
   * Sign up with Jordanian phone as primary identifier (email is optional).
   * Internally converts phone -> `${phone}@phone.cropflow.jo` for free Firebase Auth Email/Password.
   */
  async function signUp(payload) {
    init();
    const normPhone = normalizeJordanPhone(payload.phone);
    if (!isValidJordanPhone(normPhone)) {
      throw new Error("أدخل رقم هاتف أردني صحيح يبدأ بـ 077 أو 078 أو 079.");
    }

    const optionalEmail = String(payload.email || "").trim().toLowerCase();
    if (optionalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(optionalEmail)) {
      throw new Error("صيغة البريد الإلكتروني الاختياري غير صحيحة.");
    }

    const authEmail = phoneToAuthEmail(normPhone);
    const role = payload.role === "farmer" ? "farmer" : "buyer";
    const profileBase = {
      name: String(payload.name || "").trim() || (role === "farmer" ? payload.farmName : normPhone),
      phone: normPhone,
      email: optionalEmail,
      authEmail,
      role
    };
    if (role === "farmer") {
      profileBase.farmName = String(payload.farmName || "").trim();
      profileBase.location = String(payload.location || "").trim();
      profileBase.farmImage = payload.farmImage || window.CROPFLOW_DEMO.defaultFarmImage;
    }

    if (useFirebase) {
      try {
        const cred = await auth.createUserWithEmailAndPassword(authEmail, payload.password);
        const profile = { uid: cred.user.uid, ...profileBase };
        await db.collection("users").doc(cred.user.uid).set(profile);
        return profile;
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err, true));
      }
    } else {
      const users = readLS(LS_USERS, []);
      if (
        users.some(
          (u) =>
            normalizeJordanPhone(u.phone) === normPhone ||
            String(u.authEmail || "").toLowerCase() === authEmail
        )
      ) {
        throw new Error("رقم الهاتف هذا مسجل مسبقاً.");
      }
      if (
        optionalEmail &&
        users.some((u) => String(u.email || "").toLowerCase() === optionalEmail)
      ) {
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
      return snap.docs.map((doc) => repairProductImage({ id: doc.id, ...doc.data() }));
    } else {
      const list = readLS(LS_PRODUCTS, []).map(repairProductImage);
      return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  }

  function buildProductRecord(data, createdAtIso) {
    const categoryLabel = String(data.categoryLabel || data.category || "خضار").trim();
    const varietyKey =
      String(data.varietyKey || "").trim() ||
      (window.CROPFLOW_VARIETIES &&
        (window.CROPFLOW_VARIETIES.guessVarietyFromTitle(data.title)?.key ||
          window.CROPFLOW_VARIETIES.slugifyCustomVariety(data.title))) ||
      "other";

    return {
      title: String(data.title || "").trim(),
      varietyKey,
      categoryLabel,
      category: categoryLabel,
      price: Number(data.price),
      unit: data.unit || "كغ",
      qtyAvailable: Number(data.qtyAvailable),
      description: String(data.description || "").trim(),
      availableFrom: data.availableFrom || createdAtIso.slice(0, 10),
      availableUntil: data.availableUntil || "",
      imageUrl: data.imageUrl == null ? window.CROPFLOW_DEMO.defaultProductImage : data.imageUrl,
      farmId: data.farmId,
      farmName: data.farmName,
      createdAt: createdAtIso
    };
  }

  async function addProduct(data) {
    init();
    const nowIso = new Date().toISOString();
    const record = buildProductRecord(data, nowIso);

    if (useFirebase) {
      const ref = db.collection("products").doc();
      const finalDoc = { id: ref.id, ...record };
      await ref.set(finalDoc);
      return finalDoc;
    } else {
      const list = readLS(LS_PRODUCTS, []);
      const finalDoc = {
        id: "prod-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        ...record
      };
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
        const doc = { id: ref.id, ...buildProductRecord(data, createdAt) };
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
          ...buildProductRecord(data, createdAt)
        };
      });
      writeLS(LS_PRODUCTS, [...created, ...list]);
      return created;
    }
  }

  async function updateProduct(productId, updates) {
    init();
    const categoryLabel = String(updates.categoryLabel || updates.category || "خضار").trim();
    const varietyKey =
      String(updates.varietyKey || "").trim() ||
      (window.CROPFLOW_VARIETIES &&
        (window.CROPFLOW_VARIETIES.guessVarietyFromTitle(updates.title)?.key ||
          window.CROPFLOW_VARIETIES.slugifyCustomVariety(updates.title))) ||
      "other";

    const clean = {
      title: String(updates.title || "").trim(),
      varietyKey,
      categoryLabel,
      category: categoryLabel,
      price: Number(updates.price),
      unit: updates.unit || "كغ",
      qtyAvailable: Number(updates.qtyAvailable),
      availableFrom: updates.availableFrom || "",
      availableUntil: updates.availableUntil || "",
      imageUrl: updates.imageUrl == null ? window.CROPFLOW_DEMO.defaultProductImage : updates.imageUrl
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

  async function saveMarketAverages(averages) {
    init();
    const list = Array.isArray(averages) ? averages : [];
    if (useFirebase) {
      const batch = db.batch();
      list.forEach((avg) => {
        if (!avg || !avg.varietyKey) return;
        const ref = db.collection("marketAverages").doc(String(avg.varietyKey));
        batch.set(ref, avg, { merge: true });
      });
      await batch.commit();
    } else {
      writeLS(LS_AVERAGES, list);
    }
    return list;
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

  async function updateUserProfile(uid, updates) {
    init();
    const normPhone = updates.phone ? normalizeJordanPhone(updates.phone) : "";
    if (updates.phone && !isValidJordanPhone(normPhone)) {
      throw new Error("أدخل رقم هاتف أردني صحيح يبدأ بـ 077 أو 078 أو 079.");
    }
    const optionalEmail = String(updates.email || "").trim().toLowerCase();
    if (optionalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(optionalEmail)) {
      throw new Error("صيغة البريد الإلكتروني غير صحيحة.");
    }

    const clean = {
      name: String(updates.name || "").trim(),
      phone: normPhone,
      email: optionalEmail
    };
    if (updates.role === "farmer") {
      clean.farmName = String(updates.farmName || updates.name || "").trim();
      clean.location = String(updates.location || "").trim();
    }
    if (updates.avatarUrl !== undefined && updates.avatarUrl !== "") {
      clean.avatarUrl = String(updates.avatarUrl).trim();
      if (updates.role === "farmer") {
        clean.farmImage = clean.avatarUrl;
      }
    }

    if (useFirebase) {
      await db.collection("users").doc(uid).set(clean, { merge: true });
      const snap = await db.collection("users").doc(uid).get();
      return snap.exists ? snap.data() : { uid, ...clean };
    } else {
      const users = readLS(LS_USERS, []);
      const idx = users.findIndex((u) => u.uid === uid);
      if (idx === -1) throw new Error("لم يتم العثور على الحساب.");
      users[idx] = { ...users[idx], ...clean };
      writeLS(LS_USERS, users);
      return sanitizeUser(users[idx]);
    }
  }

  async function changePassword(currentPassword, newPassword) {
    init();
    if (!newPassword || newPassword.length < 6) {
      throw new Error("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.");
    }
    if (useFirebase) {
      const fbUser = auth.currentUser;
      if (!fbUser) {
        throw new Error("يرجى تسجيل الدخول أولاً.");
      }
      if (!currentPassword) {
        throw new Error("أدخل كلمة المرور الحالية للتحقق.");
      }
      try {
        const cred = window.firebase.auth.EmailAuthProvider.credential(fbUser.email, currentPassword);
        await fbUser.reauthenticateWithCredential(cred);
        await fbUser.updatePassword(newPassword);
        return true;
      } catch (err) {
        const code = (err && err.code) || "";
        if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
          throw new Error("كلمة المرور الحالية غير صحيحة.");
        }
        if (code === "auth/weak-password") {
          throw new Error("كلمة المرور الجديدة ضعيفة (6 أحرف على الأقل).");
        }
        if (code === "auth/requires-recent-login") {
          throw new Error("لأمان حسابك، يرجى تسجيل الخروج والدخول مجدداً ثم تغيير كلمة المرور.");
        }
        throw new Error((err && err.message) || "تعذر تغيير كلمة المرور.");
      }
    } else {
      const uid = localStorage.getItem(LS_SESSION);
      const users = readLS(LS_USERS, []);
      const idx = users.findIndex((u) => u.uid === uid);
      if (idx === -1) throw new Error("يرجى تسجيل الدخول أولاً.");
      if (users[idx].password !== currentPassword) {
        throw new Error("كلمة المرور الحالية غير صحيحة.");
      }
      users[idx].password = newPassword;
      writeLS(LS_USERS, users);
      return true;
    }
  }

  /**
   * Safely populate the currently logged-in farm (without deleting any account or other farm data).
   * Uses deterministic doc IDs with merge:true so re-running never duplicates products.
   */
  async function seedCurrentFarmCrops(userProfile, logFn) {
    init();
    const log = typeof logFn === "function" ? logFn : console.log;
    if (!userProfile || !userProfile.uid) {
      throw new Error("سجّل دخولك أولاً بحساب مزارع لتعبئة محاصيل مزرعتك.");
    }
    if (userProfile.role !== "farmer") {
      throw new Error("هذا الخيار مخصص لحسابات المزارعين فقط.");
    }

    const template = (window.CROPFLOW_DEMO && window.CROPFLOW_DEMO.myFarmTemplate) || [];
    const uid = userProfile.uid;
    const farmName = userProfile.farmName || userProfile.name || "مزرعة";
    const uidShort = String(uid).replace(/[^a-zA-Z0-9]/g, "").slice(0, 10) || "farm";
    const nowMs = Date.now();
    const untilDate = new Date(nowMs + 18 * 86400 * 1000).toISOString().slice(0, 10);

    const createdDocs = template.map((t) => {
      const id = `seed-myfarm-${uidShort}-${t.slug}`;
      const createdAt = new Date(nowMs - t.hoursAgo * 3600 * 1000).toISOString();
      const availableFrom = new Date(nowMs - Math.max(24, t.hoursAgo) * 3600 * 1000).toISOString().slice(0, 10);
      return {
        id,
        title: t.title,
        varietyKey: t.varietyKey,
        categoryLabel: t.categoryLabel,
        category: t.categoryLabel,
        price: Number(t.price),
        unit: t.unit,
        qtyAvailable: Number(t.qtyAvailable),
        availableFrom,
        availableUntil: untilDate,
        imageUrl: t.imageUrl,
        farmId: uid,
        farmName,
        createdAt
      };
    });

    if (useFirebase) {
      const batch = db.batch();
      createdDocs.forEach((doc) => {
        batch.set(db.collection("products").doc(doc.id), doc, { merge: true });
      });
      await batch.commit();
      if (window.CropFlowMarketAverages) {
        const allProds = await fetchProducts();
        const avgs = window.CropFlowMarketAverages.compute(allProds, 72);
        await saveMarketAverages(avgs).catch(() => {});
      }
    } else {
      const list = readLS(LS_PRODUCTS, []);
      const byId = {};
      list.forEach((p) => { byId[p.id] = p; });
      createdDocs.forEach((doc) => { byId[doc.id] = doc; });
      const merged = Object.values(byId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      writeLS(LS_PRODUCTS, merged);
      if (window.CropFlowMarketAverages) {
        writeLS(LS_AVERAGES, window.CropFlowMarketAverages.compute(merged, 72));
      }
    }

    log(`✓ تمت تعبئة «${farmName}» بـ ${createdDocs.length} محصولاً متنوعاً ضمن آخر 72 ساعة دون مسح أي حساب.`);
    return createdDocs;
  }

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

    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة."));
      reader.readAsDataURL(file);
    });
  }

  function getSeedFarmsAndProducts() {
    const demo = window.CROPFLOW_DEMO;
    const farms = demo.farms || [demo.farmer];
    const products = demo.products || [];
    const allowedVarietyKeys = new Set([
      "tomato_baladi",
      "orange_jaffa",
      "cucumber_baladi",
      "arugula",
      "apple_red",
      "apple_green",
      "banana_valley",
      "potato_spunta",
      "eggplant_baladi"
    ]);
    if (farms.length !== 6 || products.length !== 90 || products.length !== farms.length * 15) {
      throw new Error("بيانات البذور غير مكتملة: يجب أن تحتوي على 6 مزارع و90 عرضاً.");
    }
    if (farms.some((farm) => products.filter((product) => product.farmKey === farm.key).length !== 15)) {
      throw new Error("بيانات البذور غير مكتملة: يجب أن يحتوي كل مزارع على 15 عرضاً.");
    }
    if (
      products.some((product) => !allowedVarietyKeys.has(product.varietyKey)) ||
      new Set(products.map((product) => product.varietyKey)).size !== allowedVarietyKeys.size
    ) {
      throw new Error("يجب أن تقتصر عروض البذور على الأصناف الأساسية التسعة.");
    }
    if (
      demo.cropImageMap.size !== allowedVarietyKeys.size ||
      new Set(demo.cropImageMap.values()).size !== demo.cropImageMap.size ||
      products.some((product) =>
        !product.imageUrl || product.imageUrl !== demo.cropImageMap.get(product.varietyKey)
      )
    ) {
      throw new Error("رابط صورة أحد المحاصيل لا يطابق قاموس صور الأصناف.");
    }
    if (products.some((product) => !Number.isFinite(product.hoursAgo) || product.hoursAgo < 0 || product.hoursAgo >= 48)) {
      throw new Error("يجب أن تكون تواريخ عروض البذور ضمن آخر 48 ساعة.");
    }
    return { demo, farms, products };
  }

  function getDemoFarmProfile(farm, uid) {
    return {
      uid,
      name: farm.name,
      farmName: farm.farmName,
      email: farm.email || "",
      authEmail: farm.authEmail || farm.email || phoneToAuthEmail(farm.phone),
      role: "farmer",
      phone: normalizeJordanPhone(farm.phone),
      location: farm.location,
      farmImage: farm.farmImage
    };
  }

  async function deleteInChunks(documents) {
    for (let start = 0; start < documents.length; start += 400) {
      const batch = db.batch();
      documents.slice(start, start + 400).forEach((document) => batch.delete(document.ref));
      await batch.commit();
    }
  }

  async function signInDemoFarm(farm) {
    const email = farm.authEmail || farm.email || phoneToAuthEmail(farm.phone);
    try {
      return await auth.signInWithEmailAndPassword(email, farm.password);
    } catch (error) {
      if (error && error.code === "auth/user-not-found") {
        throw new Error(`حساب ${farm.farmName} غير موجود. شغّل خطوة إنشاء الحسابات أولاً.`);
      }
      throw error;
    }
  }

  async function ensureDemoAccounts(logFn, progressFn) {
    init();
    const log = typeof logFn === "function" ? logFn : console.log;
    const reportProgress = typeof progressFn === "function" ? progressFn : () => {};
    const { demo, farms } = getSeedFarmsAndProducts();

    if (!useFirebase) {
      const users = readLS(LS_USERS, []);
      const seededEmails = new Set([
        ...(demo.legacySeedEmails || []),
        ...farms.map((farm) =>
          String(farm.authEmail || farm.email || phoneToAuthEmail(farm.phone)).toLowerCase()
        )
      ].map((email) => String(email).toLowerCase()));
      const retainedUsers = users.filter((user) =>
        !seededEmails.has(String(user && (user.authEmail || user.email) || "").toLowerCase())
      );
      writeLS(LS_USERS, [...retainedUsers, ...farms]);
      reportProgress({ stage: "accounts", current: farms.length, total: farms.length });
      log(`تم تجهيز حسابات ${farms.length} مزارع في الوضع المحلي.`);
      return { mode: "local", farmsCount: farms.length };
    }

    await auth.signOut();
    for (let farmIndex = 0; farmIndex < farms.length; farmIndex++) {
      const farm = farms[farmIndex];
      const email = farm.authEmail || farm.email || phoneToAuthEmail(farm.phone);
      let credential;
      try {
        credential = await auth.createUserWithEmailAndPassword(email, farm.password);
      } catch (error) {
        if (!error || error.code !== "auth/email-already-in-use") throw error;
        credential = await auth.signInWithEmailAndPassword(email, farm.password);
      }
      try {
        await db.collection("users").doc(credential.user.uid).set(
          getDemoFarmProfile(farm, credential.user.uid),
          { merge: true }
        );
      } finally {
        await auth.signOut();
      }
      reportProgress({ stage: "accounts", current: farmIndex + 1, total: farms.length });
      log(`  • تم تجهيز حساب ${farm.farmName} (${farmIndex + 1}/${farms.length}).`);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    log("اكتملت خطوة إنشاء الحسابات. شغّل الآن خطوة تعبئة العروض.");
    return { mode: "firebase", farmsCount: farms.length };
  }

  /**
   * Reseed listings only. Accounts must be prepared separately with ensureDemoAccounts.
   */
  async function seedDemoData(logFn, progressFn) {
    init();
    const log = typeof logFn === "function" ? logFn : console.log;
    const reportProgress = typeof progressFn === "function" ? progressFn : () => {};
    const { demo, farms, products } = getSeedFarmsAndProducts();
    const nowMs = Date.now();
    const untilDate = new Date(nowMs + 18 * 86400000).toISOString().slice(0, 10);
    const seededDocs = [];
    let deletedProductsCount = 0;
    let progressCount = 0;

    if (!useFirebase) {
      const existingProducts = readLS(LS_PRODUCTS, []);
      const retainedProducts = existingProducts.filter((product) =>
        !/^(seed-prod-|seed-myfarm-|seed-cropflow-)/.test(String(product && product.id || ""))
      );
      const seededProducts = demo.buildLocalSeedProducts();
      writeLS(LS_PRODUCTS, [...retainedProducts, ...seededProducts]);
      localStorage.removeItem(LS_AVERAGES);
      if (window.CropFlowMarketAverages) {
        const averages = window.CropFlowMarketAverages.compute(await fetchProducts(), 48);
        await saveMarketAverages(averages);
        log(`تم تحديث متوسطات ${averages.length} صنفاً في الوضع المحلي.`);
      }
      reportProgress({ current: seededProducts.length, total: products.length, stage: "complete" });
      log(`تمت تهيئة ${farms.length} مزارع و${seededProducts.length} محصولاً في الوضع المحلي.`);
      return { mode: "local", farmsCount: farms.length, productsCount: seededProducts.length };
    }

    log("1/3 مسح عروض البذور القديمة ثم إعادة تعبئة العروض...");
    reportProgress({ stage: "clear", current: 0, total: farms.length });
    for (let farmIndex = 0; farmIndex < farms.length; farmIndex++) {
      const farm = farms[farmIndex];
      const credential = await signInDemoFarm(farm);
      const uid = credential.user.uid;
      let farmProducts;
      try {
        const ownedProducts = await db.collection("products").where("farmId", "==", uid).get();
        const oldSeedProducts = ownedProducts.docs.filter((document) =>
          /^(seed-prod-|seed-myfarm-|seed-cropflow-)/.test(document.id)
        );
        await deleteInChunks(oldSeedProducts);
        deletedProductsCount += oldSeedProducts.length;
        reportProgress({ stage: "clear", current: farmIndex + 1, total: farms.length });

        farmProducts = products.filter((product) => product.farmKey === farm.key);
        const batch = db.batch();
        farmProducts.forEach((product) => {
          const createdAt = new Date(nowMs - product.hoursAgo * 3600000).toISOString();
          const availableFrom = new Date(nowMs - Math.max(24, product.hoursAgo) * 3600000).toISOString().slice(0, 10);
          const record = {
            id: product.id,
            title: product.title,
            varietyKey: product.varietyKey,
            categoryLabel: product.categoryLabel,
            category: product.categoryLabel,
            price: Number(product.price),
            unit: product.unit,
            qtyAvailable: Number(product.qtyAvailable),
            description: product.description,
            availableFrom,
            availableUntil: untilDate,
            imageUrl: demo.cropImageMap.get(product.varietyKey),
            farmId: uid,
            farmName: farm.farmName,
            createdAt
          };
          batch.set(db.collection("products").doc(product.id), record);
          seededDocs.push(record);
        });
        await batch.commit();
      } finally {
        await auth.signOut();
      }

      progressCount += farmProducts.length;
      reportProgress({ stage: "seed", current: progressCount, total: products.length });
      log(`  • ${farm.farmName} — ${farmProducts.length} عروض (${progressCount}/${products.length}).`);
      await new Promise((resolve) => setTimeout(resolve, 250));
    }

    if (window.CropFlowMarketAverages) {
      log("2/3 تحديث متوسطات أسعار السوق...");
      reportProgress({ stage: "averages", current: products.length, total: products.length });
      await signInDemoFarm(farms[0]);
      try {
        const allProducts = await fetchProducts();
        const averages = window.CropFlowMarketAverages.compute(allProducts, 48);
        await saveMarketAverages(averages);
        log(`  • حُدّثت متوسطات ${averages.length} صنفاً.`);
      } finally {
        await auth.signOut();
      }
    }

    reportProgress({ stage: "complete", current: products.length, total: products.length });
    log(`3/3 اكتملت التعبئة: ${farms.length} مزارع و${seededDocs.length} عروض.`);
    return { mode: "firebase", farmsCount: farms.length, productsCount: seededDocs.length, deletedProductsCount };
  }

  window.CropFlowStore = {
    init,
    isLiveFirebase,
    normalizeJordanPhone,
    isValidJordanPhone,
    phoneToAuthEmail,
    onAuthChange,
    signIn,
    signUp,
    signOut,
    updateUserProfile,
    changePassword,
    fetchFarmersMap,
    fetchProducts,
    addProduct,
    addProductsBatch,
    updateProduct,
    deleteProduct,
    saveMarketAverages,
    createOrders,
    fetchFarmerOrders,
    updateOrderStatus,
    uploadImageToCloudinary,
    seedCurrentFarmCrops,
    ensureDemoAccounts,
    seedDemoData
  };

  window.seedCropFlowDemo = seedDemoData;
})();
