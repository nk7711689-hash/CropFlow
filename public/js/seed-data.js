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

  const crops = [
    { key: "tomato_baladi", title: "بندورة بلدي", category: "خضار", unit: "صندوق", price: 4.5, qty: 95, detail: "حبات حمراء ناضجة من البيوت البلاستيكية" },
    { key: "cucumber_baladi", title: "خيار بلدي", category: "خضار", unit: "كغ", price: 0.48, qty: 320, detail: "خيار طازج بقشرة رقيقة ومناسب للسلطة" },
    { key: "potato_spunta", title: "بطاطا سبونتا", category: "خضار", unit: "كيس", price: 8.5, qty: 42, detail: "بطاطا متماسكة منتقاة ومعبأة بأكياس" },
    { key: "zucchini_green", title: "كوسا خضراء", category: "خضار", unit: "كغ", price: 0.62, qty: 180, detail: "ثمار صغيرة طرية جرى قطافها حديثاً" },
    { key: "eggplant_baladi", title: "باذنجان بلدي", category: "خضار", unit: "كغ", price: 0.55, qty: 145, detail: "باذنجان لامع بقوام متماسك للطبخ" },
    { key: "pepper_green", title: "فلفل حلو أخضر", category: "خضار", unit: "كغ", price: 0.85, qty: 110, detail: "قرون خضراء ممتلئة ومفرزة بعناية" },
    { key: "pepper_hot_green", title: "فلفل حار أخضر", category: "خضار", unit: "كغ", price: 1.1, qty: 68, detail: "فلفل حار طازج بدرجة حرارة واضحة" },
    { key: "onion_dry", title: "بصل ناشف", category: "خضار", unit: "كيس", price: 6.75, qty: 55, detail: "بصل جاف محفوظ جيداً ومناسب للتخزين" },
    { key: "garlic_baladi", title: "ثوم بلدي", category: "خضار", unit: "ربطة", price: 1.4, qty: 76, detail: "رؤوس ثوم بلدي كاملة وقوية الرائحة" },
    { key: "lettuce_romaine", title: "خس روماني", category: "ورقيات", unit: "صندوق", price: 3.25, qty: 38, detail: "أوراق مقرمشة مغسولة ومعبأة للصناديق" },
    { key: "cabbage_white", title: "ملفوف أبيض", category: "خضار", unit: "كغ", price: 0.42, qty: 210, detail: "رؤوس متماسكة بأوراق خارجية سليمة" },
    { key: "cauliflower", title: "زهرة بلدية", category: "خضار", unit: "حبة", price: 0.7, qty: 92, detail: "رؤوس بيضاء نظيفة بأحجام متقاربة" },
    { key: "carrot", title: "جزر طازج", category: "خضار", unit: "كغ", price: 0.58, qty: 160, detail: "جزر مقرمش بلون برتقالي واضح" },
    { key: "lemon", title: "ليمون بلدي", category: "فواكه", unit: "تنكة", price: 7.5, qty: 24, detail: "ليمون عطري كثير العصارة من البساتين" },
    { key: "orange_jaffa", title: "برتقال يافاوي", category: "فواكه", unit: "صندوق", price: 6.25, qty: 31, detail: "برتقال حلو متوازن الطعم ومعبأ للفرز" }
  ];

  const photos = [
    "photo-1421167418805-7f170a738eb4", "photo-1425543103986-22abb7d7e8d2", "photo-1449300079323-02e209d9d3a6", "photo-1459411621453-7b03977f4bfc", "photo-1464965911861-746a04b4bca6", "photo-1508747703725-719777637510",
    "photo-1515586000433-45406d8e6662", "photo-1518977676601-b53f82aba655", "photo-1523049673857-eb18f1d7b578", "photo-1535189487909-a262ad10c165", "photo-1540148426945-6cf22a6b2383", "photo-1540420773420-3366772f4999",
    "photo-1546094096-0df4bcaaa337", "photo-1547514701-42782101795e", "photo-1551754655-cd27e38d2076", "photo-1553395572-0ef353a212bf", "photo-1559181567-c3190ca9959b", "photo-1560806887-1e4cd0b6cbd6",
    "photo-1542838132-92c53300491e", "photo-1563565375-f3fdfdbefa83", "photo-1566385101042-1a0aa0c1268c", "photo-1567375698348-5d9d5ae99de0", "photo-1568584711075-3d021a7c3ca3", "photo-1570586437263-ab629fccc818",
    "photo-1571575173700-afb9492e6a50", "photo-1571771894821-ce9b6c11b08e", "photo-1574709755254-fcd942d09d5a", "photo-1576045057995-568f588f82fb", "photo-1577234286642-fc512a5f8f11", "photo-1579113800032-c38bd7635818",
    "photo-1580052614034-c55d20bfee3b", "photo-1588252303782-cb80119abd6d", "photo-1590502593747-42a996133562", "photo-1592924357228-91a4daadcfea", "photo-1593001872095-7d5b3868fb1d", "photo-1593105544559-ecb03bf76f82",
    "photo-1471193945509-9ad0617afabf", "photo-1598170845058-32b9d6a5da37", "photo-1601004890684-d8cbf643f5f2", "photo-1601379760883-1bb497c558f0", "photo-1607863680051-d7a0dbaec74a", "photo-1610832958506-aa56368176cf",
    "photo-1615485499978-1279c3d6302f", "photo-1618164436241-4473940d1f5c", "photo-1622206151226-18ca2c9ab4a1", "photo-1628556270448-4d4e4148e1b1", "photo-1629828874514-c1e5103f2150", "photo-1659591061983-7332de19b78e",
    "photo-1723810315254-e189f1294bff", "photo-1744044627586-e6ec63c85972", "photo-1765813911862-deaa350a57c3", "photo-1777043075888-4778667a9ac0", "photo-1777891258039-970dd7e6e14c", "photo-1760329894129-1d398f3b6866",
    "photo-1607305387299-a3d9611cd469", "photo-1783328122146-976e968963a1", "photo-1769489023745-5d4effc83b9e", "photo-1582284540020-8acbe03f4924", "photo-1788509815487-1792c92c8719", "photo-1589621316382-008455b857cd",
    "photo-1788509814866-e1ddecfa6f0a", "photo-1691480291894-75229c2bfd44", "photo-1781113160021-6d63ad6d1fc7", "photo-1590165482129-1b8b27698780", "photo-1784043436697-4458ec4097b7", "photo-1617130094141-532436117aa1",
    "photo-1525607551316-4a8e16d1f9ba", "photo-1583119022894-919a68a3d0e3", "photo-1601648764658-cf37e8c89b70", "photo-1585849834908-3481231155e8", "photo-1587049633312-d628ae50a8ae", "photo-1728674342665-156591462f1a",
    "photo-1587735243474-5426387356db", "photo-1640958904159-51ae08bd3412", "photo-1611105637889-3afd7295bdbf", "photo-1693667660375-653320dbebb4", "photo-1652860213441-6622f9fec77f", "photo-1498837167922-ddd27525d352",
    "photo-1582979512210-99b6a53386f9", "photo-1642054016707-ec809a9c5ba0", "photo-1587486937303-32eaa2134b78", "photo-1639428134238-b548770d4b77", "photo-1601477572224-cb15a76f30f4", "photo-1590868309235-ea34bed7bd7f",
    "photo-1633380110125-f6e685676160", "photo-1639427444459-85a1b6ac2d68", "photo-1768672966002-05326f692b6d", "photo-1720287333807-4cec121e7e5c", "photo-1666283149815-e8e2e0df681a", "photo-1682989063450-02ab841d54fb"
  ];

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
    crops.forEach((crop, cropIndex) => {
      const index = farmIndex * crops.length + cropIndex;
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
        description: `${crop.detail}؛ ${farmDescriptions[(farmIndex + cropIndex) % farmDescriptions.length]}.`,
        hoursAgo: (index * 13 + 3) % 70,
        imageUrl: `https://images.unsplash.com/${photos[index]}?auto=format&fit=crop&w=600&q=80`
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
    legacySeedEmails,
    myFarmTemplate: [],
    buildLocalSeedProducts,
    defaultFarmImage: FARM_IMAGE,
    defaultProductImage: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500"
  };
})();
