/**
 * CropFlow JO — Rich Demo Accounts & Seed Data (Jordanian Farms & Crops)
 *
 * - 10 مزارع أردنية واقعية (من ضمنها مزرعة الوادي الأخضر المتوافقة مع الحساب التجريبي القديم).
 * - حساب مشتري تجريبي واحد (مطعم الريف الطازج).
 * - 42 عرض محصول متنوع موزع على آخر 48–72 ساعة لحساب متوسطات أسعار السوق بدقة.
 * - المعرفات (id / uid) ثابتة لضمان عدم تكرار البيانات عند إعادة تشغيل الـ Seed.
 */
(function () {
  const FARM_IMAGES = [
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400",
    "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400",
    "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400",
    "https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?w=400",
    "https://images.unsplash.com/photo-1595855759920-86582396756a?w=400"
  ];

  const IMG = {
    tomatoBaladi: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500",
    tomatoBaladi2: "https://images.unsplash.com/photo-1582284540020-8acbe03f4924?w=500",
    tomatoTrellis: "https://images.unsplash.com/photo-1553395572-0ef353a212bf?w=500",
    tomatoRainfed: "https://images.unsplash.com/photo-1607863680051-d7a0dbaec74a?w=500",
    tomatoCherry: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500",
    cucumber: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=500",
    potato: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500",
    zucchini: "https://images.unsplash.com/photo-1615485499978-1279c3d6302f?w=500",
    eggplant: "https://upload.wikimedia.org/wikipedia/commons/f/fb/Aubergine.jpg",
    pepperGreen: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500",
    pepperHot: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=500",
    onion: "https://images.unsplash.com/photo-1508747703725-719777637510?w=500",
    cauliflower: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=500",
    okra: "https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?w=500",
    carrot: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500",
    lemon: "https://images.unsplash.com/photo-1590502593747-42a996133562?w=500",
    orange: "https://images.unsplash.com/photo-1547514701-42782101795e?w=500",
    strawberry: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500",
    pomegranate: "https://images.unsplash.com/photo-1574709755254-fcd942d09d5a?w=500",
    watermelon: "https://images.unsplash.com/photo-1563114773-84221bd6223d?w=500",
    grapes: "https://images.unsplash.com/photo-1659591061983-7332de19b78e?w=500",
    mint: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=500",
    parsley: "https://images.unsplash.com/photo-1535189487909-a262ad10c165?w=500",
    lettuce: "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=500",
    thyme: "https://images.unsplash.com/photo-1777043075888-4778667a9ac0?w=500",
    sage: "https://images.unsplash.com/photo-1744044627586-e6ec63c85972?w=500",
    basil: "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=500"
  };

  // 10 realistic Jordanian farms (first keeps legacy farmer@cropflow.demo credentials!)
  const farms = [
    {
      key: "wadi_akhdar",
      uid: "demo-farmer-wadi-001",
      name: "مزرعة الوادي الأخضر",
      farmName: "مزرعة الوادي الأخضر",
      email: "farmer@cropflow.demo",
      authEmail: "farmer@cropflow.demo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0791234567",
      location: "الأغوار الشمالية",
      farmImage: FARM_IMAGES[0]
    },
    {
      key: "deir_alla",
      uid: "demo-farmer-deiralla-002",
      name: "بساتين دير علا",
      farmName: "بساتين دير علا",
      email: "",
      authEmail: "0792345678@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0792345678",
      location: "دير علا - البلقاء",
      farmImage: FARM_IMAGES[1]
    },
    {
      key: "safy_farms",
      uid: "demo-farmer-safi-003",
      name: "مزارع غور الصافي",
      farmName: "مزارع غور الصافي",
      email: "",
      authEmail: "0783456789@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0783456789",
      location: "الأغوار الجنوبية",
      farmImage: FARM_IMAGES[2]
    },
    {
      key: "karama_fresh",
      uid: "demo-farmer-karama-004",
      name: "مزرعة الكرامة للخضار",
      farmName: "مزرعة الكرامة للخضار",
      email: "",
      authEmail: "0774567890@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0774567890",
      location: "الشونة الجنوبية",
      farmImage: FARM_IMAGES[3]
    },
    {
      key: "mafraq_fields",
      uid: "demo-farmer-mafraq-005",
      name: "حقول المفرق البعلية",
      farmName: "حقول المفرق البعلية",
      email: "",
      authEmail: "0795678901@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0795678901",
      location: "المفرق",
      farmImage: FARM_IMAGES[4]
    },
    {
      key: "irbid_plains",
      uid: "demo-farmer-irbid-006",
      name: "سهول إربد الزراعية",
      farmName: "سهول إربد الزراعية",
      email: "",
      authEmail: "0786789012@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0786789012",
      location: "إربد - بني كنانة",
      farmImage: FARM_IMAGES[0]
    },
    {
      key: "madaba_earth",
      uid: "demo-farmer-madaba-007",
      name: "خيرات مادبا",
      farmName: "خيرات مادبا",
      email: "",
      authEmail: "0777890123@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0777890123",
      location: "مادبا",
      farmImage: FARM_IMAGES[1]
    },
    {
      key: "salt_hills",
      uid: "demo-farmer-salt-008",
      name: "روابي السلط",
      farmName: "روابي السلط",
      email: "",
      authEmail: "0798901234@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0798901234",
      location: "السلط - علان",
      farmImage: FARM_IMAGES[2]
    },
    {
      key: "ajloun_green",
      uid: "demo-farmer-ajloun-009",
      name: "بساتين عجلون الخضراء",
      farmName: "بساتين عجلون الخضراء",
      email: "",
      authEmail: "0789012345@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0789012345",
      location: "عجلون - كفرنجة",
      farmImage: FARM_IMAGES[3]
    },
    {
      key: "jordan_citrus",
      uid: "demo-farmer-citrus-010",
      name: "بيارات الريان",
      farmName: "بيارات الريان",
      email: "",
      authEmail: "0770123456@phone.cropflow.jo",
      password: "Crop1234!",
      role: "farmer",
      phone: "0770123456",
      location: "الأغوار الشمالية - الريان",
      farmImage: FARM_IMAGES[4]
    }
  ];

  // Legacy demo buyer account preserved
  const buyer = {
    uid: "demo-buyer-reef-001",
    name: "مطعم الريف الطازج",
    email: "buyer@cropflow.demo",
    authEmail: "buyer@cropflow.demo",
    password: "Crop1234!",
    role: "buyer",
    phone: "0789876543"
  };

  function item(id, farmKey, varietyKey, title, categoryLabel, price, unit, qtyAvailable, hoursAgo, imageUrl) {
    return {
      id,
      farmKey,
      varietyKey,
      title,
      categoryLabel,
      category: categoryLabel,
      price,
      unit,
      qtyAvailable,
      hoursAgo,
      imageUrl
    };
  }

  // 42 crops spread over last 2–68 hours (within 48–72h market average window)
  const products = [
    // --- Tomato Baladi (4 farms) ---
    item("seed-prod-01", "wadi_akhdar", "tomato_baladi", "بندورة بلدي", "خضار", 0.45, "كغ", 500, 3, IMG.tomatoBaladi),
    item("seed-prod-02", "deir_alla", "tomato_baladi", "بندورة بلدي", "خضار", 0.40, "كغ", 700, 14, IMG.tomatoBaladi2),
    item("seed-prod-03", "safy_farms", "tomato_baladi", "بندورة بلدي", "خضار", 0.48, "كغ", 420, 29, IMG.tomatoBaladi),
    item("seed-prod-04", "karama_fresh", "tomato_baladi", "بندورة بلدي", "خضار", 0.43, "كغ", 600, 52, IMG.tomatoBaladi2),

    // --- Tomato Trellis / معلق (3 farms) ---
    item("seed-prod-05", "deir_alla", "tomato_trellis", "بندورة معلق", "خضار", 0.65, "كغ", 380, 5, IMG.tomatoTrellis),
    item("seed-prod-06", "karama_fresh", "tomato_trellis", "بندورة معلق", "خضار", 0.70, "كغ", 450, 22, IMG.tomatoTrellis),
    item("seed-prod-07", "wadi_akhdar", "tomato_trellis", "بندورة معلق", "خضار", 0.62, "كغ", 320, 44, IMG.tomatoTrellis),

    // --- Tomato Rainfed / بعلية (3 farms) ---
    item("seed-prod-08", "mafraq_fields", "tomato_rainfed", "بندورة بعلية", "خضار", 0.80, "كغ", 260, 7, IMG.tomatoRainfed),
    item("seed-prod-09", "irbid_plains", "tomato_rainfed", "بندورة بعلية", "خضار", 0.75, "كغ", 310, 31, IMG.tomatoRainfed),
    item("seed-prod-10", "madaba_earth", "tomato_rainfed", "بندورة بعلية", "خضار", 0.82, "كغ", 190, 61, IMG.tomatoRainfed),

    // --- Cherry Tomato (2 farms) ---
    item("seed-prod-11", "wadi_akhdar", "tomato_cherry", "بندورة كرزية", "خضار", 1.15, "كغ", 160, 9, IMG.tomatoCherry),
    item("seed-prod-12", "karama_fresh", "tomato_cherry", "بندورة كرزية", "خضار", 1.25, "كغ", 140, 38, IMG.tomatoCherry),

    // --- Cucumber Baladi (3 farms) ---
    item("seed-prod-13", "wadi_akhdar", "cucumber_baladi", "خيار بلدي", "خضار", 0.50, "كغ", 420, 4, IMG.cucumber),
    item("seed-prod-14", "deir_alla", "cucumber_baladi", "خيار بلدي", "خضار", 0.45, "كغ", 550, 18, IMG.cucumber),
    item("seed-prod-15", "safy_farms", "cucumber_baladi", "خيار بلدي", "خضار", 0.52, "كغ", 380, 56, IMG.cucumber),

    // --- Potato Spunta (3 farms) ---
    item("seed-prod-16", "mafraq_fields", "potato_spunta", "بطاطا سبونتا", "خضار", 0.55, "كغ", 1200, 6, IMG.potato),
    item("seed-prod-17", "madaba_earth", "potato_spunta", "بطاطا سبونتا", "خضار", 0.52, "كغ", 900, 26, IMG.potato),
    item("seed-prod-18", "irbid_plains", "potato_spunta", "بطاطا سبونتا", "خضار", 0.58, "كغ", 750, 49, IMG.potato),

    // --- Zucchini Green (3 farms) ---
    item("seed-prod-19", "deir_alla", "zucchini_green", "كوسا أخضر", "خضار", 0.60, "كغ", 320, 8, IMG.zucchini),
    item("seed-prod-20", "karama_fresh", "zucchini_green", "كوسا أخضر", "خضار", 0.65, "كغ", 280, 27, IMG.zucchini),
    item("seed-prod-21", "salt_hills", "zucchini_green", "كوسا أخضر", "خضار", 0.58, "كغ", 340, 60, IMG.zucchini),

    // --- Eggplant Baladi (3 farms) ---
    item("seed-prod-22", "safy_farms", "eggplant_baladi", "باذنجان بلدي", "خضار", 0.45, "كغ", 460, 11, IMG.eggplant),
    item("seed-prod-23", "deir_alla", "eggplant_baladi", "باذنجان بلدي", "خضار", 0.42, "كغ", 520, 33, IMG.eggplant),
    item("seed-prod-24", "wadi_akhdar", "eggplant_baladi", "باذنجان بلدي", "خضار", 0.48, "كغ", 390, 54, IMG.eggplant),

    // --- Peppers & Onions & Others ---
    item("seed-prod-25", "karama_fresh", "pepper_green", "فلفل حلو أخضر", "خضار", 0.75, "كغ", 270, 12, IMG.pepperGreen),
    item("seed-prod-26", "safy_farms", "pepper_green", "فلفل حلو أخضر", "خضار", 0.70, "كغ", 310, 40, IMG.pepperGreen),
    item("seed-prod-27", "karama_fresh", "pepper_hot_green", "فلفل حار أخضر", "خضار", 0.90, "كغ", 150, 16, IMG.pepperHot),
    item("seed-prod-28", "mafraq_fields", "onion_dry", "بصل ناشف", "خضار", 0.40, "كغ", 1100, 19, IMG.onion),
    item("seed-prod-29", "madaba_earth", "onion_dry", "بصل ناشف", "خضار", 0.44, "كغ", 850, 58, IMG.onion),
    item("seed-prod-30", "irbid_plains", "cauliflower", "زهرة (قرنبيط)", "خضار", 0.55, "كغ", 340, 21, IMG.cauliflower),
    item("seed-prod-31", "salt_hills", "okra", "بامية", "خضار", 1.85, "كغ", 120, 28, IMG.okra),
    item("seed-prod-32", "mafraq_fields", "carrot", "جزر", "خضار", 0.60, "كغ", 420, 46, IMG.carrot),

    // --- Fruits ---
    item("seed-prod-33", "jordan_citrus", "lemon", "ليمون", "فواكه", 0.70, "كغ", 650, 6, IMG.lemon),
    item("seed-prod-34", "wadi_akhdar", "lemon", "ليمون", "فواكه", 0.75, "كغ", 400, 34, IMG.lemon),
    item("seed-prod-35", "jordan_citrus", "orange_jaffa", "برتقال يافاوي", "فواكه", 0.65, "كغ", 800, 10, IMG.orange),
    item("seed-prod-36", "ajloun_green", "strawberry", "فراولة", "فواكه", 2.20, "كغ", 130, 15, IMG.strawberry),
    item("seed-prod-37", "salt_hills", "pomegranate", "رمان", "فواكه", 1.10, "كغ", 240, 42, IMG.pomegranate),
    item("seed-prod-38", "irbid_plains", "grapes_green", "عنب أخضر", "فواكه", 1.35, "كغ", 210, 63, IMG.grapes),

    // --- Leafy Greens & Herbs ---
    item("seed-prod-39", "wadi_akhdar", "mint", "نعنع أخضر", "ورقيات", 0.25, "ضمة", 600, 2, IMG.mint),
    item("seed-prod-40", "salt_hills", "parsley", "بقدونس", "ورقيات", 0.20, "ضمة", 550, 13, IMG.parsley),
    item("seed-prod-41", "madaba_earth", "lettuce_romaine", "خس روماني", "ورقيات", 0.45, "حبة", 260, 25, IMG.lettuce),
    item("seed-prod-42", "ajloun_green", "thyme_green", "زعتر أخضر", "أعشاب", 0.50, "ضمة", 220, 20, IMG.thyme),
    item("seed-prod-43", "ajloun_green", "sage", "مريمية", "أعشاب", 0.45, "ضمة", 180, 36, IMG.sage),
    item("seed-prod-44", "salt_hills", "basil", "ريحان (حبق)", "أعشاب", 0.40, "ضمة", 190, 50, IMG.basil)
  ];

  // 12 varied crops template for safely populating the currently logged-in farm (without deleting accounts)
  const myFarmTemplate = [
    { slug: "tomato_baladi", varietyKey: "tomato_baladi", title: "بندورة بلدي", categoryLabel: "خضار", price: 0.45, unit: "كغ", qtyAvailable: 500, hoursAgo: 2, imageUrl: IMG.tomatoBaladi },
    { slug: "tomato_trellis", varietyKey: "tomato_trellis", title: "بندورة معلق", categoryLabel: "خضار", price: 0.65, unit: "كغ", qtyAvailable: 350, hoursAgo: 6, imageUrl: IMG.tomatoTrellis },
    { slug: "tomato_rainfed", varietyKey: "tomato_rainfed", title: "بندورة بعلية", categoryLabel: "خضار", price: 0.78, unit: "كغ", qtyAvailable: 260, hoursAgo: 12, imageUrl: IMG.tomatoRainfed },
    { slug: "tomato_cherry", varietyKey: "tomato_cherry", title: "بندورة كرزية", categoryLabel: "خضار", price: 1.15, unit: "كغ", qtyAvailable: 140, hoursAgo: 18, imageUrl: IMG.tomatoCherry },
    { slug: "cucumber_baladi", varietyKey: "cucumber_baladi", title: "خيار بلدي", categoryLabel: "خضار", price: 0.50, unit: "كغ", qtyAvailable: 420, hoursAgo: 5, imageUrl: IMG.cucumber },
    { slug: "potato_spunta", varietyKey: "potato_spunta", title: "بطاطا سبونتا", categoryLabel: "خضار", price: 0.55, unit: "كغ", qtyAvailable: 900, hoursAgo: 24, imageUrl: IMG.potato },
    { slug: "zucchini_green", varietyKey: "zucchini_green", title: "كوسا أخضر", categoryLabel: "خضار", price: 0.62, unit: "كغ", qtyAvailable: 300, hoursAgo: 30, imageUrl: IMG.zucchini },
    { slug: "eggplant_baladi", varietyKey: "eggplant_baladi", title: "باذنجان بلدي", categoryLabel: "خضار", price: 0.45, unit: "كغ", qtyAvailable: 380, hoursAgo: 36, imageUrl: IMG.eggplant },
    { slug: "pepper_green", varietyKey: "pepper_green", title: "فلفل حلو أخضر", categoryLabel: "خضار", price: 0.72, unit: "كغ", qtyAvailable: 220, hoursAgo: 42, imageUrl: IMG.pepperGreen },
    { slug: "onion_dry", varietyKey: "onion_dry", title: "بصل ناشف", categoryLabel: "خضار", price: 0.42, unit: "كغ", qtyAvailable: 800, hoursAgo: 48, imageUrl: IMG.onion },
    { slug: "lemon", varietyKey: "lemon", title: "ليمون", categoryLabel: "فواكه", price: 0.70, unit: "كغ", qtyAvailable: 450, hoursAgo: 54, imageUrl: IMG.lemon },
    { slug: "mint", varietyKey: "mint", title: "نعنع أخضر", categoryLabel: "ورقيات", price: 0.25, unit: "ضمة", qtyAvailable: 500, hoursAgo: 62, imageUrl: IMG.mint }
  ];

  function buildLocalSeedProducts() {
    const nowMs = Date.now();
    const farmByKey = {};
    farms.forEach((f) => {
      farmByKey[f.key] = f;
    });
    const today = new Date(nowMs);
    return products.map((p) => {
      const farm = farmByKey[p.farmKey] || farms[0];
      const createdAt = new Date(nowMs - p.hoursAgo * 3600 * 1000).toISOString();
      const fromDate = new Date(nowMs - Math.max(24, p.hoursAgo) * 3600 * 1000).toISOString().slice(0, 10);
      const untilDate = new Date(today.getTime() + 18 * 86400 * 1000).toISOString().slice(0, 10);
      return {
        id: p.id,
        title: p.title,
        varietyKey: p.varietyKey,
        categoryLabel: p.categoryLabel,
        category: p.categoryLabel,
        price: Number(p.price),
        unit: p.unit,
        qtyAvailable: Number(p.qtyAvailable),
        availableFrom: fromDate,
        availableUntil: untilDate,
        imageUrl: p.imageUrl,
        farmId: farm.uid,
        farmName: farm.farmName,
        createdAt
      };
    });
  }

  window.CROPFLOW_DEMO = {
    farmer: farms[0],
    farms,
    buyer,
    products,
    myFarmTemplate,
    buildLocalSeedProducts,
    defaultFarmImage: FARM_IMAGES[0],
    defaultProductImage: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500"
  };
})();
