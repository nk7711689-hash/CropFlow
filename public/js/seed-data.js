/**
 * CropFlow JO — demo farms and core Jordanian produce listings.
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

  const cropDetailsByKey = new Map([
    ["tomato_baladi", { title: "بندورة", category: "خضار", unit: "كغ", basePrice: 0.78, detail: "قطاف طازج مناسب للسلطات والطبخ" }],
    ["orange_jaffa", { title: "برتقال", category: "فواكه", unit: "كغ", basePrice: 0.68, detail: "ثمار ناضجة طازجة للعصير والتناول" }],
    ["cucumber_baladi", { title: "خيار", category: "خضار", unit: "كغ", basePrice: 0.52, detail: "ثمار خضراء مقرمشة من قطاف اليوم" }],
    ["arugula", { title: "جرجير", category: "ورقيات", unit: "ضمة", basePrice: 0.35, detail: "أوراق جرجير نضرة مقطوفة صباحاً" }],
    ["apple_red", { title: "تفاح أحمر", category: "فواكه", unit: "كغ", basePrice: 1.25, detail: "ثمار تفاح أحمر مقرمشة ومنتقاة" }],
    ["apple_green", { title: "تفاح أخضر", category: "فواكه", unit: "كغ", basePrice: 1.3, detail: "ثمار تفاح أخضر طازجة بطعم منعش" }],
    ["banana_valley", { title: "موز", category: "فواكه", unit: "كغ", basePrice: 0.9, detail: "موز ناضج من مزارع الأغوار" }],
    ["potato_spunta", { title: "بطاطا", category: "خضار", unit: "كغ", basePrice: 0.48, detail: "حبات بطاطا متماسكة مناسبة للطبخ" }],
    ["eggplant_baladi", { title: "باذنجان", category: "خضار", unit: "كغ", basePrice: 0.65, detail: "ثمار باذنجان طازجة بفرز يدوي" }]
  ]);
  const cropKeys = [...cropDetailsByKey.keys()];

  const cropImageMap = new Map([
    ["tomato_baladi", "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500"],
    ["orange_jaffa", "https://images.unsplash.com/photo-1547514701-42782101795e?w=500"],
    ["cucumber_baladi", "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=500"],
    ["arugula", "https://images.unsplash.com/photo-1784800973189-f5007969c947?w=500"],
    ["apple_red", "https://images.unsplash.com/photo-1630563451961-ac2ff27616ab?w=500"],
    ["apple_green", "https://images.unsplash.com/photo-1678942946279-c83e37f32304?w=500"],
    ["banana_valley", "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500"],
    ["potato_spunta", "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500"],
    ["eggplant_baladi", "https://images.unsplash.com/photo-1528826007177-f38517ce9a8a?w=500"]
  ]);
  if (
    cropImageMap.size !== cropKeys.length ||
    cropKeys.some((key) => !cropImageMap.has(key)) ||
    new Set(cropImageMap.values()).size !== cropImageMap.size
  ) {
    throw new Error("يجب تخصيص رابط صورة فريد ومطابق لكل صنف أساسي.");
  }

  const cropKeysByFarm = Object.fromEntries(farms.map((farm, farmIndex) => [
    farm.key,
    Array.from({ length: 15 }, (_, cropIndex) => cropKeys[(farmIndex * 15 + cropIndex) % cropKeys.length])
  ]));
  const farmDescriptions = [
    "قطاف صباحي وفرز يدوي من أرضنا",
    "محصول الموسم محفوظ بعناية بعد القطاف",
    "إنتاج طازج من تربة المنطقة ومياهها",
    "عبوات مرتبة وجاهزة للاستلام من المزرعة",
    "ثمار مختارة بعناية من الحقل لهذا الأسبوع",
    "جودة طازجة وفرز يومي قبل التسليم"
  ];

  const products = [];
  farms.forEach((farm, farmIndex) => {
    cropKeysByFarm[farm.key].forEach((cropKey, cropIndex) => {
      const index = farmIndex * 15 + cropIndex;
      const crop = cropDetailsByKey.get(cropKey);
      const priceFactor = 0.9 + ((farmIndex * 7 + cropIndex * 3) % 17) / 100;
      products.push({
        id: `seed-prod-${String(index + 1).padStart(3, "0")}`,
        farmKey: farm.key,
        varietyKey: cropKey,
        title: crop.title,
        categoryLabel: crop.category,
        category: crop.category,
        price: Number((crop.basePrice * priceFactor).toFixed(2)),
        unit: crop.unit,
        qtyAvailable: crop.unit === "ضمة"
          ? 25 + ((index * 7) % 46)
          : 80 + ((index * 17) % 181),
        description: `${crop.title}: ${crop.detail}؛ ${farmDescriptions[(farmIndex + cropIndex) % farmDescriptions.length]}.`,
        hoursAgo: (index * 13 + 3) % 48,
        imageUrl: cropImageMap.get(cropKey)
      });
    });
  });
  if (
    products.length !== 90 ||
    farms.some((farm) => products.filter((product) => product.farmKey === farm.key).length !== 15) ||
    new Set(products.map((product) => product.varietyKey)).size !== 9 ||
    products.some((product) => product.imageUrl !== cropImageMap.get(product.varietyKey))
  ) {
    throw new Error("يجب أن تتكون بيانات البذور من 90 عرضاً للأصناف التسعة بصورها المطابقة.");
  }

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
    cropImageMap,
    legacySeedEmails,
    myFarmTemplate: [],
    buildLocalSeedProducts,
    defaultFarmImage: FARM_IMAGE,
    defaultProductImage: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500"
  };
})();
