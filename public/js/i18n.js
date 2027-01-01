/**
 * CropFlow JO — Lightweight AR (RTL) / EN (LTR) Internationalization
 */
(function () {
  const LS_LANG = "cropflow_lang";

  const dict = {
    ar: {
      brandSubtitle: "سوق المحاصيل الطازجة",
      marketPrices: "أسعار السوق",
      farmerDashShort: "مزرعتي",
      farmerDashFull: "لوحة مزرعتي",
      settings: "الإعدادات",
      langSwitch: "EN",
      searchPlaceholder: "ابحث عن محصول أو مزرعة...",
      varietiesBtn: "الأصناف",
      avgMarketBadge: "متوسط السوق",
      noProductsMatch: "لا توجد محاصيل مطابقة لبحثك حالياً",
      backToMarket: "رجوع للسوق",
      backToMarketPrices: "رجوع لأسعار السوق",
      back: "رجوع",
      farmCrops: "محاصيل المزرعة",
      farmNoCrops: "لا توجد محاصيل مضافة لهذه المزرعة بعد",
      marketTitle: "أسعار السوق",
      marketSubtitle: "متوسط أسعار الأصناف في الأردن من عروض المزارع",
      last48h: "آخر 48 ساعة",
      last72h: "آخر 72 ساعة",
      marketSearchPlaceholder: "ابحث عن صنف بالعربي أو الإنجليزي...",
      marketEmpty: "لا توجد بيانات أسعار مطابقة حالياً في هذه الفترة",
      varietyOffersTitle: "عروض المزارع لهذا الصنف",
      authSubtitle: "سجّل دخولك لحفظ السلة والتواصل مع المزارعين",
      loginTab: "تسجيل الدخول",
      signupTab: "إنشاء حساب",
      fullName: "الاسم الكامل",
      identifierLabel: "رقم الهاتف أو البريد الإلكتروني",
      phoneLabel: "رقم الهاتف الأردني *",
      farmerPhoneLabel: "رقم الهاتف / واتساب المزرعة *",
      emailOptionalLabel: "البريد الإلكتروني",
      optionalTag: "(اختياري)",
      passwordLabel: "كلمة المرور",
      farmerToggleTitle: "التسجيل كحساب مزارع",
      farmerToggleSub: "لنشر محاصيلك وتلقي طلبات المتاجر",
      farmNameLabel: "اسم المزرعة",
      farmLocLabel: "المنطقة / المحافظة",
      loginSubmit: "متابعة وتسجيل الدخول",
      signupSubmit: "إنشاء حساب ومتابعة",
      farmerDashTitle: "لوحة المزرعة",
      farmerDashSubDefault: "إدارة المحاصيل والكميات",
      myProducts: "محاصيلي",
      addProductBtn: "أضف محصول",
      uploadCsvBtn: "رفع CSV",
      quantityToAdd: "الكمية المطلوبة",
      tabAdd: "إضافة محصول",
      tabCsv: "رفع CSV",
      tabOrders: "الطلبات",
      myListingsTitle: "محاصيلي المنشورة",
      publishBtn: "نشر المحصول",
      cartTitle: "سلة الطلبات",
      cartTotalLabel: "الإجمالي التقديري",
      submitOrderBtn: "إرسال الطلب للمزارعين",
      addToCartBtn: "أضف إلى السلة",
      callBtn: "اتصال",
      waBtn: "واتساب",
      qtyAvailableLabel: "الكمية المتوفرة",
      availabilityPeriodLabel: "فترة التوفر",
      settingsTitle: "إعدادات الحساب",
      languageLabel: "اللغة / Language",
      guestSettingsNote: "سجّل دخولك لإدارة بيانات حسابك وحفظ السلة.",
      loginOrSignupBtn: "تسجيل الدخول / إنشاء حساب",
      avatarLabel: "صورة الحساب / المزرعة",
      avatarUploadBtn: "رفع صورة",
      avatarUrlPlaceholder: "أو الصق رابط صورة مباشر (https://...)",
      saveProfileBtn: "حفظ البيانات",
      changePassTitle: "تغيير كلمة المرور",
      currentPassPlaceholder: "كلمة المرور الحالية",
      newPassPlaceholder: "كلمة المرور الجديدة (6 أحرف على الأقل)",
      confirmPassPlaceholder: "تأكيد كلمة المرور الجديدة",
      changePassBtn: "تحديث كلمة المرور",
      viewMyFarmBtn: "عرض صفحة مزرعتي",
      seedMyFarmBtn: "تعبئة مزرعتي بـ 12 محصولاً تجريبياً",
      logoutBtn: "تسجيل خروج",
      currency: "د.أ",
      edit: "تعديل",
      delete: "حذف",
      clear: "مسح"
    },
    en: {
      brandSubtitle: "Fresh Wholesale Market",
      marketPrices: "Market Prices",
      farmerDashShort: "Farm",
      farmerDashFull: "My Farm",
      settings: "Settings",
      langSwitch: "عربي",
      searchPlaceholder: "Search crop or farm...",
      varietiesBtn: "Varieties",
      avgMarketBadge: "Market Avg",
      noProductsMatch: "No matching crops found",
      backToMarket: "Back to Market",
      backToMarketPrices: "Back to Prices",
      back: "Back",
      farmCrops: "Farm Crops",
      farmNoCrops: "No crops listed for this farm yet",
      marketTitle: "Market Prices",
      marketSubtitle: "Average Jordan produce prices from farm listings",
      last48h: "Last 48h",
      last72h: "Last 72h",
      marketSearchPlaceholder: "Search variety in Arabic or English...",
      marketEmpty: "No matching price data in this period",
      varietyOffersTitle: "Farm Offers for This Variety",
      authSubtitle: "Sign in to save your cart and contact farmers",
      loginTab: "Sign In",
      signupTab: "Create Account",
      fullName: "Full Name",
      identifierLabel: "Phone Number or Email",
      phoneLabel: "Jordanian Phone Number *",
      farmerPhoneLabel: "Farm Phone / WhatsApp *",
      emailOptionalLabel: "Email",
      optionalTag: "(Optional)",
      passwordLabel: "Password",
      farmerToggleTitle: "Register as a Farmer",
      farmerToggleSub: "List your crops and receive store orders",
      farmNameLabel: "Farm Name",
      farmLocLabel: "Region / Governorate",
      loginSubmit: "Continue & Sign In",
      signupSubmit: "Create Account",
      farmerDashTitle: "Farm Dashboard",
      farmerDashSubDefault: "Manage crops and quantities",
      myProducts: "My Products",
      addProductBtn: "Add Product",
      uploadCsvBtn: "Upload CSV",
      quantityToAdd: "Quantity",
      tabAdd: "Add Crop",
      tabCsv: "Upload CSV",
      tabOrders: "Orders",
      myListingsTitle: "My Published Crops",
      publishBtn: "Publish Crop",
      cartTitle: "Order Cart",
      cartTotalLabel: "Estimated Total",
      submitOrderBtn: "Send Order to Farmers",
      addToCartBtn: "Add to Cart",
      callBtn: "Call",
      waBtn: "WhatsApp",
      qtyAvailableLabel: "Available Qty",
      availabilityPeriodLabel: "Availability",
      settingsTitle: "Account Settings",
      languageLabel: "Language / اللغة",
      guestSettingsNote: "Sign in to manage your profile and save your cart.",
      loginOrSignupBtn: "Sign In / Create Account",
      avatarLabel: "Account / Farm Avatar",
      avatarUploadBtn: "Upload Photo",
      avatarUrlPlaceholder: "Or paste direct image URL (https://...)",
      saveProfileBtn: "Save Changes",
      changePassTitle: "Change Password",
      currentPassPlaceholder: "Current password",
      newPassPlaceholder: "New password (min 6 chars)",
      confirmPassPlaceholder: "Confirm new password",
      changePassBtn: "Update Password",
      viewMyFarmBtn: "View My Farm Page",
      seedMyFarmBtn: "Seed My Farm with 12 Sample Crops",
      logoutBtn: "Log Out",
      currency: "JOD",
      edit: "Edit",
      delete: "Delete",
      clear: "Clear"
    }
  };

  let currentLang = "ar";
  try {
    const saved = localStorage.getItem(LS_LANG);
    if (saved === "en" || saved === "ar") currentLang = saved;
  } catch {}

  function getLang() {
    return currentLang;
  }

  function t(key) {
    return (dict[currentLang] && dict[currentLang][key]) || dict.ar[key] || key;
  }

  function applyDomTranslations() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (k && dict[currentLang][k]) el.textContent = dict[currentLang][k];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const k = el.getAttribute("data-i18n-placeholder");
      if (k && dict[currentLang][k]) el.setAttribute("placeholder", dict[currentLang][k]);
    });

    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.textContent = t("langSwitch");
    });
  }

  function setLang(lang) {
    currentLang = lang === "en" ? "en" : "ar";
    try {
      localStorage.setItem(LS_LANG, currentLang);
    } catch {}
    applyDomTranslations();
  }

  function toggleLang() {
    setLang(currentLang === "ar" ? "en" : "ar");
    return currentLang;
  }

  window.CropFlowI18n = {
    getLang,
    setLang,
    toggleLang,
    t,
    apply: applyDomTranslations
  };
})();
