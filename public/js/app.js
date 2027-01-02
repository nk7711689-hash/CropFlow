/**
 * CropFlow — Soft Modern RTL App Controller
 */
const categories = ["الكل", "خضار", "فواكه", "ورقيات", "أعشاب"];
let activeCat = "الكل";
let activeMarketCat = "الكل";
let marketWindowHours = 72;
let currentUser = null;
let pendingAction = null;
let lastView = "home";
let currentFarmId = null;
let authMode = "login";
let farmerTab = "listings";
let farmerSection = "";

let farmsMap = {};
let products = [];
let cart = [];
let selectedProductImageUrl = "";
let parsedCsvRows = [];
let toastTimer = null;

// Variety dropdown state for 'new' and 'edit' forms
const varietyState = {
  new: { key: "", label: "", categoryLabel: "خضار", isOther: false },
  edit: { key: "", label: "", categoryLabel: "خضار", isOther: false }
};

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

function productImageUrl(product) {
  const image = safeUrl(product && product.imageUrl, "");
  if (image) return image;

  const varietyKey = product && product.varietyKey;
  const mappedImage = window.CROPFLOW_DEMO.cropImageMap.get(varietyKey);
  if (mappedImage) return mappedImage;

  const variety = window.CROPFLOW_VARIETIES &&
    window.CROPFLOW_VARIETIES.findVarietyByKey(varietyKey);
  return variety && variety.key !== "other" ? safeUrl(variety.defaultImage, "") : "";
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

let selectedHomeVarietyKey = "";
let currentDetailVarietyKey = "";
let pendingAvatarUrl = "";

function getUserAvatarUrl(u) {
  if (!u) return "";
  return safeUrl(u.avatarUrl || u.farmImage, "");
}

function getFarmInfo(farmId, fallbackName) {
  const f = farmsMap[farmId];
  if (f) {
    return {
      id: farmId,
      name: f.farmName || f.name || fallbackName || "مزرعة",
      location: f.location || "الأردن",
      phone: f.phone || "",
      img: safeUrl(f.avatarUrl || f.farmImage, window.CROPFLOW_DEMO.defaultFarmImage)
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

function onHomeSearchInput() {
  selectedHomeVarietyKey = "";
  renderProducts();
}

function clearHomeVarietyFilter() {
  selectedHomeVarietyKey = "";
  document.getElementById("searchInput").value = "";
  renderProducts();
}

function createCardHTML(p) {
  const farm = getFarmInfo(p.farmId, p.farmName);
  const img = productImageUrl(p);
  const price = Number(p.price || 0).toFixed(2);
  const untilLabel = formatShortDate(p.availableUntil);
  const safeId = escapeHtml(p.id);
  const isEn = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en";
  const cur = isEn ? "JOD" : "د.أ";
  const untilPrefix = isEn ? "Until" : "حتى";

  return `
    <div onclick="openProduct('${safeId}')" class="bg-white rounded-3xl overflow-hidden border border-stone-200/70 shadow-sm cursor-pointer hover:shadow-md transition">
      <div class="relative aspect-square bg-stone-100">
        ${img ? `<img src="${img}" alt="${escapeHtml(p.title)}" loading="lazy" class="w-full h-full object-cover" />` : ""}
        <span class="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-stone-700 px-2 py-0.5 rounded-full">
          ${untilPrefix} ${escapeHtml(untilLabel)}
        </span>
      </div>
      <div class="p-2.5">
        <h4 class="text-xs font-bold text-stone-800 truncate">${escapeHtml(p.title)}</h4>
        <div class="flex items-center gap-1.5 mt-0.5 min-w-0">
          <img src="${safeUrl(farm.img, window.CROPFLOW_DEMO.defaultFarmImage)}" alt="" class="w-4 h-4 rounded-full object-cover border border-stone-100 shrink-0" />
          <p class="text-[10px] text-stone-400 truncate">${escapeHtml(farm.name)}</p>
        </div>
        <div class="flex items-center justify-between mt-2">
          <span class="text-xs font-extrabold text-emerald-700">${price} ${cur} <span class="text-[10px] font-normal text-stone-400">/ ${escapeHtml(p.unit || "كغ")}</span></span>
          <button onclick="event.stopPropagation(); addToCart('${safeId}')" class="w-7 h-7 rounded-full bg-emerald-50 text-emerald-700 font-bold text-sm flex items-center justify-center border border-emerald-100 hover:bg-emerald-100 transition" aria-label="إضافة للسلة">+</button>
        </div>
      </div>
    </div>
  `;
}

function renderProducts() {
  const q = (document.getElementById("searchInput").value || "").trim().toLowerCase();
  const normQ = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.normalizeArabic(q) : q;
  const filtered = products.filter((p) => {
    const farm = getFarmInfo(p.farmId, p.farmName);
    const catVal = p.categoryLabel || p.category || "";
    const matchCat = activeCat === "الكل" || catVal === activeCat;

    if (selectedHomeVarietyKey) {
      const pKey =
        p.varietyKey ||
        (window.CROPFLOW_VARIETIES && window.CROPFLOW_VARIETIES.guessVarietyFromTitle(p.title)?.key) ||
        "";
      return matchCat && pKey === selectedHomeVarietyKey;
    }

    const titleNorm = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.normalizeArabic(p.title) : String(p.title || "").toLowerCase();
    const varietyMeta = p.varietyKey && window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.findVarietyByKey(p.varietyKey) : null;
    const enMatch = varietyMeta ? String(varietyMeta.labelEn || "").toLowerCase().includes(q) : false;
    const farmMatch = window.CROPFLOW_VARIETIES
      ? window.CROPFLOW_VARIETIES.normalizeArabic(farm.name).includes(normQ) || window.CROPFLOW_VARIETIES.normalizeArabic(farm.location).includes(normQ)
      : String(farm.name || "").toLowerCase().includes(q);
    const matchQ =
      !q ||
      titleNorm.includes(normQ) ||
      String(p.varietyKey || "").toLowerCase().includes(q) ||
      enMatch ||
      farmMatch;
    return matchCat && matchQ;
  });

  const avgBanner = document.getElementById("avgBanner");
  const avgSub = document.getElementById("avgSubText");
  const clearBtn = document.getElementById("clearHomeVarietyBtn");
  const isEn = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en";
  const cur = isEn ? "JOD" : "د.أ";

  if (filtered.length > 0 && (activeCat !== "الكل" || q || selectedHomeVarietyKey)) {
    const avg = filtered.reduce((s, x) => s + Number(x.price || 0), 0) / filtered.length;
    const distinctFarms = new Set(filtered.map((x) => x.farmId).filter(Boolean)).size;
    const selMeta = selectedHomeVarietyKey && window.CROPFLOW_VARIETIES
      ? window.CROPFLOW_VARIETIES.findVarietyByKey(selectedHomeVarietyKey)
      : null;
    const label = selMeta
      ? (isEn ? selMeta.labelEn : selMeta.labelAr)
      : (activeCat !== "الكل" && !q ? activeCat : q);

    document.getElementById("avgText").textContent = isEn
      ? `Avg Price (${label}): ${avg.toFixed(2)} ${cur}`
      : `متوسط السعر (${label}): ${avg.toFixed(2)} ${cur}`;

    if (q || selectedHomeVarietyKey) {
      avgSub.textContent = isEn
        ? `${filtered.length} offers • ${distinctFarms} farms`
        : `${filtered.length} عرض • ${distinctFarms} مزارع`;
      avgSub.classList.remove("hidden");
    } else {
      avgSub.classList.add("hidden");
    }

    if (selectedHomeVarietyKey || q) clearBtn.classList.remove("hidden");
    else clearBtn.classList.add("hidden");

    avgBanner.classList.remove("hidden");
  } else {
    avgBanner.classList.add("hidden");
    clearBtn.classList.add("hidden");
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

  const productImg = document.getElementById("mImg");
  const imageUrl = productImageUrl(p);
  if (imageUrl) productImg.src = imageUrl;
  else productImg.removeAttribute("src");
  productImg.alt = p.title || "";
  productImg.classList.toggle("hidden", !imageUrl);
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
  const qtyInput = document.getElementById("mAddQty");
  const availableQty = Math.max(0, Number(p.qtyAvailable || 0) - (cart.find((item) => item.id === p.id)?.count || 0));
  qtyInput.max = String(availableQty);
  qtyInput.value = availableQty > 0 ? "1" : "0";
  qtyInput.disabled = availableQty <= 0;
  document.getElementById("mAddBtn").disabled = availableQty <= 0;

  document.getElementById("mCallBtn").onclick = () =>
    requireAuth(() => openDialer(farm.phone));

  document.getElementById("mWaBtn").onclick = () =>
    requireAuth(() =>
      openWhatsApp(farm.phone, `مرحباً ${farm.name}، أرغب بالاستفسار عن محصول ${p.title} على منصة CropFlow.`)
    );

  document.getElementById("mAddBtn").onclick = () => {
    const quantity = Number(qtyInput.value);
    closeProductModal();
    addToCart(p.id, quantity);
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
    <img src="${safeUrl(farm.img, window.CROPFLOW_DEMO.defaultFarmImage)}" alt="${escapeHtml(farm.name)}" class="w-16 h-16 rounded-full object-cover border-2 border-emerald-100 shrink-0" />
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

function addToCart(id, quantity = 1) {
  requireAuth(() => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const requestedCount = Number(quantity);
    if (!Number.isInteger(requestedCount) || requestedCount < 1) {
      showToast("أدخل كمية صحيحة");
      return;
    }
    const existing = cart.find((x) => x.id === id);
    const currentCount = existing ? existing.count : 0;
    if (requestedCount > Number(p.qtyAvailable || 0) - currentCount) {
      showToast("الكمية المطلوبة تتجاوز المتوفر");
      return;
    }
    if (existing) {
      existing.count += requestedCount;
      showToast(`تمت زيادة كمية ${p.title}`);
    } else {
      cart.push({ ...p, count: requestedCount });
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
      const img = productImageUrl(item);
      return `
        <div class="flex items-center justify-between bg-stone-50 rounded-2xl p-2.5 border border-stone-100">
          <div class="flex items-center gap-2.5 min-w-0">
            ${img ? `<img src="${img}" alt="${escapeHtml(item.title)}" class="w-12 h-12 rounded-xl object-cover shrink-0" />` : ""}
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
  const dashAvatar = document.getElementById("farmerDashAvatar");

  if (!currentUser) {
    userBtn.innerHTML = "👤";
    if (dashAvatar) dashAvatar.innerHTML = "🌾";
    return;
  }

  const avatar = getUserAvatarUrl(currentUser);
  if (avatar) {
    userBtn.innerHTML = `<img src="${avatar}" alt="" class="w-full h-full object-cover rounded-full" />`;
  } else {
    userBtn.textContent = currentUser.role === "farmer" ? "🌾" : "✓";
  }

  if (currentUser.role === "farmer") {
    if (dashAvatar) {
      dashAvatar.innerHTML = avatar
        ? `<img src="${avatar}" alt="" class="w-full h-full object-cover rounded-full" />`
        : "🌾";
    }
    const sub = document.getElementById("farmerDashSubtitle");
    if (sub) {
      sub.textContent = currentUser.farmName
        ? `${currentUser.farmName}${currentUser.location ? " • " + currentUser.location : ""}`
        : (window.CropFlowI18n ? window.CropFlowI18n.t("farmerDashSubDefault") : "إدارة المحاصيل والكميات");
    }
  }
}

function handleUserBtn() {
  if (!currentUser) navigate("auth");
  else if (currentUser.role === "farmer") navigate("farmer");
  else openSettingsModal();
}

function syncLangButtons() {
  const isEn = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en";
  const btnAr = document.getElementById("langBtnAr");
  const btnEn = document.getElementById("langBtnEn");
  if (btnAr) {
    btnAr.className = !isEn
      ? "px-3 py-1 rounded-lg text-xs font-bold bg-white text-stone-800 shadow-sm transition"
      : "px-3 py-1 rounded-lg text-xs font-semibold text-stone-500 transition";
  }
  if (btnEn) {
    btnEn.className = isEn
      ? "px-3 py-1 rounded-lg text-xs font-bold bg-white text-stone-800 shadow-sm transition"
      : "px-3 py-1 rounded-lg text-xs font-semibold text-stone-500 transition";
  }
}

function setAppLanguage(lang) {
  if (!window.CropFlowI18n) return;
  window.CropFlowI18n.setLang(lang);
  syncLangButtons();
  renderCategories();
  renderProducts();
  renderMarketCategories();
  renderMarketAverages();
  syncUserUI();
  if (currentDetailVarietyKey) renderVarietyDetail(currentDetailVarietyKey);
  if (currentUser && currentUser.role === "farmer") {
    renderFarmerMyProducts();
  }
}

function toggleAppLanguage() {
  const next = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en" ? "ar" : "en";
  setAppLanguage(next);
}

/* ---------- Settings Modal (Profile, Avatar, Password, Seed, Logout) ---------- */
function showInlineMsg(id, msg, isError) {
  const el = document.getElementById(id);
  if (!el) return;
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  el.textContent = msg;
  el.className = isError
    ? "px-3 py-2 rounded-xl text-xs font-medium bg-rose-50 text-rose-700 border border-rose-100"
    : "px-3 py-2 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100";
  el.classList.remove("hidden");
}

function setAvatarPreviewEl(url, fallbackEmoji) {
  const wrap = document.getElementById("setAvatarPreview");
  if (!wrap) return;
  const clean = safeUrl(url, "");
  wrap.innerHTML = clean
    ? `<img src="${clean}" alt="avatar" class="w-full h-full object-cover" />`
    : (fallbackEmoji || "👤");
}

function openSettingsModal(ev) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  syncLangButtons();

  const authOnly = document.getElementById("settingsAuthOnly");
  const guestPrompt = document.getElementById("settingsGuestPrompt");

  if (!currentUser) {
    if (authOnly) authOnly.classList.add("hidden");
    if (guestPrompt) guestPrompt.classList.remove("hidden");
    document.getElementById("settingsModal").classList.remove("hidden");
    return;
  }

  if (authOnly) authOnly.classList.remove("hidden");
  if (guestPrompt) guestPrompt.classList.add("hidden");

  const isFarmer = currentUser.role === "farmer";
  pendingAvatarUrl = currentUser.avatarUrl || (isFarmer ? currentUser.farmImage || "" : "");

  document.getElementById("setName").value = currentUser.name || "";
  document.getElementById("setFarmName").value = currentUser.farmName || "";
  document.getElementById("setLocation").value = currentUser.location || "";
  document.getElementById("setPhone").value = currentUser.phone || "";
  document.getElementById("setEmail").value = currentUser.email || "";
  document.getElementById("setAvatarUrl").value = pendingAvatarUrl && !pendingAvatarUrl.startsWith("data:") ? pendingAvatarUrl : "";
  document.getElementById("setAvatarFile").value = "";
  document.getElementById("setCurrentPass").value = "";
  document.getElementById("setNewPass").value = "";
  document.getElementById("setConfirmPass").value = "";

  setAvatarPreviewEl(pendingAvatarUrl, isFarmer ? "🌾" : "👤");
  document.getElementById("setFarmerExtra").classList.toggle("hidden", !isFarmer);
  document.getElementById("setFarmerQuickLinks").classList.toggle("hidden", !isFarmer);
  showInlineMsg("setProfileMsg", "");
  showInlineMsg("setPassMsg", "");

  document.getElementById("settingsModal").classList.remove("hidden");
}

function closeSettingsModal() {
  document.getElementById("settingsModal").classList.add("hidden");
}

function previewAvatarUrlInput() {
  const url = document.getElementById("setAvatarUrl").value.trim();
  pendingAvatarUrl = url;
  setAvatarPreviewEl(url, currentUser && currentUser.role === "farmer" ? "🌾" : "👤");
}

async function handleAvatarFileSelect(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const label = document.getElementById("setAvatarUploadText");
  const saveBtn = document.getElementById("saveProfileBtn");
  label.textContent = "جارٍ الرفع...";
  saveBtn.disabled = true;

  try {
    const url = await window.CropFlowStore.uploadImageToCloudinary(file);
    pendingAvatarUrl = url;
    if (!url.startsWith("data:")) {
      document.getElementById("setAvatarUrl").value = url;
    }
    setAvatarPreviewEl(url, currentUser && currentUser.role === "farmer" ? "🌾" : "👤");
    showInlineMsg("setProfileMsg", "تم تجهيز الصورة — اضغط «حفظ البيانات» لتثبيتها.", false);
  } catch (err) {
    showInlineMsg("setProfileMsg", err.message || "فشل رفع الصورة", true);
  } finally {
    label.textContent = window.CropFlowI18n ? window.CropFlowI18n.t("avatarUploadBtn") : "رفع صورة";
    saveBtn.disabled = false;
  }
}

async function saveAccountSettings() {
  if (!currentUser) return;
  showInlineMsg("setProfileMsg", "");

  const name = document.getElementById("setName").value.trim();
  const farmName = document.getElementById("setFarmName").value.trim();
  const location = document.getElementById("setLocation").value.trim();
  const phone = document.getElementById("setPhone").value.trim();
  const email = document.getElementById("setEmail").value.trim();
  const urlInput = document.getElementById("setAvatarUrl").value.trim();
  const finalAvatar = urlInput || pendingAvatarUrl || "";

  if (!name && !(currentUser.role === "farmer" && farmName)) {
    return showInlineMsg("setProfileMsg", "يرجى إدخال الاسم.", true);
  }

  const btn = document.getElementById("saveProfileBtn");
  btn.disabled = true;
  const prevText = btn.textContent;
  btn.textContent = "جارٍ الحفظ...";

  try {
    const updated = await window.CropFlowStore.updateUserProfile(currentUser.uid, {
      role: currentUser.role,
      name: name || farmName,
      farmName,
      location,
      phone,
      email,
      avatarUrl: finalAvatar
    });

    currentUser = { ...currentUser, ...updated };
    if (currentUser.role === "farmer") {
      farmsMap[currentUser.uid] = currentUser;
      // Reflect updated farmName on currently loaded product cards
      products = products.map((p) =>
        p.farmId === currentUser.uid ? { ...p, farmName: currentUser.farmName || currentUser.name } : p
      );
    }
    syncUserUI();
    renderProducts();
    renderMarketAverages();
    if (currentDetailVarietyKey) renderVarietyDetail(currentDetailVarietyKey);
    showInlineMsg("setProfileMsg", "تم حفظ بيانات الحساب بنجاح ✓", false);
    showToast("تم حفظ بيانات الحساب");
  } catch (err) {
    showInlineMsg("setProfileMsg", err && err.message ? err.message : "تعذر حفظ البيانات.", true);
  } finally {
    btn.disabled = false;
    btn.textContent = prevText;
  }
}

async function submitChangePassword() {
  if (!currentUser) return;
  showInlineMsg("setPassMsg", "");

  const currentPass = document.getElementById("setCurrentPass").value;
  const newPass = document.getElementById("setNewPass").value;
  const confirmPass = document.getElementById("setConfirmPass").value;

  if (!currentPass) return showInlineMsg("setPassMsg", "أدخل كلمة المرور الحالية.", true);
  if (!newPass || newPass.length < 6) return showInlineMsg("setPassMsg", "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.", true);
  if (newPass !== confirmPass) return showInlineMsg("setPassMsg", "كلمتا المرور غير متطابقتين.", true);

  const btn = document.getElementById("changePassBtn");
  btn.disabled = true;
  const prevText = btn.textContent;
  btn.textContent = "جارٍ التحديث...";

  try {
    await window.CropFlowStore.changePassword(currentPass, newPass);
    document.getElementById("setCurrentPass").value = "";
    document.getElementById("setNewPass").value = "";
    document.getElementById("setConfirmPass").value = "";
    showInlineMsg("setPassMsg", "تم تحديث كلمة المرور بنجاح ✓", false);
    showToast("تم تغيير كلمة المرور");
  } catch (err) {
    showInlineMsg("setPassMsg", err && err.message ? err.message : "تعذر تغيير كلمة المرور.", true);
  } finally {
    btn.disabled = false;
    btn.textContent = prevText;
  }
}

async function runSeedCurrentFarmFromSettings() {
  if (!currentUser || currentUser.role !== "farmer") return;
  if (!confirm(`هل تريد إضافة/تحديث 12 محصولاً تجريبياً ضمن «${currentUser.farmName || currentUser.name}» دون حذف أي حساب؟`)) {
    return;
  }
  const btn = document.getElementById("seedMyFarmSettingsBtn");
  btn.disabled = true;
  const prevText = btn.textContent;
  btn.textContent = "جارٍ تعبئة المحاصيل...";
  try {
    await window.CropFlowStore.seedCurrentFarmCrops(currentUser);
    await loadMarketplaceData();
    showToast("تمت تعبئة مزرعتك بـ 12 محصولاً متنوعاً ✓");
    closeSettingsModal();
    navigate("farmer");
  } catch (err) {
    showToast(err && err.message ? err.message : "تعذر تعبئة المحاصيل");
  } finally {
    btn.disabled = false;
    btn.textContent = prevText;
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
  document.getElementById("loginIdentifierField").classList.toggle("hidden", isSignup);
  document.getElementById("signupPhoneField").classList.toggle("hidden", !isSignup);
  document.getElementById("signupEmailField").classList.toggle("hidden", !isSignup);
  document.getElementById("farmerToggleWrap").classList.toggle("hidden", !isSignup);

  // Prevent hidden inputs from blocking browser form validation
  document.getElementById("authEmail").required = !isSignup;
  document.getElementById("signupPhone").required = isSignup;

  toggleFarmerFields();
  document.getElementById("authSubmitBtn").textContent = isSignup
    ? "إنشاء حساب ومتابعة"
    : "متابعة وتسجيل الدخول";
}

function toggleFarmerFields() {
  const isSignup = authMode === "signup";
  const isFarmer = isSignup && document.getElementById("isFarmerCheck").checked;
  document.getElementById("farmerFields").classList.toggle("hidden", !isFarmer);
  const phoneLabel = document.getElementById("signupPhoneLabel");
  if (phoneLabel) {
    phoneLabel.textContent = isFarmer ? "رقم الهاتف / واتساب المزرعة *" : "رقم الهاتف الأردني *";
  }
}

async function submitAuth(e) {
  e.preventDefault();
  showAuthError("");

  const password = document.getElementById("authPassword").value;
  const btn = document.getElementById("authSubmitBtn");

  btn.disabled = true;
  const prevLabel = btn.textContent;
  btn.textContent = "جارٍ المتابعة...";

  try {
    let profile;
    if (authMode === "login") {
      const identifier = document.getElementById("authEmail").value.trim();
      profile = await window.CropFlowStore.signIn(identifier, password);
    } else {
      const isFarmer = document.getElementById("isFarmerCheck").checked;
      const name = document.getElementById("signupName").value.trim();
      const phone = document.getElementById("signupPhone").value.trim();
      const email = document.getElementById("signupEmail").value.trim();

      if (!phone) throw new Error("يرجى إدخال رقم الهاتف الأردني.");

      if (isFarmer) {
        const farmName = document.getElementById("signupFarmName").value.trim();
        const location = document.getElementById("signupFarmLoc").value.trim();
        if (!farmName || !location) {
          throw new Error("يرجى تعبئة اسم المزرعة والمنطقة.");
        }
        profile = await window.CropFlowStore.signUp({
          phone,
          email,
          password,
          name: name || farmName,
          role: "farmer",
          farmName,
          location
        });
      } else {
        if (!name) throw new Error("يرجى إدخال الاسم الكامل.");
        profile = await window.CropFlowStore.signUp({
          phone,
          email,
          password,
          name,
          role: "buyer"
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
  document.getElementById("farmerListingsBox").classList.toggle("hidden", tab !== "listings");
  document.getElementById("farmerOrdersBox").classList.toggle("hidden", tab !== "orders");

  ["listings", "orders"].forEach((t) => {
    const btn = document.getElementById("fTab" + t.charAt(0).toUpperCase() + t.slice(1));
    if (btn) {
      btn.className = `py-2 rounded-xl text-xs ${
        t === tab ? "font-bold bg-white text-stone-800 shadow-sm" : "font-semibold text-stone-500"
      }`;
    }
  });

  if (tab === "listings") renderFarmerMyProducts();
  if (tab === "orders") loadFarmerOrders();
}

function toggleFarmerSection(section) {
  farmerSection = farmerSection === section ? "" : section;
  document.getElementById("farmerAddBox").classList.toggle("hidden", farmerSection !== "add");
  document.getElementById("farmerCsvBox").classList.toggle("hidden", farmerSection !== "csv");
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
      const img = productImageUrl(p);
      return `
        <div class="bg-white rounded-2xl p-2.5 border border-stone-200/70 flex items-center justify-between gap-2.5">
          <div class="flex items-center gap-2.5 min-w-0">
            ${img ? `<img src="${img}" alt="${escapeHtml(p.title)}" class="w-11 h-11 rounded-xl object-cover shrink-0" />` : ""}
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

/* ---------- Searchable Variety Dropdown (shared for 'new' and 'edit') ---------- */
function toggleVarietyDropdown(prefix) {
  const menu = document.getElementById(`${prefix}VarietyMenu`);
  const otherPrefix = prefix === "new" ? "edit" : "new";
  const otherMenu = document.getElementById(`${otherPrefix}VarietyMenu`);
  if (otherMenu) otherMenu.classList.add("hidden");

  const willOpen = menu.classList.contains("hidden");
  menu.classList.toggle("hidden", !willOpen);
  if (willOpen) {
    const search = document.getElementById(`${prefix}VarietySearch`);
    search.value = "";
    filterVarietyDropdown(prefix);
    setTimeout(() => search.focus(), 30);
  }
}

function filterVarietyDropdown(prefix) {
  const search = document.getElementById(`${prefix}VarietySearch`).value || "";
  const listEl = document.getElementById(`${prefix}VarietyList`);
  const items = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.searchVarieties(search) : [];
  if (!items.length) {
    listEl.innerHTML = `<p class="text-center text-[11px] text-stone-400 py-3">لا توجد نتائج مطابقة</p>`;
    return;
  }
  const activeKey = varietyState[prefix].isOther ? "other" : varietyState[prefix].key;
  listEl.innerHTML = items
    .map((item) => {
      const selected = activeKey === item.key;
      const isOther = item.key === "other";
      return `
        <button type="button" onclick="selectVariety('${prefix}', '${escapeHtml(item.key)}')"
          class="w-full text-right px-3 py-2 rounded-xl flex items-center justify-between gap-2 transition ${
            selected ? "bg-emerald-50 text-emerald-900 font-bold" : "hover:bg-stone-50 text-stone-700"
          } ${isOther ? "border-t border-stone-100 mt-1 pt-2.5" : ""}">
          <span class="min-w-0">
            <span class="block text-xs truncate">${escapeHtml(item.labelAr)}</span>
            <span class="block text-[10px] text-stone-400 truncate" dir="ltr">${escapeHtml(item.labelEn)}</span>
          </span>
          <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 shrink-0">${escapeHtml(item.category)}</span>
        </button>
      `;
    })
    .join("");
}

function setVarietySelection(prefix, key, fallbackTitle, fallbackCategory) {
  const catalog = window.CROPFLOW_VARIETIES;
  const meta = key && catalog ? catalog.findVarietyByKey(key) : null;
  const labelEl = document.getElementById(`${prefix}VarietyLabel`);
  const badgeEl = document.getElementById(`${prefix}VarietyCatBadge`);
  const customWrap = document.getElementById(`${prefix}CustomVarietyWrap`);
  const customInput = document.getElementById(`${prefix}CustomVariety`);
  const catSelect = document.getElementById(`${prefix}Category`);

  if (!key && !fallbackTitle) {
    varietyState[prefix] = { key: "", label: "", categoryLabel: "خضار", isOther: false };
    labelEl.textContent = "اختر الصنف (ابحث بالعربي أو الإنجليزي)...";
    labelEl.className = "text-stone-400 truncate";
    badgeEl.classList.add("hidden");
    customWrap.classList.add("hidden");
    customInput.value = "";
    return;
  }

  if (key === "other" || (!meta && fallbackTitle)) {
    varietyState[prefix] = {
      key: key && key !== "other" ? key : "other",
      label: fallbackTitle || "",
      categoryLabel: fallbackCategory || "خضار",
      isOther: true
    };
    labelEl.textContent = "أخرى (إدخال يدوي)";
    labelEl.className = "text-stone-800 font-semibold truncate";
    badgeEl.textContent = fallbackCategory || "أخرى";
    badgeEl.classList.remove("hidden");
    customWrap.classList.remove("hidden");
    customInput.value = fallbackTitle || "";
    if (catSelect && categories.includes(fallbackCategory) && fallbackCategory !== "الكل") {
      catSelect.value = fallbackCategory;
    }
    return;
  }

  if (meta) {
    varietyState[prefix] = {
      key: meta.key,
      label: meta.labelAr,
      categoryLabel: meta.category,
      isOther: false
    };
    labelEl.textContent = meta.labelAr;
    labelEl.className = "text-stone-800 font-semibold truncate";
    badgeEl.textContent = meta.category;
    badgeEl.classList.remove("hidden");
    customWrap.classList.add("hidden");
    customInput.value = "";
  }
}

function selectVariety(prefix, key) {
  const catalog = window.CROPFLOW_VARIETIES;
  const meta = catalog ? catalog.findVarietyByKey(key) : null;
  document.getElementById(`${prefix}VarietyMenu`).classList.add("hidden");

  if (!meta) return;
  if (meta.key === "other") {
    setVarietySelection(prefix, "other", "", document.getElementById(`${prefix}Category`).value || "خضار");
    setTimeout(() => document.getElementById(`${prefix}CustomVariety`).focus(), 30);
    return;
  }

  setVarietySelection(prefix, meta.key);

  const titleEl = document.getElementById(`${prefix}Title`);
  const unitEl = document.getElementById(`${prefix}Unit`);
  if (prefix === "new") {
    titleEl.value = meta.labelAr;
    if (unitEl && meta.defaultUnit) unitEl.value = meta.defaultUnit;
  } else if (!titleEl.value.trim()) {
    titleEl.value = meta.labelAr;
  }
}

function resolveVarietyForSave(prefix, titleFallback) {
  const st = varietyState[prefix];
  const catalog = window.CROPFLOW_VARIETIES;
  if (st.isOther) {
    const manualName = document.getElementById(`${prefix}CustomVariety`).value.trim() || titleFallback;
    if (!manualName) {
      throw new Error("أدخل اسم الصنف اليدوي.");
    }
    const categoryLabel = document.getElementById(`${prefix}Category`).value || "خضار";
    return {
      varietyKey: catalog ? catalog.slugifyCustomVariety(manualName) : "other",
      categoryLabel,
      suggestedTitle: manualName
    };
  }
  if (!st.key) {
    // Graceful fallback if user typed title directly without picking from dropdown
    const guessed = catalog && titleFallback ? catalog.guessVarietyFromTitle(titleFallback) : null;
    if (guessed) {
      return {
        varietyKey: guessed.key,
        categoryLabel: guessed.category,
        suggestedTitle: titleFallback
      };
    }
    throw new Error("اختر الصنف الزراعي من القائمة.");
  }
  return {
    varietyKey: st.key,
    categoryLabel: st.categoryLabel || "خضار",
    suggestedTitle: st.label || titleFallback
  };
}

let editingProductId = null;
let editingProductImageUrl = "";

function openEditProduct(id) {
  if (!currentUser || currentUser.role !== "farmer") return;
  const p = products.find((x) => x.id === id && x.farmId === currentUser.uid);
  if (!p) return showToast("تعذر العثور على المحصول");

  editingProductId = p.id;
  editingProductImageUrl = productImageUrl(p);

  const catLabel = p.categoryLabel || p.category || "خضار";
  const vKey =
    p.varietyKey ||
    (window.CROPFLOW_VARIETIES && window.CROPFLOW_VARIETIES.guessVarietyFromTitle(p.title)?.key) ||
    "other";

  setVarietySelection("edit", vKey, p.title, catLabel);
  document.getElementById("editVarietyMenu").classList.add("hidden");

  document.getElementById("editTitle").value = p.title || "";
  document.getElementById("editUnit").value = p.unit || "كغ";
  document.getElementById("editPrice").value = Number(p.price || 0);
  document.getElementById("editQty").value = Number(p.qtyAvailable || 1);
  document.getElementById("editFrom").value = p.availableFrom || "";
  document.getElementById("editUntil").value = p.availableUntil || "";
  document.getElementById("editImgFile").value = "";
  document.getElementById("editImgPreviewWrap").innerHTML = editingProductImageUrl
    ? `<img src="${editingProductImageUrl}" alt="${escapeHtml(p.title)}" class="w-full h-full object-cover" />`
    : "";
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

  const rawTitle = document.getElementById("editTitle").value.trim();
  let varietyInfo;
  try {
    varietyInfo = resolveVarietyForSave("edit", rawTitle);
  } catch (err) {
    return showToast(err.message);
  }
  const title = rawTitle || varietyInfo.suggestedTitle;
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
      varietyKey: varietyInfo.varietyKey,
      categoryLabel: varietyInfo.categoryLabel,
      category: varietyInfo.categoryLabel,
      unit,
      price,
      qtyAvailable,
      availableFrom,
      availableUntil,
      imageUrl: editingProductImageUrl
    };

    await window.CropFlowStore.updateProduct(targetId, updates);

    const idx = products.findIndex((p) => p.id === targetId);
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...updates };
    }

    renderProducts();
    renderFarmerMyProducts();
    renderMarketAverages();
    syncMarketAveragesSnapshot();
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

function syncMarketAveragesSnapshot() {
  if (!window.CropFlowMarketAverages || !window.CropFlowStore.saveMarketAverages) return;
  const avgs = window.CropFlowMarketAverages.compute(products, 72);
  window.CropFlowStore.saveMarketAverages(avgs).catch(() => {});
}

async function removeFarmerProduct(id) {
  if (!confirm("هل تريد حذف هذا المحصول؟")) return;
  try {
    await window.CropFlowStore.deleteProduct(id);
    products = products.filter((p) => p.id !== id);
    renderProducts();
    renderFarmerMyProducts();
    renderMarketAverages();
    syncMarketAveragesSnapshot();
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

  const rawTitle = document.getElementById("newTitle").value.trim();
  let varietyInfo;
  try {
    varietyInfo = resolveVarietyForSave("new", rawTitle);
  } catch (err) {
    return showToast(err.message);
  }
  const title = rawTitle || varietyInfo.suggestedTitle;
  const unit = document.getElementById("newUnit").value;
  const price = parseFloat(document.getElementById("newPrice").value);
  const qtyAvailable = parseInt(document.getElementById("newQty").value, 10);
  const today = new Date().toISOString().slice(0, 10);
  const availableFrom = document.getElementById("newFrom").value || today;
  const availableUntil = document.getElementById("newUntil").value || "2027-01-15";

  if (!title) return showToast("أدخل اسم المحصول");
  if (!price || price <= 0) return showToast("أدخل سعراً صحيحاً");
  if (!qtyAvailable || qtyAvailable <= 0) return showToast("أدخل الكمية المتوفرة");
  if (availableFrom && availableUntil && availableUntil < availableFrom) {
    return showToast("تاريخ النهاية لا يمكن أن يسبق تاريخ البداية");
  }

  const meta = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.findVarietyByKey(varietyInfo.varietyKey) : null;
  const fallbackImg = (meta && meta.defaultImage) || window.CROPFLOW_DEMO.defaultProductImage;

  const btn = document.getElementById("publishProductBtn");
  btn.disabled = true;
  btn.textContent = "جارٍ النشر...";

  try {
    const created = await window.CropFlowStore.addProduct({
      title,
      varietyKey: varietyInfo.varietyKey,
      categoryLabel: varietyInfo.categoryLabel,
      category: varietyInfo.categoryLabel,
      unit,
      price,
      qtyAvailable,
      availableFrom,
      availableUntil,
      imageUrl: selectedProductImageUrl || fallbackImg,
      farmId: currentUser.uid,
      farmName: currentUser.farmName || currentUser.name
    });

    products.unshift(created);
    renderProducts();
    renderFarmerMyProducts();
    renderMarketAverages();
    syncMarketAveragesSnapshot();

    // Reset form
    setVarietySelection("new", "");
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

      const catLabel = categories.includes(category) && category !== "الكل" ? category : "خضار";
      const guessedVariety = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.guessVarietyFromTitle(title) : null;
      const varietyKey = guessedVariety
        ? guessedVariety.key
        : (window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.slugifyCustomVariety(title) : "other");

      parsedCsvRows.push({
        title,
        varietyKey,
        categoryLabel: guessedVariety ? guessedVariety.category : catLabel,
        category: guessedVariety ? guessedVariety.category : catLabel,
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
      imageUrl: window.CROPFLOW_DEMO.cropImageMap.get(r.varietyKey) ||
        (window.CROPFLOW_VARIETIES &&
          window.CROPFLOW_VARIETIES.findVarietyByKey(r.varietyKey)?.defaultImage) ||
        "",
      farmId: currentUser.uid,
      farmName: currentUser.farmName || currentUser.name
    }));
    const created = await window.CropFlowStore.addProductsBatch(payload);
    products = [...created, ...products];
    clearCsvPreview();
    renderProducts();
    renderFarmerMyProducts();
    renderMarketAverages();
    syncMarketAveragesSnapshot();
    showToast(`تم حفظ ${created.length} محاصيل بنجاح`);
    farmerSection = "";
    document.getElementById("farmerAddBox").classList.add("hidden");
    document.getElementById("farmerCsvBox").classList.add("hidden");
    setFarmerTab("listings");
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

/* ---------- Market Averages View (48-72h) ---------- */
function renderMarketCategories() {
  const bar = document.getElementById("marketCategoryBar");
  if (!bar) return;
  bar.innerHTML = categories
    .map((c) => {
      const active = activeMarketCat === c;
      return `
        <button type="button" onclick="selectMarketCategory('${escapeHtml(c)}')"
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

function selectMarketCategory(cat) {
  activeMarketCat = cat;
  renderMarketCategories();
  renderMarketAverages();
}

function setMarketWindow(hours) {
  marketWindowHours = hours === 48 ? 48 : 72;
  document.getElementById("mWin48").className = `px-3.5 py-1.5 rounded-xl text-[11px] transition ${
    marketWindowHours === 48 ? "font-bold bg-white text-stone-800 shadow-sm" : "font-semibold text-stone-500"
  }`;
  document.getElementById("mWin72").className = `px-3.5 py-1.5 rounded-xl text-[11px] transition ${
    marketWindowHours === 72 ? "font-bold bg-white text-stone-800 shadow-sm" : "font-semibold text-stone-500"
  }`;
  renderMarketAverages();
}

/* ---------- Quick Variety Picker beside Search Bars (home & market) ---------- */
function toggleQuickPicker(scope, ev) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  const menu = document.getElementById(`${scope}QuickMenu`);
  if (!menu) return;
  const other = scope === "home" ? "market" : "home";
  const otherMenu = document.getElementById(`${other}QuickMenu`);
  if (otherMenu) otherMenu.classList.add("hidden");

  const willOpen = menu.classList.contains("hidden");
  menu.classList.toggle("hidden", !willOpen);
  if (willOpen) {
    const search = document.getElementById(`${scope}QuickSearch`);
    if (search) search.value = "";
    filterQuickPicker(scope);
    if (search) setTimeout(() => search.focus(), 30);
  }
}

function filterQuickPicker(scope) {
  const searchEl = document.getElementById(`${scope}QuickSearch`);
  const q = searchEl ? searchEl.value || "" : "";
  const listEl = document.getElementById(`${scope}QuickList`);
  if (!listEl) return;
  const items = window.CROPFLOW_VARIETIES
    ? window.CROPFLOW_VARIETIES.searchVarieties(q).filter((x) => x.key !== "other")
    : [];
  if (!items.length) {
    listEl.innerHTML = `<p class="text-center text-[11px] text-stone-400 py-3">لا توجد أصناف مطابقة</p>`;
    return;
  }
  const isEn = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en";
  listEl.innerHTML = items
    .map((item) => `
      <button type="button" onclick="selectQuickVariety('${scope}', '${escapeHtml(item.key)}')"
        class="w-full text-right px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 hover:bg-emerald-50 transition">
        <span class="min-w-0">
          <span class="block text-xs font-semibold text-stone-800 truncate">${escapeHtml(isEn ? item.labelEn : item.labelAr)}</span>
          <span class="block text-[10px] text-stone-400 truncate">${escapeHtml(isEn ? item.labelAr : item.labelEn)}</span>
        </span>
        <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 shrink-0">${escapeHtml(item.category)}</span>
      </button>
    `)
    .join("");
}

function selectQuickVariety(scope, key) {
  const menu = document.getElementById(`${scope}QuickMenu`);
  if (menu) menu.classList.add("hidden");
  const meta = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.findVarietyByKey(key) : null;
  if (!meta) return;
  const isEn = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en";

  if (scope === "home") {
    selectedHomeVarietyKey = meta.key;
    activeCat = "الكل";
    renderCategories();
    const si = document.getElementById("searchInput");
    if (si) si.value = isEn ? meta.labelEn : meta.labelAr;
    renderProducts();
  } else {
    const msi = document.getElementById("marketSearchInput");
    if (msi) msi.value = isEn ? meta.labelEn : meta.labelAr;
    activeMarketCat = "الكل";
    renderMarketCategories();
    renderMarketAverages();
  }
  openVarietyDetail(meta.key);
}

function renderMarketAverages() {
  const grid = document.getElementById("marketGrid");
  const empty = document.getElementById("marketEmptyState");
  const countEl = document.getElementById("marketSummaryCount");
  if (!grid || !window.CropFlowMarketAverages) return;

  const isEn = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en";
  const cur = isEn ? "JOD" : "د.أ";
  const all = window.CropFlowMarketAverages.compute(products, marketWindowHours);
  const q = (document.getElementById("marketSearchInput")?.value || "").trim().toLowerCase();
  const normQ = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.normalizeArabic(q) : q;

  const filtered = all.filter((item) => {
    const matchCat = activeMarketCat === "الكل" || item.categoryLabel === activeMarketCat;
    const meta = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.findVarietyByKey(item.varietyKey) : null;
    const arName = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.normalizeArabic(item.varietyName) : item.varietyName.toLowerCase();
    const catNorm = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.normalizeArabic(item.categoryLabel) : item.categoryLabel.toLowerCase();
    const enName = meta ? String(meta.labelEn || "").toLowerCase() : "";
    const matchQ =
      !q ||
      arName.includes(normQ) ||
      catNorm.includes(normQ) ||
      enName.includes(q) ||
      String(item.varietyKey || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (countEl) {
    countEl.textContent = isEn ? `${filtered.length} varieties` : `${filtered.length} صنف`;
  }

  if (!filtered.length) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  grid.innerHTML = filtered
    .map((m) => {
      const updatedRel = window.CropFlowMarketAverages.formatRelativeArabicTime(m.updatedAt, isEn ? "en" : "ar");
      const displayName = isEn ? (m.varietyNameEn || m.varietyName) : m.varietyName;
      const farmsWord = isEn
        ? `${m.farmsCount} farm${m.farmsCount === 1 ? "" : "s"}`
        : (m.farmsCount === 1 ? "مزرعة واحدة" : m.farmsCount === 2 ? "مزرعتان" : `${m.farmsCount} مزارع`);
      const offersWord = isEn
        ? `${m.offersCount} offer${m.offersCount === 1 ? "" : "s"}`
        : (m.offersCount === 1 ? "عرض واحد" : m.offersCount === 2 ? "عرضان" : `${m.offersCount} عروض`);
      const farmLabel = m.farmNames && m.farmNames.length > 1
        ? `${m.latestFarmName} +${m.farmNames.length - 1}`
        : (m.latestFarmName || (isEn ? "Farm" : "مزرعة"));
      const safeImg = safeUrl(m.imageUrl, "");

      return `
        <div onclick="openVarietyDetail('${escapeHtml(m.varietyKey)}')" class="bg-white rounded-3xl overflow-hidden border border-stone-200/70 shadow-sm cursor-pointer hover:shadow-md transition">
          <div class="relative aspect-[4/3] bg-stone-100">
            ${safeImg ? `<img src="${safeImg}" alt="${escapeHtml(displayName)}" loading="lazy" class="w-full h-full object-cover" />` : ""}
            <span class="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-stone-700 px-2 py-0.5 rounded-full">
              ${escapeHtml(m.categoryLabel)}
            </span>
            <span class="absolute bottom-2 left-2 bg-stone-900/65 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full">
              ${escapeHtml(updatedRel)}
            </span>
          </div>
          <div class="p-3 space-y-1.5">
            <h4 class="text-xs font-extrabold text-stone-800 truncate">${escapeHtml(displayName)}</h4>
            <div class="flex items-baseline justify-between gap-1">
              <span class="text-sm font-extrabold text-emerald-700">${m.avgPrice.toFixed(2)} ${cur} <span class="text-[10px] font-normal text-stone-400">/ ${escapeHtml(m.unit)}</span></span>
            </div>
            <p class="text-[10px] text-stone-500 font-medium truncate">🏡 ${escapeHtml(farmLabel)}</p>
            <div class="pt-1 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-500 font-medium">
              <span>${offersWord}</span>
              <span>${farmsWord}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function openVarietyDetail(varietyKey) {
  currentDetailVarietyKey = varietyKey;
  renderVarietyDetail(varietyKey);
  navigate("variety");
}

function renderVarietyDetail(varietyKey) {
  const headerEl = document.getElementById("varietyDetailHeader");
  const listEl = document.getElementById("varietyOffersList");
  const emptyEl = document.getElementById("varietyOffersEmpty");
  if (!headerEl || !listEl || !window.CropFlowMarketAverages) return;

  const isEn = window.CropFlowI18n && window.CropFlowI18n.getLang() === "en";
  const cur = isEn ? "JOD" : "د.أ";
  const allSummaries = window.CropFlowMarketAverages.compute(products, marketWindowHours);
  let summary = allSummaries.find((s) => s.varietyKey === varietyKey);

  // If no offers within the selected 48h/72h window, check all offers for this variety
  if (!summary) {
    const allTime = window.CropFlowMarketAverages.compute(products, 24 * 365);
    summary = allTime.find((s) => s.varietyKey === varietyKey);
  }

  if (!summary) {
    const meta = window.CROPFLOW_VARIETIES ? window.CROPFLOW_VARIETIES.findVarietyByKey(varietyKey) : null;
    headerEl.innerHTML = `<p class="text-sm font-bold text-stone-700">${escapeHtml(meta ? (isEn ? meta.labelEn : meta.labelAr) : varietyKey)}</p>`;
    listEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  const displayName = isEn ? (summary.varietyNameEn || summary.varietyName) : summary.varietyName;
  const farmsWord = isEn
    ? `${summary.farmsCount} farm${summary.farmsCount === 1 ? "" : "s"}`
    : (summary.farmsCount === 1 ? "مزرعة واحدة" : summary.farmsCount === 2 ? "مزرعتان" : `${summary.farmsCount} مزارع`);
  const offersWord = isEn
    ? `${summary.offersCount} offer${summary.offersCount === 1 ? "" : "s"}`
    : (summary.offersCount === 1 ? "عرض واحد" : summary.offersCount === 2 ? "عرضان" : `${summary.offersCount} عروض`);
  const safeImg = safeUrl(summary.imageUrl, "");

  headerEl.innerHTML = `
    <div class="flex items-center gap-3.5">
      ${safeImg ? `<img src="${safeImg}" alt="${escapeHtml(displayName)}" class="w-20 h-20 rounded-2xl object-cover border border-stone-100 shrink-0" />` : ""}
      <div class="flex-1 min-w-0 space-y-1">
        <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">${escapeHtml(summary.categoryLabel)}</span>
        <h2 class="text-base font-extrabold text-stone-800 truncate">${escapeHtml(displayName)}</h2>
        <p class="text-sm font-extrabold text-emerald-700">
          ${summary.avgPrice.toFixed(2)} ${cur}
          <span class="text-[11px] font-normal text-stone-400">/ ${escapeHtml(summary.unit)} (${isEn ? "Avg" : "متوسط"})</span>
        </p>
        <p class="text-[11px] text-stone-500">${offersWord} • ${farmsWord}</p>
      </div>
    </div>
  `;

  if (!summary.offers || !summary.offers.length) {
    listEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");
  listEl.innerHTML = summary.offers
    .map((o) => {
      const farm = getFarmInfo(o.farmId, o.farmName);
      const postedRel = window.CropFlowMarketAverages.formatRelativeArabicTime(o.createdAt, isEn ? "en" : "ar");
      const safeId = escapeHtml(o.id);
      const safeFarmId = escapeHtml(o.farmId);
      return `
        <div class="bg-white rounded-3xl p-3.5 border border-stone-200/80 shadow-sm flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <img src="${safeUrl(farm.img, window.CROPFLOW_DEMO.defaultFarmImage)}" alt="${escapeHtml(farm.name)}" class="w-11 h-11 rounded-full object-cover border border-stone-100 shrink-0" />
            <div class="min-w-0">
              <button onclick="openFarm('${safeFarmId}')" class="text-xs font-extrabold text-stone-800 hover:text-emerald-700 truncate block text-right">${escapeHtml(farm.name)}</button>
              <p class="text-[10px] text-stone-400 truncate">📍 ${escapeHtml(farm.location)} • ${escapeHtml(postedRel)}</p>
              <p class="text-[10px] text-stone-500 mt-0.5">${isEn ? "Qty" : "الكمية"}: ${escapeHtml(o.qtyAvailable)} ${escapeHtml(o.unit || "كغ")}</p>
            </div>
          </div>
          <div class="flex flex-col items-end gap-1.5 shrink-0">
            <span class="text-xs font-extrabold text-emerald-700">${Number(o.price || 0).toFixed(2)} ${cur}</span>
            <button onclick="addToCart('${safeId}')" class="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition">
              + ${isEn ? "Add" : "أضف"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function navigate(view) {
  if (view !== "auth") lastView = view;
  ["home", "farm", "market", "variety", "auth", "farmer"].forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.toggle("hidden", v !== view);
  });
  document.getElementById("mainHeader").classList.toggle("hidden", view === "auth");

  if (view === "farmer") {
    renderFarmerMyProducts();
    if (farmerTab === "orders") loadFarmerOrders();
  }
  if (view === "market") {
    renderMarketCategories();
    renderMarketAverages();
  }
  if (view === "variety" && currentDetailVarietyKey) {
    renderVarietyDetail(currentDetailVarietyKey);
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
    renderMarketAverages();
    if (currentDetailVarietyKey) renderVarietyDetail(currentDetailVarietyKey);
    if (currentUser && currentUser.role === "farmer") {
      renderFarmerMyProducts();
    }
  } catch (err) {
    console.error("Failed loading marketplace:", err);
    showToast("تعذر تحميل البيانات من قاعدة البيانات");
  }
}

// Close dropdowns when clicking outside
document.addEventListener("click", (e) => {
  ["new", "edit"].forEach((prefix) => {
    const picker = document.getElementById(`${prefix}VarietyPicker`);
    const menu = document.getElementById(`${prefix}VarietyMenu`);
    if (picker && menu && !picker.contains(e.target)) {
      menu.classList.add("hidden");
    }
  });
  ["home", "market"].forEach((scope) => {
    const picker = document.getElementById(`${scope}QuickPicker`);
    const menu = document.getElementById(`${scope}QuickMenu`);
    if (picker && menu && !picker.contains(e.target)) {
      menu.classList.add("hidden");
    }
  });
});

// Close dropdowns/modals on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSettingsModal();
    closeEditProductModal();
    closeProductModal();
    closeCart();
    closeOrderSuccess();
    ["homeQuickMenu", "marketQuickMenu", "newVarietyMenu", "editVarietyMenu"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
  }
});

// Bootstrap
(function bootstrap() {
  window.CropFlowStore.init();
  if (window.CropFlowI18n) window.CropFlowI18n.apply();
  syncLangButtons();

  const today = new Date().toISOString().slice(0, 10);
  const fromInput = document.getElementById("newFrom");
  if (fromInput && !fromInput.value) fromInput.value = today;

  renderCategories();
  renderMarketCategories();
  loadMarketplaceData();

  window.CropFlowStore.onAuthChange((profile) => {
    currentUser = profile;
    if (profile && profile.role === "farmer") {
      farmsMap[profile.uid] = profile;
    }
    syncUserUI();
  });
})();
