/**
 * CropFlow — Soft Modern RTL App Controller
 */
const categories = ["الكل", "خضار", "فواكه", "ورقيات"];
let activeCat = "الكل";
let currentUser = null;
let pendingAction = null;
let lastView = "home";
let currentFarmId = null;
let authMode = "login";
let farmerTab = "add";

let farmsMap = {};
let products = [];
let cart = [];
let selectedProductImageUrl = "";
let parsedCsvRows = [];
let toastTimer = null;

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url, fallback) {
  const val = String(url || "").trim();
  if (/^https?:\/\//i.test(val) || /^data:image\//i.test(val)) return val;
  return fallback || "";
}

function formatShortDate(dateStr) {
  if (!dateStr) return "--";
  const s = String(dateStr);
  return s.length >= 10 ? s.slice(5, 10) : s;
}

function normalizePhoneForWa(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("962")) return digits;
  if (digits.startsWith("0")) return "962" + digits.slice(1);
  return digits;
}

function openDialer(phone) {
  const clean = String(phone || "").replace(/[^\d+]/g, "");
  if (!clean) {
    showToast("رقم الهاتف غير متوفر");
    return;
  }
  window.location.href = `tel:${clean}`;
}

function openWhatsApp(phone, message) {
  const waNum = normalizePhoneForWa(phone);
  if (!waNum) {
    showToast("رقم واتساب غير متوفر");
    return;
  }
  const url = `https://wa.me/${waNum}${message ? "?text=" + encodeURIComponent(message) : ""}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function showToast(msg, duration = 2600) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, duration);
}

function getFarmInfo(farmId, fallbackName) {
  const f = farmsMap[farmId];
  if (f) {
    return {
      id: farmId,
      name: f.farmName || f.name || fallbackName || "مزرعة",
      location: f.location || "الأردن",
      phone: f.phone || "",
      img: safeUrl(f.farmImage, window.CROPFLOW_DEMO.defaultFarmImage)
    };
  }
  return {
    id: farmId,
    name: fallbackName || "مزرعة",
    location: "الأردن",
    phone: "",
    img: window.CROPFLOW_DEMO.defaultFarmImage
  };
}

function renderCategories() {
  const bar = document.getElementById("categoryBar");
  bar.innerHTML = categories
    .map((c) => {
      const active = activeCat === c;
      return `
        <button onclick="selectCategory('${escapeHtml(c)}')"
          class="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
            active
              ? "bg-emerald-600 text-white shadow-sm"
              : "bg-white text-stone-600 border border-stone-200"
          }">
          ${escapeHtml(c)}
        </button>
      `;
    })
    .join("");
}

function selectCategory(cat) {
  activeCat = cat;
  renderCategories();
  renderProducts();
}

function createCardHTML(p) {
  const farm = getFarmInfo(p.farmId, p.farmName);
  const img = safeUrl(p.imageUrl, window.CROPFLOW_DEMO.defaultProductImage);
  const price = Number(p.price || 0).toFixed(2);
  const untilLabel = formatShortDate(p.availableUntil);
  const safeId = escapeHtml(p.id);

  return `
    <div onclick="openProduct('${safeId}')" class="bg-white rounded-3xl overflow-hidden border border-stone-200/70 shadow-sm cursor-pointer hover:shadow-md transition">
      <div class="relative aspect-square bg-stone-100">
        <img src="${img}" alt="${escapeHtml(p.title)}" loading="lazy" class="w-full h-full object-cover" />
        <span class="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-stone-700 px-2 py-0.5 rounded-full">
          حتى ${escapeHtml(untilLabel)}
        </span>
      </div>
      <div class="p-2.5">
        <h4 class="text-xs font-bold text-stone-800 truncate">${escapeHtml(p.title)}</h4>
        <p class="text-[10px] text-stone-400 truncate mt-0.5">${escapeHtml(farm.name)}</p>
        <div class="flex items-center justify-between mt-2">
          <span class="text-xs font-extrabold text-emerald-700">${price} د.أ <span class="text-[10px] font-normal text-stone-400">/ ${escapeHtml(p.unit || "كغ")}</span></span>
          <button onclick="event.stopPropagation(); addToCart('${safeId}')" class="w-7 h-7 rounded-full bg-emerald-50 text-emerald-700 font-bold text-sm flex items-center justify-center border border-emerald-100 hover:bg-emerald-100 transition" aria-label="إضافة للسلة">+</button>
        </div>
      </div>
    </div>
  `;
}

function renderProducts() {
  const q = (document.getElementById("searchInput").value || "").trim().toLowerCase();
  const filtered = products.filter((p) => {
    const farm = getFarmInfo(p.farmId, p.farmName);
    const matchCat = activeCat === "الكل" || p.category === activeCat;
    const matchQ =
      !q ||
      String(p.title || "").toLowerCase().includes(q) ||
      String(farm.name || "").toLowerCase().includes(q) ||
      String(farm.location || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const avgBanner = document.getElementById("avgBanner");
  if (filtered.length > 0 && (activeCat !== "الكل" || q)) {
    const avg = filtered.reduce((s, x) => s + Number(x.price || 0), 0) / filtered.length;
    const label = activeCat !== "الكل" ? activeCat : q;
    document.getElementById("avgText").textContent = `متوسط السعر (${label}): ${avg.toFixed(2)} د.أ`;
    avgBanner.classList.remove("hidden");
  } else {
    avgBanner.classList.add("hidden");
  }

  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyGridState");
  if (!filtered.length) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
    grid.innerHTML = filtered.map(createCardHTML).join("");
  }
}

function openProduct(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  const farm = getFarmInfo(p.farmId, p.farmName);

  document.getElementById("mImg").src = safeUrl(p.imageUrl, window.CROPFLOW_DEMO.defaultProductImage);
  document.getElementById("mImg").alt = p.title || "";
  document.getElementById("mTitle").textContent = p.title || "";
  document.getElementById("mFarmBtn").textContent = `🏡 ${farm.name} • ${farm.location}`;
  document.getElementById("mFarmBtn").onclick = () => {
    closeProductModal();
    openFarm(farm.id);
  };
  document.getElementById("mPrice").textContent = `${Number(p.price || 0).toFixed(2)} د.أ`;
  document.getElementById("mUnit").textContent = `لكل ${p.unit || "كغ"}`;
  document.getElementById("mQty").textContent = `${p.qtyAvailable} ${p.unit || "كغ"}`;
  document.getElementById("mDates").textContent = `${formatShortDate(p.availableFrom)} → ${formatShortDate(p.availableUntil)}`;

  document.getElementById("mCallBtn").onclick = () =>
    requireAuth(() => openDialer(farm.phone));

  document.getElementById("mWaBtn").onclick = () =>
    requireAuth(() =>
      openWhatsApp(farm.phone, `مرحباً ${farm.name}، أرغب بالاستفسار عن محصول ${p.title} على منصة CropFlow.`)
    );

  document.getElementById("mAddBtn").onclick = () => {
    closeProductModal();
    addToCart(p.id);
  };

  document.getElementById("productModal").classList.remove("hidden");
}

function closeProductModal() {
  document.getElementById("productModal").classList.add("hidden");
}

function contactFarmWa(farmId, extraMessage) {
  const f = getFarmInfo(farmId);
  openWhatsApp(f.phone, extraMessage || `مرحباً ${f.name}، أتواصل معكم عبر CropFlow.`);
}

function contactOrderBuyer(orderId, channel) {
  const o = farmerOrdersCache.find((x) => x.id === orderId);
  if (!o) return;
  if (channel === "tel") {
    openDialer(o.buyerPhone);
  } else {
    openWhatsApp(
      o.buyerPhone,
      `مرحباً ${o.buyerName || ""}، تم استلام طلبك على منصة CropFlow بقيمة ${Number(o.total || 0).toFixed(2)} د.أ.`
    );
  }
}

let farmerOrdersCache = [];

function renderFarmHeader(farm, revealPhone) {
  const safeId = escapeHtml(farm.id);
  const phoneBlock = revealPhone && farm.phone
    ? `
      <div class="mt-2 flex flex-wrap items-center gap-1.5">
        <a href="tel:${escapeHtml(farm.phone)}" class="text-[10px] font-bold bg-stone-100 text-stone-700 px-2.5 py-1 rounded-full">📞 ${escapeHtml(farm.phone)}</a>
        <button onclick="contactFarmWa('${safeId}')" class="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">💬 واتساب</button>
      </div>
    `
    : `
      <button onclick="revealFarmContact('${safeId}')" class="mt-2 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-100">
        إظهار رقم التواصل / واتساب
      </button>
    `;

  document.getElementById("farmHeader").innerHTML = `
    <img src="${safeUrl(farm.img, window.CROPFLOW_DEMO.defaultFarmImage)}" alt="${escapeHtml(farm.name)}" class="w-16 h-16 rounded-2xl object-cover border border-stone-100 shrink-0" />
    <div class="flex-1 min-w-0">
      <h2 class="text-sm font-extrabold text-stone-800 truncate">${escapeHtml(farm.name)}</h2>
      <p class="text-[11px] text-stone-500 mt-0.5 truncate">📍 ${escapeHtml(farm.location)}</p>
      ${phoneBlock}
    </div>
  `;
}

function openFarm(farmId, revealPhone = false) {
  currentFarmId = farmId;
  const f = getFarmInfo(farmId);
  renderFarmHeader(f, revealPhone && !!currentUser);

  const farmProducts = products.filter((p) => p.farmId === farmId);
  const grid = document.getElementById("farmProductGrid");
  const empty = document.getElementById("farmEmptyState");
  if (!farmProducts.length) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");
    grid.innerHTML = farmProducts.map(createCardHTML).join("");
  }
  navigate("farm");
}

function revealFarmContact(farmId) {
  requireAuth(() => {
    const f = getFarmInfo(farmId);
    renderFarmHeader(f, true);
    if (!f.phone) showToast("لم يضف المزارع رقم تواصل بعد");
  });
}

function openMyFarmPage() {
  if (!currentUser || currentUser.role !== "farmer") return;
  openFarm(currentUser.uid, true);
}

function requireAuth(fn) {
  if (!currentUser) {
    pendingAction = fn;
    navigate("auth");
    return;
  }
  fn();
}

function addToCart(id) {
  requireAuth(() => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const existing = cart.find((x) => x.id === id);
    if (existing) {
      if (existing.count < Number(p.qtyAvailable || 0)) {
        existing.count += 1;
        showToast(`تمت زيادة كمية ${p.title}`);
      } else {
        showToast("وصلت للكمية المتوفرة القصوى");
      }
    } else {
      cart.push({ ...p, count: 1 });
      showToast(`تمت إضافة ${p.title} إلى السلة`);
    }
    updateCartBadge();
    renderCart();
  });
}

function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  const total = cart.reduce((s, x) => s + x.count, 0);
  if (total > 0) {
    badge.textContent = total;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}

function handleCartOpen() {
  requireAuth(() => {
    renderCart();
    document.getElementById("cartModal").classList.remove("hidden");
  });
}

function closeCart() {
  document.getElementById("cartModal").classList.add("hidden");
}

function renderCart() {
  const box = document.getElementById("cartItems");
  if (!cart.length) {
    box.innerHTML = `<p class="text-center text-xs text-stone-400 py-6">السلة فارغة حالياً</p>`;
    document.getElementById("cartTotal").textContent = "0.00 د.أ";
    return;
  }
  let sum = 0;
  box.innerHTML = cart
    .map((item) => {
      const unitPrice = Number(item.price || 0);
      sum += unitPrice * item.count;
      const safeId = escapeHtml(item.id);
      return `
        <div class="flex items-center justify-between bg-stone-50 rounded-2xl p-2.5 border border-stone-100">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${safeUrl(item.imageUrl, window.CROPFLOW_DEMO.defaultProductImage)}" alt="${escapeHtml(item.title)}" class="w-12 h-12 rounded-xl object-cover shrink-0" />
            <div class="min-w-0">
              <p class="text-xs font-bold text-stone-800 truncate">${escapeHtml(item.title)}</p>
              <p class="text-[10px] text-stone-400">متوفر: ${escapeHtml(item.qtyAvailable)} ${escapeHtml(item.unit || "كغ")} · ${unitPrice.toFixed(2)} د.أ</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button onclick="changeQty('${safeId}', -1)" class="w-6 h-6 rounded-full bg-white border border-stone-200 text-xs font-bold">-</button>
            <span class="text-xs font-bold w-5 text-center">${item.count}</span>
            <button onclick="changeQty('${safeId}', 1)" class="w-6 h-6 rounded-full bg-white border border-stone-200 text-xs font-bold">+</button>
          </div>
        </div>
      `;
    })
    .join("");
  document.getElementById("cartTotal").textContent = `${sum.toFixed(2)} د.أ`;
}

function changeQty(id, delta) {
  const item = cart.find((x) => x.id === id);
  if (!item) return;
  const next = item.count + delta;
  if (next <= 0) {
    cart = cart.filter((x) => x.id !== id);
  } else if (next <= Number(item.qtyAvailable || 0)) {
    item.count = next;
  } else {
    showToast("هذه أقصى كمية متوفرة");
  }
  updateCartBadge();
  renderCart();
}

async function submitOrder() {
  if (!cart.length) return;
  if (!currentUser) {
    closeCart();
    requireAuth(() => handleCartOpen());
    return;
  }

  const btn = document.getElementById("submitOrderBtn");
  btn.disabled = true;
  btn.textContent = "جارٍ حفظ الطلب...";

  try {
    // Group cart items by farmerId to match orders schema
    const groups = {};
    cart.forEach((item) => {
      const fid = item.farmId;
      if (!groups[fid]) {
        groups[fid] = {
          buyerId: currentUser.uid,
          buyerName: currentUser.name || currentUser.farmName || currentUser.email,
          buyerPhone: currentUser.phone || "",
          farmerId: fid,
          items: [],
          total: 0
        };
      }
      groups[fid].items.push({
        productId: item.id,
        title: item.title,
        qty: item.count,
        price: Number(item.price)
      });
      groups[fid].total += Number(item.price) * item.count;
    });

    const payloads = Object.values(groups);
    await window.CropFlowStore.createOrders(payloads);

    const farmerCardsHtml = payloads
      .map((g) => {
        const f = getFarmInfo(g.farmerId);
        const safeFarmId = escapeHtml(g.farmerId);
        const totalStr = g.total.toFixed(2);
        return `
          <div class="bg-stone-50 rounded-2xl p-3 border border-stone-100 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-xs font-bold text-stone-800 truncate">${escapeHtml(f.name)}</p>
              <p class="text-[11px] text-stone-500">الإجمالي: ${totalStr} د.أ</p>
            </div>
            <div class="flex gap-1.5 shrink-0">
              <button onclick="openDialer(getFarmInfo('${safeFarmId}').phone)" class="px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-[11px] font-bold text-stone-700">📞 اتصال</button>
              <button onclick="contactFarmWa('${safeFarmId}', 'مرحباً، أرسلت للتو طلباً جديداً بقيمة ${totalStr} د.أ عبر CropFlow.')" class="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] font-bold text-emerald-700">💬 واتساب</button>
            </div>
          </div>
        `;
      })
      .join("");

    document.getElementById("orderSuccessFarmers").innerHTML = farmerCardsHtml;
    cart = [];
    updateCartBadge();
    closeCart();
    document.getElementById("orderSuccessModal").classList.remove("hidden");
  } catch (err) {
    console.error(err);
    showToast("حدث خطأ أثناء إرسال الطلب، حاول مجدداً");
  } finally {
    btn.disabled = false;
    btn.textContent = "إرسال الطلب للمزارعين";
  }
}

function closeOrderSuccess() {
  document.getElementById("orderSuccessModal").classList.add("hidden");
}

function syncUserUI() {
  const userBtn = document.getElementById("userBtn");
  const farmerDashBtn = document.getElementById("farmerDashBtn");

  if (!currentUser) {
    userBtn.textContent = "👤";
    farmerDashBtn.classList.add("hidden");
  } else if (currentUser.role === "farmer") {
    userBtn.textContent = "🌾";
    farmerDashBtn.classList.remove("hidden");
    const sub = document.getElementById("farmerDashSubtitle");
    if (sub) {
      sub.textContent = currentUser.farmName
        ? `${currentUser.farmName} • ${currentUser.location || ""}`
        : "إدارة المحاصيل والكميات";
    }
  } else {
    userBtn.textContent = "✓";
    farmerDashBtn.classList.add("hidden");
  }
}

function handleUserBtn() {
  if (!currentUser) navigate("auth");
  else if (currentUser.role === "farmer") navigate("farmer");
  else {
    if (confirm(`مسجل دخول باسم: ${currentUser.name || currentUser.email}\nهل تريد تسجيل الخروج؟`)) {
      logout();
    }
  }
}

async function logout() {
  await window.CropFlowStore.signOut();
  currentUser = null;
  pendingAction = null;
  cart = [];
  updateCartBadge();
  syncUserUI();
  navigate("home");
  showToast("تم تسجيل الخروج");
}

function showAuthError(msg) {
  const el = document.getElementById("authError");
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  el.textContent = msg;
  el.classList.remove("hidden");
}

function setAuthTab(mode) {
  authMode = mode;
  const isSignup = mode === "signup";
  showAuthError("");

  document.getElementById("tabLogin").className = `py-2 rounded-xl text-xs ${
    !isSignup ? "font-bold bg-white text-stone-800 shadow-sm" : "font-semibold text-stone-500"
  }`;
  document.getElementById("tabSignup").className = `py-2 rounded-xl text-xs ${
    isSignup ? "font-bold bg-white text-stone-800 shadow-sm" : "font-semibold text-stone-500"
  }`;
  document.getElementById("nameField").classList.toggle("hidden", !isSignup);
  document.getElementById("farmerToggleWrap").classList.toggle("hidden", !isSignup);
  toggleFarmerFields();
  document.getElementById("authSubmitBtn").textContent = isSignup
    ? "إنشاء حساب ومتابعة"
    : "متابعة وتسجيل الدخول";
}

function toggleFarmerFields() {
  const isSignup = authMode === "signup";
  const isFarmer = isSignup && document.getElementById("isFarmerCheck").checked;
  document.getElementById("farmerFields").classList.toggle("hidden", !isFarmer);
  document.getElementById("buyerPhoneField").classList.toggle("hidden", !isSignup || isFarmer);
}

async function submitAuth(e) {
  e.preventDefault();
  showAuthError("");

  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const btn = document.getElementById("authSubmitBtn");

  btn.disabled = true;
  const prevLabel = btn.textContent;
  btn.textContent = "جارٍ المتابعة...";

  try {
    let profile;
    if (authMode === "login") {
      profile = await window.CropFlowStore.signIn(email, password);
    } else {
      const isFarmer = document.getElementById("isFarmerCheck").checked;
      const name = document.getElementById("signupName").value.trim();

      if (isFarmer) {
        const farmName = document.getElementById("signupFarmName").value.trim();
        const location = document.getElementById("signupFarmLoc").value.trim();
        const phone = document.getElementById("signupFarmPhone").value.trim();
        if (!farmName || !location || !phone) {
          throw new Error("يرجى تعبئة اسم المزرعة والمنطقة ورقم الهاتف.");
        }
        profile = await window.CropFlowStore.signUp({
          email,
          password,
          name: name || farmName,
          role: "farmer",
          farmName,
          location,
          phone
        });
      } else {
        const phone = document.getElementById("signupBuyerPhone").value.trim();
        if (!name) throw new Error("يرجى إدخال الاسم الكامل.");
        if (!phone) throw new Error("يرجى إدخال رقم الهاتف للتواصل مع المزارعين.");
        profile = await window.CropFlowStore.signUp({
          email,
          password,
          name,
          role: "buyer",
          phone
        });
      }
    }

    currentUser = profile;
    if (profile.role === "farmer") {
      farmsMap[profile.uid] = profile;
    }
    syncUserUI();

    document.getElementById("authPassword").value = "";

    // If there was a pending action from guest browsing, return and execute it automatically!
    if (pendingAction) {
      const fn = pendingAction;
      pendingAction = null;
      navigate(lastView || "home");
      fn();
      return;
    }

    navigate(profile.role === "farmer" ? "farmer" : lastView || "home");
    showToast(authMode === "signup" ? "تم إنشاء الحساب بنجاح" : `أهلاً بك، ${profile.farmName || profile.name}`);
  } catch (err) {
    showAuthError(err && err.message ? err.message : "تعذر إتمام العملية.");
  } finally {
    btn.disabled = false;
    btn.textContent = prevLabel;
  }
}

function setFarmerTab(tab) {
  farmerTab = tab;
  document.getElementById("farmerAddBox").classList.toggle("hidden", tab !== "add");
  document.getElementById("farmerCsvBox").classList.toggle("hidden", tab !== "csv");
  document.getElementById("farmerOrdersBox").classList.toggle("hidden", tab !== "orders");

  ["add", "csv", "orders"].forEach((t) => {
    const btn = document.getElementById("fTab" + t.charAt(0).toUpperCase() + t.slice(1));
    if (btn) {
      btn.className = `py-2 rounded-xl text-xs ${
        t === tab ? "font-bold bg-white text-stone-800 shadow-sm" : "font-semibold text-stone-500"
      }`;
    }
  });

  if (tab === "add") renderFarmerMyProducts();
  if (tab === "orders") loadFarmerOrders();
}

function renderFarmerMyProducts() {
  const box = document.getElementById("farmerMyProducts");
  if (!currentUser || currentUser.role !== "farmer") return;
  const mine = products.filter((p) => p.farmId === currentUser.uid);
  if (!mine.length) {
    box.innerHTML = `<p class="text-center text-xs text-stone-400 bg-white rounded-3xl p-5 border border-stone-200/70">لم تضف أي محاصيل بعد</p>`;
    return;
  }
  box.innerHTML = mine
    .map((p) => {
      const safeId = escapeHtml(p.id);
      return `
        <div class="bg-white rounded-2xl p-2.5 border border-stone-200/70 flex items-center justify-between gap-2.5">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${safeUrl(p.imageUrl, window.CROPFLOW_DEMO.defaultProductImage)}" alt="${escapeHtml(p.title)}" class="w-11 h-11 rounded-xl object-cover shrink-0" />
            <div class="min-w-0">
              <p class="text-xs font-bold text-stone-800 truncate">${escapeHtml(p.title)}</p>
              <p class="text-[10px] text-stone-400">${Number(p.price).toFixed(2)} د.أ / ${escapeHtml(p.unit)} • متوفر ${escapeHtml(p.qtyAvailable)}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button onclick="openEditProduct('${safeId}')" class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold">تعديل</button>
            <button onclick="removeFarmerProduct('${safeId}')" class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold">حذف</button>
          </div>
        </div>
      `;
    })
    .join("");
}

let editingProductId = null;
let editingProductImageUrl = "";

function openEditProduct(id) {
  if (!currentUser || currentUser.role !== "farmer") return;
  const p = products.find((x) => x.id === id && x.farmId === currentUser.uid);
  if (!p) return showToast("تعذر العثور على المحصول");

  editingProductId = p.id;
  editingProductImageUrl = p.imageUrl || window.CROPFLOW_DEMO.defaultProductImage;

  document.getElementById("editTitle").value = p.title || "";
  document.getElementById("editCategory").value = categories.includes(p.category) && p.category !== "الكل" ? p.category : "خضار";
  document.getElementById("editUnit").value = p.unit || "كغ";
  document.getElementById("editPrice").value = Number(p.price || 0);
  document.getElementById("editQty").value = Number(p.qtyAvailable || 1);
  document.getElementById("editFrom").value = p.availableFrom || "";
  document.getElementById("editUntil").value = p.availableUntil || "";
  document.getElementById("editImgFile").value = "";
  document.getElementById("editImgPreviewWrap").innerHTML = `<img src="${safeUrl(editingProductImageUrl, window.CROPFLOW_DEMO.defaultProductImage)}" alt="${escapeHtml(p.title)}" class="w-full h-full object-cover" />`;
  document.getElementById("editImgLabel").textContent = "استبدال الصورة (اختياري)";
  document.getElementById("editImgHint").textContent = "JPG, PNG, WEBP — عبر Cloudinary";

  document.getElementById("editProductModal").classList.remove("hidden");
}

function closeEditProductModal() {
  editingProductId = null;
  editingProductImageUrl = "";
  document.getElementById("editProductModal").classList.add("hidden");
}

async function handleEditProductImageSelect(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const label = document.getElementById("editImgLabel");
  const hint = document.getElementById("editImgHint");
  const previewWrap = document.getElementById("editImgPreviewWrap");
  const saveBtn = document.getElementById("saveEditProductBtn");

  label.textContent = "جارٍ رفع الصورة...";
  hint.textContent = window.isCloudinaryConfigured() ? "يتم الرفع إلى Cloudinary..." : "وضع التجربة المحلي";
  saveBtn.disabled = true;

  try {
    const url = await window.CropFlowStore.uploadImageToCloudinary(file);
    editingProductImageUrl = url;
    previewWrap.innerHTML = `<img src="${url}" alt="preview" class="w-full h-full object-cover" />`;
    label.textContent = "تم تجهيز الصورة الجديدة ✓";
    hint.textContent = file.name;
  } catch (err) {
    label.textContent = "استبدال الصورة (اختياري)";
    hint.textContent = err.message || "فشل رفع الصورة";
    showToast(err.message || "فشل رفع الصورة");
  } finally {
    saveBtn.disabled = false;
  }
}

async function saveEditedProduct() {
  if (!currentUser || currentUser.role !== "farmer" || !editingProductId) return;

  const title = document.getElementById("editTitle").value.trim();
  const category = document.getElementById("editCategory").value;
  const unit = document.getElementById("editUnit").value;
  const price = parseFloat(document.getElementById("editPrice").value);
  const qtyAvailable = parseInt(document.getElementById("editQty").value, 10);
  const availableFrom = document.getElementById("editFrom").value;
  const availableUntil = document.getElementById("editUntil").value;

  if (!title) return showToast("أدخل اسم المحصول");
  if (!Number.isFinite(price) || price <= 0) return showToast("السعر يجب أن يكون رقماً موجباً");
  if (!Number.isFinite(qtyAvailable) || qtyAvailable <= 0) return showToast("الكمية يجب أن تكون رقماً موجباً");
  if (availableFrom && availableUntil && availableUntil < availableFrom) {
    return showToast("تاريخ النهاية لا يمكن أن يسبق تاريخ البداية");
  }

  const btn = document.getElementById("saveEditProductBtn");
  btn.disabled = true;
  btn.textContent = "جارٍ الحفظ...";

  try {
    const targetId = editingProductId;
    const updates = {
      title,
      category,
      unit,
      price,
      qtyAvailable,
      availableFrom,
      availableUntil,
      imageUrl: editingProductImageUrl || window.CROPFLOW_DEMO.defaultProductImage
    };

    await window.CropFlowStore.updateProduct(targetId, updates);

    const idx = products.findIndex((p) => p.id === targetId);
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...updates };
    }

    renderProducts();
    renderFarmerMyProducts();
    if (currentFarmId) {
      const farmProducts = products.filter((p) => p.farmId === currentFarmId);
      const farmGrid = document.getElementById("farmProductGrid");
      const farmEmpty = document.getElementById("farmEmptyState");
      if (farmGrid && farmEmpty) {
        if (!farmProducts.length) {
          farmGrid.innerHTML = "";
          farmEmpty.classList.remove("hidden");
        } else {
          farmEmpty.classList.add("hidden");
          farmGrid.innerHTML = farmProducts.map(createCardHTML).join("");
        }
      }
    }

    closeEditProductModal();
    showToast("تم حفظ تعديلات المحصول بنجاح");
  } catch (err) {
    console.error(err);
    showToast(err && err.message ? err.message : "تعذر حفظ التعديلات");
  } finally {
    btn.disabled = false;
    btn.textContent = "حفظ التعديلات";
  }
}

async function removeFarmerProduct(id) {
  if (!confirm("هل تريد حذف هذا المحصول؟")) return;
  try {
    await window.CropFlowStore.deleteProduct(id);
    products = products.filter((p) => p.id !== id);
    renderProducts();
    renderFarmerMyProducts();
    showToast("تم حذف المحصول");
  } catch (err) {
    console.error(err);
    showToast("تعذر حذف المحصول");
  }
}

async function handleProductImageSelect(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const label = document.getElementById("newImgLabel");
  const hint = document.getElementById("newImgHint");
  const previewWrap = document.getElementById("newImgPreviewWrap");
  const publishBtn = document.getElementById("publishProductBtn");

  label.textContent = "جارٍ رفع الصورة...";
  hint.textContent = window.isCloudinaryConfigured() ? "يتم الرفع إلى Cloudinary..." : "وضع التجربة المحلي";
  publishBtn.disabled = true;

  try {
    const url = await window.CropFlowStore.uploadImageToCloudinary(file);
    selectedProductImageUrl = url;
    previewWrap.innerHTML = `<img src="${url}" alt="preview" class="w-full h-full object-cover" />`;
    label.textContent = "تم تجهيز الصورة ✓";
    hint.textContent = file.name;
  } catch (err) {
    selectedProductImageUrl = "";
    label.textContent = "اضغط لرفع صورة المحصول";
    hint.textContent = err.message || "فشل رفع الصورة";
    showToast(err.message || "فشل رفع الصورة");
  } finally {
    publishBtn.disabled = false;
  }
}

async function addProductFromFarmer() {
  if (!currentUser || currentUser.role !== "farmer") return;

  const title = document.getElementById("newTitle").value.trim();
  const category = document.getElementById("newCategory").value;
  const unit = document.getElementById("newUnit").value;
  const price = parseFloat(document.getElementById("newPrice").value);
  const qtyAvailable = parseInt(document.getElementById("newQty").value, 10);
  const today = new Date().toISOString().slice(0, 10);
  const availableFrom = document.getElementById("newFrom").value || today;
  const availableUntil = document.getElementById("newUntil").value || "2027-01-15";

  if (!title) return showToast("أدخل اسم المحصول");
  if (!price || price <= 0) return showToast("أدخل سعراً صحيحاً");
  if (!qtyAvailable || qtyAvailable <= 0) return showToast("أدخل الكمية المتوفرة");

  const btn = document.getElementById("publishProductBtn");
  btn.disabled = true;
  btn.textContent = "جارٍ النشر...";

  try {
    const created = await window.CropFlowStore.addProduct({
      title,
      category,
      unit,
      price,
      qtyAvailable,
      availableFrom,
      availableUntil,
      imageUrl: selectedProductImageUrl || window.CROPFLOW_DEMO.defaultProductImage,
      farmId: currentUser.uid,
      farmName: currentUser.farmName || currentUser.name
    });

    products.unshift(created);
    renderProducts();
    renderFarmerMyProducts();

    // Reset form
    document.getElementById("newTitle").value = "";
    document.getElementById("newPrice").value = "";
    document.getElementById("newQty").value = "";
    document.getElementById("newImgFile").value = "";
    selectedProductImageUrl = "";
    document.getElementById("newImgPreviewWrap").innerHTML = "📷";
    document.getElementById("newImgLabel").textContent = "اضغط لرفع صورة المحصول";
    document.getElementById("newImgHint").textContent = "JPG, PNG, WEBP — عبر Cloudinary";

    showToast("تم نشر المحصول بنجاح");
  } catch (err) {
    console.error(err);
    showToast("تعذر نشر المحصول");
  } finally {
    btn.disabled = false;
    btn.textContent = "نشر المحصول";
  }
}

function downloadCsvTemplate() {
  const csv = [
    "اسم المحصول,التصنيف,الكمية,الوحدة,السعر,متوفر من,متوفر حتى",
    "بندورة بلدية,خضار,500,كغ,0.45,2026-12-24,2027-01-20",
    "خيار بيتي,خضار,300,كغ,0.50,2026-12-24,2027-01-25",
    "نعنع أخضر,ورقيات,250,ضمة,0.25,2026-12-24,2027-01-10"
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "cropflow_template.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

function parseCsvLine(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function handleCsvFile(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const raw = String(reader.result || "").replace(/^\uFEFF/, "");
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      showToast("ملف CSV فارغ أو لا يحتوي على صفوف بيانات");
      return;
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
    const findCol = (names) => headers.findIndex((h) => names.some((n) => h.includes(n)));

    const idxTitle = findCol(["اسم", "title", "name", "المحصول"]);
    const idxCat = findCol(["تصنيف", "category", "cat"]);
    const idxQty = findCol(["كمية", "qty", "quantity"]);
    const idxUnit = findCol(["وحدة", "unit"]);
    const idxPrice = findCol(["سعر", "price"]);
    const idxFrom = findCol(["من", "from"]);
    const idxUntil = findCol(["حتى", "إلى", "until", "to"]);

    const today = new Date().toISOString().slice(0, 10);
    const defaultUntil = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);

    parsedCsvRows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const title = cols[idxTitle >= 0 ? idxTitle : 0] || "";
      if (!title) continue;

      // Support both 7-column template and 4-column prototype CSV
      const isSimple4 = headers.length === 4 && idxCat === -1;
      const category = idxCat >= 0 && cols[idxCat] ? cols[idxCat] : "خضار";
      const qtyRaw = cols[idxQty >= 0 ? idxQty : 1];
      const unit = (cols[idxUnit >= 0 ? idxUnit : 2] || "كغ").trim();
      const priceRaw = cols[idxPrice >= 0 ? idxPrice : isSimple4 ? 3 : 4];
      const availableFrom = idxFrom >= 0 && cols[idxFrom] ? cols[idxFrom] : today;
      const availableUntil = idxUntil >= 0 && cols[idxUntil] ? cols[idxUntil] : defaultUntil;

      parsedCsvRows.push({
        title,
        category: categories.includes(category) && category !== "الكل" ? category : "خضار",
        qtyAvailable: Math.max(1, parseInt(qtyRaw, 10) || 100),
        unit: unit || "كغ",
        price: Math.max(0.05, parseFloat(priceRaw) || 0.5),
        availableFrom,
        availableUntil
      });
    }

    if (!parsedCsvRows.length) {
      showToast("لم يتم العثور على محاصيل صالحة داخل الملف");
      return;
    }

    renderCsvPreview();
  };
  reader.onerror = () => showToast("تعذر قراءة ملف CSV");
  reader.readAsText(file, "UTF-8");
}

function renderCsvPreview() {
  const card = document.getElementById("csvPreviewCard");
  const body = document.getElementById("csvPreviewBody");
  const badge = document.getElementById("csvCountBadge");

  badge.textContent = `${parsedCsvRows.length} محصول`;
  body.innerHTML = parsedCsvRows
    .map(
      (r) => `
      <tr>
        <td class="px-2.5 py-2 font-bold text-stone-800">${escapeHtml(r.title)}</td>
        <td class="px-2 py-2 text-emerald-700 font-semibold">${r.price.toFixed(2)} د.أ</td>
        <td class="px-2 py-2 text-stone-600">${r.qtyAvailable} ${escapeHtml(r.unit)}</td>
        <td class="px-2 py-2 text-stone-500">${escapeHtml(formatShortDate(r.availableUntil))}</td>
      </tr>
    `
    )
    .join("");
  card.classList.remove("hidden");
}

function clearCsvPreview() {
  parsedCsvRows = [];
  document.getElementById("csvFileInput").value = "";
  document.getElementById("csvPreviewCard").classList.add("hidden");
}

async function saveCsvProducts() {
  if (!currentUser || currentUser.role !== "farmer" || !parsedCsvRows.length) return;
  const btn = document.getElementById("saveCsvBtn");
  btn.disabled = true;
  btn.textContent = "جارٍ الحفظ...";

  try {
    const payload = parsedCsvRows.map((r) => ({
      ...r,
      imageUrl: window.CROPFLOW_DEMO.defaultProductImage,
      farmId: currentUser.uid,
      farmName: currentUser.farmName || currentUser.name
    }));
    const created = await window.CropFlowStore.addProductsBatch(payload);
    products = [...created, ...products];
    clearCsvPreview();
    renderProducts();
    renderFarmerMyProducts();
    showToast(`تم حفظ ${created.length} محاصيل بنجاح`);
    setFarmerTab("add");
  } catch (err) {
    console.error(err);
    showToast("فشل حفظ ملف CSV في قاعدة البيانات");
  } finally {
    btn.disabled = false;
    btn.textContent = "حفظ في قاعدة البيانات";
  }
}

async function loadFarmerOrders() {
  const listEl = document.getElementById("farmerOrdersList");
  if (!currentUser || currentUser.role !== "farmer") return;
  listEl.innerHTML = `<p class="text-center text-xs text-stone-400 py-8">جارٍ تحميل الطلبات...</p>`;

  try {
    const orders = await window.CropFlowStore.fetchFarmerOrders(currentUser.uid);
    farmerOrdersCache = orders;
    if (!orders.length) {
      listEl.innerHTML = `
        <div class="bg-white rounded-3xl p-8 border border-stone-200/70 text-center text-xs text-stone-400">
          لا توجد طلبات واردة حالياً
        </div>`;
      return;
    }

    listEl.innerHTML = orders
      .map((o) => {
        const itemsText = (o.items || [])
          .map((it) => `${escapeHtml(it.title)} × ${escapeHtml(it.qty)}`)
          .join("، ");
        const statusLabel =
          o.status === "completed" ? "مكتمل" : o.status === "contacted" ? "تم التواصل" : "قيد الانتظار";
        const statusClass =
          o.status === "completed"
            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
            : o.status === "contacted"
            ? "bg-sky-50 text-sky-700 border-sky-100"
            : "bg-amber-50 text-amber-700 border-amber-100";
        const nextStatusBtn =
          o.status === "pending"
            ? `<button onclick="changeOrderStatus('${escapeHtml(o.id)}', 'contacted')" class="text-[10px] font-bold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">تحديد كـ تم التواصل</button>`
            : o.status === "contacted"
            ? `<button onclick="changeOrderStatus('${escapeHtml(o.id)}', 'completed')" class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">إتمام الطلب</button>`
            : "";

        return `
          <div class="bg-white rounded-3xl p-4 border border-stone-200/80 shadow-sm space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h4 class="text-xs font-extrabold text-stone-800">${escapeHtml(o.buyerName || "مشتري")}</h4>
                <p class="text-[10px] text-stone-400 mt-0.5">${escapeHtml(formatShortDate(o.createdAt))}</p>
              </div>
              <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusClass}">${statusLabel}</span>
            </div>
            <p class="text-xs text-stone-600 leading-relaxed">${itemsText}</p>
            <div class="flex items-center justify-between pt-1 border-t border-stone-100">
              <span class="text-xs font-extrabold text-emerald-700">${Number(o.total || 0).toFixed(2)} د.أ</span>
              <div class="flex items-center gap-1.5">
                <button onclick="contactOrderBuyer('${escapeHtml(o.id)}', 'tel')" class="text-[10px] font-bold bg-stone-100 text-stone-700 px-2.5 py-1 rounded-full">📞 ${escapeHtml(o.buyerPhone || "اتصال")}</button>
                <button onclick="contactOrderBuyer('${escapeHtml(o.id)}', 'wa')" class="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">💬 واتساب</button>
              </div>
            </div>
            ${nextStatusBtn ? `<div class="pt-1 flex justify-end">${nextStatusBtn}</div>` : ""}
          </div>
        `;
      })
      .join("");
  } catch (err) {
    console.error(err);
    listEl.innerHTML = `<p class="text-center text-xs text-rose-500 py-6">تعذر تحميل الطلبات</p>`;
  }
}

async function changeOrderStatus(orderId, status) {
  try {
    await window.CropFlowStore.updateOrderStatus(orderId, status);
    loadFarmerOrders();
  } catch (err) {
    console.error(err);
    showToast("تعذر تحديث حالة الطلب");
  }
}

function navigate(view) {
  if (view !== "auth") lastView = view;
  ["home", "farm", "auth", "farmer"].forEach((v) => {
    document.getElementById(`view-${v}`).classList.toggle("hidden", v !== view);
  });
  document.getElementById("mainHeader").classList.toggle("hidden", view === "auth");

  if (view === "farmer") {
    renderFarmerMyProducts();
    if (farmerTab === "orders") loadFarmerOrders();
  }
  if (view === "home") {
    renderProducts();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goBackFromAuth() {
  pendingAction = null;
  navigate(lastView || "home");
}

async function loadMarketplaceData() {
  try {
    const [farmers, list] = await Promise.all([
      window.CropFlowStore.fetchFarmersMap(),
      window.CropFlowStore.fetchProducts()
    ]);
    farmsMap = farmers;
    products = list;
    renderProducts();
    if (currentUser && currentUser.role === "farmer") {
      renderFarmerMyProducts();
    }
  } catch (err) {
    console.error("Failed loading marketplace:", err);
    showToast("تعذر تحميل البيانات من قاعدة البيانات");
  }
}

// Bootstrap
(function bootstrap() {
  window.CropFlowStore.init();

  const today = new Date().toISOString().slice(0, 10);
  const fromInput = document.getElementById("newFrom");
  if (fromInput && !fromInput.value) fromInput.value = today;

  renderCategories();
  loadMarketplaceData();

  window.CropFlowStore.onAuthChange((profile) => {
    currentUser = profile;
    if (profile && profile.role === "farmer") {
      farmsMap[profile.uid] = profile;
    }
    syncUserUI();
  });
})();
