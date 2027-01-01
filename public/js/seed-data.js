/**
 * CropFlow JO — demo farms and varied Jordanian produce listings.
 */
(function () {
  const FARM_IMAGE = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400";
  const farms = [
    { key: "north_valley", name: "ليان العزام", farmName: "مزرعة السهل الشمالي", phone: "0791234567", authEmail: "farmer@cropflow.demo", email: "farmer@cropflow.demo", location: "الأغوار الشمالية", farmImage: FARM_IMAGE },
    { key: "madaba", name: "سامي الرواحنة", farmName: "خيرات مادبا", phone: "0777890123", authEmail: "0777890123@phone.cropflow.jo", location: "مادبا - ذيبان", farmImage: FARM_IMAGE },
    { key: "jerash", name: "هبة العتوم", farmName: "بساتين جرش الخضراء", phone: "0789012345", authEmail: "0789012345@phone.cropflow.jo", location: "جرش - سوف", farmImage: FARM_IMAGE },
    { key: "irbid", name: "محمود الخصاونة", farmName: "سهول إربد", phone: "0786789012", authEmail: "0786789012@phone.cropflow.jo", location: "إربد - بني كنانة", farmImage: FARM_IMAGE },
    { key: "deir_alla", name: "رائد الشريقي", farmName: "بيارات دير علا", phone: "0792345678", authEmail: "0792345678@phone.cropflow.jo", location: "دير علا - البلقاء", farmImage: FARM_IMAGE },
    { key: "mafraq", name: "نسرين الخوالدة", farmName: "حقول المفرق", phone: "0795678901", authEmail: "0795678901@phone.cropflow.jo", location: "المفرق - رحاب", farmImage: FARM_IMAGE }
  ].map((farm) => ({
    ...farm,
    uid: `demo-farmer-${farm.key}`,
    password: "Crop1234!",
    role: "farmer"
  }));

  const cropKeysByFarm = {
    north_valley: [
      "tomato_baladi", "tomato_trellis", "cucumber_baladi", "cucumber_greenhouse", "potato_spunta",
      "zucchini_green", "eggplant_baladi", "pepper_green", "pepper_hot_green", "onion_dry",
      "garlic_baladi", "okra", "green_beans", "watermelon", "banana_valley"
    ],
    madaba: [
      "tomato_rainfed", "potato_red", "zucchini_baladi", "eggplant_classic", "pepper_red",
      "onion_red", "carrot", "cauliflower", "cabbage_white", "olive_green",
      "fig_baladi", "peach", "apple_red", "thyme_green", "parsley"
    ],
    jerash: [
      "tomato_cherry", "cucumber_faqqous", "potato_baby", "zucchini_white", "eggplant_striped",
      "pepper_yellow", "peas", "pumpkin", "olive_black", "grapes_green",
      "pomegranate", "apple_green", "strawberry", "mint", "sage"
    ],
    irbid: [
      "tomato_plum", "sweet_potato", "pepper_hot_red", "onion_white", "broad_beans",
      "cowpea", "broccoli", "radish_red", "turnip", "grapes_red",
      "pear", "plum", "lettuce_romaine", "spinach", "oregano"
    ],
    deir_alla: [
      "lemon", "orange_jaffa", "orange_valencia", "clementine", "mandarin",
      "pomelo", "grapefruit", "melon", "celery", "beetroot",
      "molokhia", "grape_leaves", "green_onion", "chard", "dill"
    ],
    mafraq: [
      "eggplant_pickling", "cabbage_red", "sweet_corn", "grapes_black", "nectarine",
      "apricot", "dates_medjool", "avocado", "guava", "loquat",
      "cilantro", "arugula", "lettuce_iceberg", "basil", "rosemary"
    ]
  };

  const cropKeys = Object.values(cropKeysByFarm).flat();
  if (cropKeys.length !== 90 || new Set(cropKeys).size !== 90) {
    throw new Error("يجب أن تحتوي بيانات البذور على 90 صنفاً مختلفاً.");
  }

  const unitOverrides = {
    tomato_baladi: "صندوق",
    potato_spunta: "كيس",
    potato_red: "كيس",
    onion_dry: "كيس",
    garlic_baladi: "ربطة",
    lemon: "تنكة",
    orange_jaffa: "صندوق",
    strawberry: "صندوق"
  };
  const priceRanges = {
    "خضار": { min: 0.38, span: 1.55 },
    "فواكه": { min: 0.75, span: 3.15 },
    "ورقيات": { min: 0.45, span: 1.1 },
    "أعشاب": { min: 0.35, span: 0.9 }
  };
  const descriptionDetails = {
    "خضار": [
      "قطاف اليوم بحبات متماسكة ومناسبة للطبخ",
      "ثمار منتقاة بعناية وبأحجام متقاربة",
      "محصول طازج من الحقل بعد فرز يدوي",
      "مناسب للسلطات والطبخ اليومي"
    ],
    "فواكه": [
      "ثمار ناضجة بطعم متوازن وجاهزة للأكل",
      "قطاف موسمي من البستان وفرز يدوي",
      "حبات طازجة محفوظة بعناية بعد القطاف",
      "جودة طيبة وحجم مناسب للتقديم والعصير"
    ],
    "ورقيات": [
      "أوراق طرية ونضرة جرى قطافها صباحاً",
      "محصول أخضر طازج ومنتقى بعناية",
      "أوراق نظيفة ومناسبة للسلطات والطبخ",
      "قطاف يومي من الحقل مع فرز الأوراق"
    ],
    "أعشاب": [
      "أوراق عطرية مقطوفة صباحاً",
      "حزمة طازجة برائحة واضحة ونكهة غنية",
      "محصول عطري نظيف ومفرز يدوياً",
      "طازج من الحقل وجاهز للاستخدام"
    ]
  };
  const cropDetailsByKey = new Map();
  const categoryIndexes = {};
  cropKeys.forEach((key, index) => {
    const variety = window.CROPFLOW_VARIETIES.findVarietyByKey(key);
    if (!variety) throw new Error(`صنف غير موجود في كتالوج المحاصيل: ${key}`);
    const category = variety.category;
    const categoryIndex = categoryIndexes[category] || 0;
    categoryIndexes[category] = categoryIndex + 1;
    const range = priceRanges[category] || priceRanges["خضار"];
    const unit = unitOverrides[key] || variety.defaultUnit || "كغ";
    let price = range.min + ((categoryIndex * 7) % 19) / 18 * range.span;
    if (unit === "صندوق") price = 4.25 + (index % 9) * 0.55;
    else if (unit === "كيس") price = 5.5 + (index % 7) * 0.9;
    else if (unit === "تنكة") price = 6.5 + (index % 7) * 0.8;
    else if (unit === "ضمة" || unit === "ربطة") price = 0.3 + (index % 8) * 0.11;
    else if (unit === "حبة") price = 0.35 + (index % 6) * 0.2;
    const quantityRanges = {
      "صندوق": [18, 48],
      "كيس": [24, 44],
      "تنكة": [12, 25],
      "ضمة": [30, 70],
      "ربطة": [30, 70],
      "حبة": [24, 60],
      "كغ": [70, 260]
    };
    const quantityRange = quantityRanges[unit] || quantityRanges["كغ"];
    cropDetailsByKey.set(key, {
      key,
      title: variety.labelAr,
      category,
      unit,
      price: Number(price.toFixed(2)),
      qty: quantityRange[0] + ((index * 17) % quantityRange[1]),
      detail: descriptionDetails[category][categoryIndex % descriptionDetails[category].length]
    });
  });

  const farmDescriptions = [
    "قطاف صباحي وفرز يدوي من أرضنا",
    "محصول الموسم محفوظ بعناية بعد القطاف",
    "إنتاج طازج من تربة المنطقة ومياهها",
    "عبوات مرتبة وجاهزة للاستلام من المزرعة",
    "ثمار مختارة بعناية من الحقل لهذا الأسبوع",
    "جودة طازجة وفرز يومي قبل التسليم"
  ];

  const categoryImageFallbacks = new Map([
    ["خضار", "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500"],
    ["فواكه", "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500"],
    ["ورقيات", "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500"],
    ["أعشاب", "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=500"]
  ]);
  const cropImageGroups = [
    { keys: ["tomato_baladi", "tomato_plum"], imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500" },
    { keys: ["tomato_trellis"], imageUrl: "https://images.unsplash.com/photo-1553395572-0ef353a212bf?w=500" },
    { keys: ["tomato_rainfed"], imageUrl: "https://images.unsplash.com/photo-1607863680051-d7a0dbaec74a?w=500" },
    { keys: ["tomato_cherry"], imageUrl: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500" },
    { keys: ["cucumber_baladi", "cucumber_greenhouse", "cucumber_faqqous"], imageUrl: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=500" },
    { keys: ["potato_spunta", "potato_red", "potato_baby", "sweet_potato"], imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500" },
    { keys: ["zucchini_green", "zucchini_baladi", "zucchini_white"], imageUrl: "https://images.unsplash.com/photo-1615485499978-1279c3d6302f?w=500" },
    { keys: ["eggplant_baladi", "eggplant_classic", "eggplant_pickling"], imageUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fb/Aubergine.jpg" },
    { keys: ["eggplant_striped"], imageUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Two_types_of_eggplant.jpg" },
    { keys: ["pepper_green", "pepper_red", "pepper_yellow"], imageUrl: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500" },
    { keys: ["pepper_hot_green", "pepper_hot_red"], imageUrl: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=500" },
    { keys: ["onion_dry", "onion_red", "onion_white"], imageUrl: "https://images.unsplash.com/photo-1508747703725-719777637510?w=500" },
    { keys: ["garlic_baladi"], imageUrl: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=500" },
    { keys: ["carrot"], imageUrl: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500" },
    { keys: ["cauliflower"], imageUrl: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=500" },
    { keys: ["cabbage_white", "cabbage_red", "celery"], imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500" },
    { keys: ["broccoli"], imageUrl: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500" },
    { keys: ["okra"], imageUrl: "https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?w=500" },
    { keys: ["green_beans", "peas", "broad_beans", "cowpea"], imageUrl: "https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?w=500" },
    { keys: ["radish_red", "turnip", "beetroot"], imageUrl: "https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?w=500" },
    { keys: ["pumpkin"], imageUrl: "https://images.unsplash.com/photo-1570586437263-ab629fccc818?w=500" },
    { keys: ["sweet_corn"], imageUrl: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=500" },
    { keys: ["olive_green", "olive_black"], imageUrl: "https://images.unsplash.com/photo-1593001872095-7d5b3868fb1d?w=500" },
    { keys: ["lemon"], imageUrl: "https://images.unsplash.com/photo-1590502593747-42a996133562?w=500" },
    { keys: ["orange_jaffa", "orange_valencia"], imageUrl: "https://images.unsplash.com/photo-1547514701-42782101795e?w=500" },
    { keys: ["clementine", "mandarin"], imageUrl: "https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?w=500" },
    { keys: ["pomelo", "grapefruit"], imageUrl: "https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?w=500" },
    { keys: ["strawberry"], imageUrl: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500" },
    { keys: ["watermelon", "plum", "guava"], imageUrl: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500" },
    { keys: ["melon"], imageUrl: "https://images.unsplash.com/photo-1571575173700-afb9492e6a50?w=500" },
    { keys: ["grapes_green", "grapes_red", "grapes_black"], imageUrl: "https://images.unsplash.com/photo-1659591061983-7332de19b78e?w=500" },
    { keys: ["pomegranate"], imageUrl: "https://images.unsplash.com/photo-1574709755254-fcd942d09d5a?w=500" },
    { keys: ["fig_baladi"], imageUrl: "https://images.unsplash.com/photo-1601379760883-1bb497c558f0?w=500" },
    { keys: ["peach", "nectarine", "apricot", "loquat"], imageUrl: "https://images.unsplash.com/photo-1629828874514-c1e5103f2150?w=500" },
    { keys: ["apple_red", "apple_green"], imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500" },
    { keys: ["pear"], imageUrl: "https://images.unsplash.com/photo-1421167418805-7f170a738eb4?w=500" },
    { keys: ["banana_valley"], imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500" },
    { keys: ["dates_medjool"], imageUrl: "https://images.unsplash.com/photo-1777891258039-970dd7e6e14c?w=500" },
    { keys: ["avocado"], imageUrl: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=500" },
    { keys: ["mint", "dill"], imageUrl: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=500" },
    { keys: ["parsley"], imageUrl: "https://images.unsplash.com/photo-1535189487909-a262ad10c165?w=500" },
    { keys: ["cilantro"], imageUrl: "https://images.unsplash.com/photo-1723810315254-e189f1294bff?w=500" },
    { keys: ["arugula", "spinach", "molokhia", "grape_leaves", "chard"], imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500" },
    { keys: ["lettuce_romaine", "lettuce_iceberg", "green_onion"], imageUrl: "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=500" },
    { keys: ["thyme_green"], imageUrl: "https://images.unsplash.com/photo-1777043075888-4778667a9ac0?w=500" },
    { keys: ["sage"], imageUrl: "https://images.unsplash.com/photo-1744044627586-e6ec63c85972?w=500" },
    { keys: ["basil"], imageUrl: "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=500" },
    { keys: ["oregano", "rosemary"], imageUrl: "https://images.unsplash.com/photo-1515586000433-45406d8e6662?w=500" }
  ];
  const imageByCropKey = new Map();
  cropImageGroups.forEach(({ keys, imageUrl }) => {
    keys.forEach((key) => {
      if (imageByCropKey.has(key)) throw new Error(`تعيين صورة مكرر للصنف: ${key}`);
      imageByCropKey.set(key, imageUrl);
    });
  });
  cropKeys.forEach((key) => {
    if (!imageByCropKey.has(key)) {
      const variety = window.CROPFLOW_VARIETIES.findVarietyByKey(key);
      const categoryImage = variety && categoryImageFallbacks.get(variety.category);
      if (!categoryImage) throw new Error(`تعذر تخصيص صورة مناسبة للفئة: ${key}`);
      imageByCropKey.set(key, categoryImage);
    }
  });

  const products = [];
  farms.forEach((farm, farmIndex) => {
    cropKeysByFarm[farm.key].forEach((cropKey, cropIndex) => {
      const crop = cropDetailsByKey.get(cropKey);
      const index = farmIndex * 15 + cropIndex;
      const price = Number((crop.price * (0.9 + ((farmIndex * 7 + cropIndex * 3) % 17) / 100)).toFixed(2));
      products.push({
        id: `seed-prod-${String(index + 1).padStart(3, "0")}`,
        farmKey: farm.key,
        varietyKey: crop.key,
        title: crop.title,
        categoryLabel: crop.category,
        category: crop.category,
        price,
        unit: crop.unit,
        qtyAvailable: crop.qty + farmIndex * 11 + (cropIndex % 4) * 7,
        description: `${crop.title}: ${crop.detail}؛ ${farmDescriptions[(farmIndex + cropIndex) % farmDescriptions.length]}.`,
        hoursAgo: (index * 13 + 3) % 70,
        imageUrl: imageByCropKey.get(cropKey)
      });
    });
  });

  const legacySeedEmails = [
    "farmer@cropflow.demo",
    "0792345678@phone.cropflow.jo",
    "0783456789@phone.cropflow.jo",
    "0774567890@phone.cropflow.jo",
    "0795678901@phone.cropflow.jo",
    "0786789012@phone.cropflow.jo",
    "0777890123@phone.cropflow.jo",
    "0798901234@phone.cropflow.jo",
    "0789012345@phone.cropflow.jo",
    "0770123456@phone.cropflow.jo",
    "buyer@cropflow.demo"
  ];

  function buildLocalSeedProducts() {
    const nowMs = Date.now();
    const farmByKey = Object.fromEntries(farms.map((farm) => [farm.key, farm]));
    return products.map((product) => {
      const farm = farmByKey[product.farmKey];
      const createdAt = new Date(nowMs - product.hoursAgo * 3600000).toISOString();
      return {
        ...product,
        availableFrom: new Date(nowMs - Math.max(24, product.hoursAgo) * 3600000).toISOString().slice(0, 10),
        availableUntil: new Date(nowMs + 18 * 86400000).toISOString().slice(0, 10),
        farmId: farm.uid,
        farmName: farm.farmName,
        createdAt
      };
    });
  }

  window.CROPFLOW_DEMO = {
    farmer: farms[0],
    farms,
    buyer: null,
    products,
    cropImageMap: imageByCropKey,
    legacySeedEmails,
    myFarmTemplate: [],
    buildLocalSeedProducts,
    defaultFarmImage: FARM_IMAGE,
    defaultProductImage: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500"
  };
})();
