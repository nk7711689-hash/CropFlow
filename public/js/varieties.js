/**
 * CropFlow JO — Central Jordanian Agricultural Varieties Catalog
 * أشهر الأصناف الزراعية في الأردن (خضار، فواكه، ورقيات، أعشاب) مع فصل أصناف البندورة وخيار "أخرى".
 */
(function () {
  const CATEGORY_IMAGES = {
    خضار: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500",
    فواكه: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500",
    ورقيات: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500",
    أعشاب: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=500",
    أخرى: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500"
  };

  const IMG = {
    tomatoBaladi: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500",
    tomatoTrellis: "https://images.unsplash.com/photo-1553395572-0ef353a212bf?w=500",
    tomatoRainfed: "https://images.unsplash.com/photo-1607863680051-d7a0dbaec74a?w=500",
    tomatoCherry: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500",
    cucumber: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=500",
    potato: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500",
    zucchini: "https://images.unsplash.com/photo-1615485499978-1279c3d6302f?w=500",
    eggplant: "https://upload.wikimedia.org/wikipedia/commons/f/fb/Aubergine.jpg",
    eggplantStriped: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Two_types_of_eggplant.jpg",
    pepper: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500",
    chili: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=500",
    onion: "https://images.unsplash.com/photo-1508747703725-719777637510?w=500",
    garlic: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=500",
    carrot: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500",
    cauliflower: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=500",
    cabbage: "https://images.unsplash.com/photo-1594282486553-05b4d8fbff9f?w=500",
    broccoli: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500",
    okra: "https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?w=500",
    greenBeans: "https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?w=500",
    corn: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=500",
    pumpkin: "https://images.unsplash.com/photo-1570586437263-ab629fccc818?w=500",
    radish: "https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?w=500",
    lemon: "https://images.unsplash.com/photo-1590502593747-42a996133562?w=500",
    orange: "https://images.unsplash.com/photo-1547514701-42782101795e?w=500",
    mandarin: "https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?w=500",
    grapefruit: "https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?w=500",
    strawberry: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500",
    watermelon: "https://images.unsplash.com/photo-1563114773-84221bd6223d?w=500",
    melon: "https://images.unsplash.com/photo-1571575173700-afb9492e6a50?w=500",
    grapes: "https://images.unsplash.com/photo-1659591061983-7332de19b78e?w=500",
    pomegranate: "https://images.unsplash.com/photo-1574709755254-fcd942d09d5a?w=500",
    fig: "https://images.unsplash.com/photo-1601379760883-1bb497c558f0?w=500",
    peach: "https://images.unsplash.com/photo-1629828874514-c1e5103f2150?w=500",
    apple: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500",
    pear: "https://images.unsplash.com/photo-1421167418805-7f170a738eb4?w=500",
    banana: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500",
    dates: "https://images.unsplash.com/photo-1777891258039-970dd7e6e14c?w=500",
    olive: "https://images.unsplash.com/photo-1593001872095-7d5b3868fb1d?w=500",
    avocado: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=500",
    mint: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=500",
    lettuce: "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=500",
    spinach: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500",
    parsley: "https://images.unsplash.com/photo-1535189487909-a262ad10c165?w=500",
    cilantro: "https://images.unsplash.com/photo-1723810315254-e189f1294bff?w=500",
    basil: "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=500",
    thyme: "https://images.unsplash.com/photo-1777043075888-4778667a9ac0?w=500",
    sage: "https://images.unsplash.com/photo-1744044627586-e6ec63c85972?w=500",
    rosemary: "https://images.unsplash.com/photo-1515586000433-45406d8e6662?w=500"
  };

  function v(key, labelAr, labelEn, category, defaultUnit, defaultImage) {
    return {
      key,
      labelAr,
      labelEn,
      category,
      defaultUnit: defaultUnit || "كغ",
      defaultImage: defaultImage || CATEGORY_IMAGES[category] || CATEGORY_IMAGES["أخرى"]
    };
  }

  const VARIETIES = [
    // --- خضار (Vegetables) — Tomato varieties strictly separated ---
    v("tomato_baladi", "بندورة بلدي", "Baladi Tomato", "خضار", "كغ", IMG.tomatoBaladi),
    v("tomato_trellis", "بندورة معلق", "Trellis Tomato", "خضار", "كغ", IMG.tomatoTrellis),
    v("tomato_rainfed", "بندورة بعلية", "Rainfed Tomato", "خضار", "كغ", IMG.tomatoRainfed),
    v("tomato_cherry", "بندورة كرزية", "Cherry Tomato", "خضار", "كغ", IMG.tomatoCherry),
    v("tomato_plum", "بندورة صناعية (روما)", "Roma Tomato", "خضار", "كغ", IMG.tomatoBaladi),

    v("cucumber_baladi", "خيار بلدي", "Baladi Cucumber", "خضار", "كغ", IMG.cucumber),
    v("cucumber_greenhouse", "خيار بيوت بلاستيكية", "Greenhouse Cucumber", "خضار", "كغ", IMG.cucumber),
    v("cucumber_faqqous", "فقوس بلدي", "Armenian Cucumber (Faqqous)", "خضار", "كغ", IMG.cucumber),

    v("potato_spunta", "بطاطا سبونتا", "Spunta Potato", "خضار", "كغ", IMG.potato),
    v("potato_red", "بطاطا حمراء", "Red Potato", "خضار", "كغ", IMG.potato),
    v("potato_baby", "بطاطا صغيرة (بيبي)", "Baby Potato", "خضار", "كغ", IMG.potato),
    v("sweet_potato", "بطاطا حلوة", "Sweet Potato", "خضار", "كغ", IMG.potato),

    v("zucchini_green", "كوسا أخضر", "Green Zucchini", "خضار", "كغ", IMG.zucchini),
    v("zucchini_baladi", "كوسا بلدي", "Baladi Zucchini", "خضار", "كغ", IMG.zucchini),
    v("zucchini_white", "كوسا أبيض", "White Zucchini", "خضار", "كغ", IMG.zucchini),

    v("eggplant_baladi", "باذنجان بلدي", "Baladi Eggplant", "خضار", "كغ", IMG.eggplant),
    v("eggplant_classic", "باذنجان كلاسيك (عجمي)", "Classic Eggplant", "خضار", "كغ", IMG.eggplant),
    v("eggplant_pickling", "باذنجان مكدوس", "Pickling Eggplant", "خضار", "كغ", IMG.eggplant),
    v("eggplant_striped", "باذنجان مخطط", "Striped Eggplant", "خضار", "كغ", IMG.eggplantStriped),

    v("pepper_green", "فلفل حلو أخضر", "Green Bell Pepper", "خضار", "كغ", IMG.pepper),
    v("pepper_red", "فلفل حلو أحمر", "Red Bell Pepper", "خضار", "كغ", IMG.pepper),
    v("pepper_yellow", "فلفل حلو أصفر", "Yellow Bell Pepper", "خضار", "كغ", IMG.pepper),
    v("pepper_hot_green", "فلفل حار أخضر", "Green Chili Pepper", "خضار", "كغ", IMG.chili),
    v("pepper_hot_red", "فلفل حار أحمر", "Red Chili Pepper", "خضار", "كغ", IMG.chili),

    v("onion_dry", "بصل ناشف", "Dry Onion", "خضار", "كغ", IMG.onion),
    v("onion_red", "بصل أحمر", "Red Onion", "خضار", "كغ", IMG.onion),
    v("onion_white", "بصل أبيض", "White Onion", "خضار", "كغ", IMG.onion),
    v("garlic_baladi", "ثوم بلدي", "Baladi Garlic", "خضار", "كغ", IMG.garlic),

    v("carrot", "جزر", "Carrot", "خضار", "كغ", IMG.carrot),
    v("cauliflower", "زهرة (قرنبيط)", "Cauliflower", "خضار", "كغ", IMG.cauliflower),
    v("cabbage_white", "ملفوف أبيض", "White Cabbage", "خضار", "كغ", IMG.cabbage),
    v("cabbage_red", "ملفوف أحمر", "Red Cabbage", "خضار", "كغ", IMG.cabbage),
    v("broccoli", "بروكلي", "Broccoli", "خضار", "كغ", IMG.broccoli),
    v("okra", "بامية", "Okra", "خضار", "كغ", IMG.okra),
    v("green_beans", "فاصولياء خضراء", "Green Beans", "خضار", "كغ", IMG.greenBeans),
    v("broad_beans", "فول أخضر", "Broad Beans (Fava)", "خضار", "كغ", IMG.greenBeans),
    v("peas", "بازيلاء خضراء", "Green Peas", "خضار", "كغ", IMG.greenBeans),
    v("cowpea", "لوبياء خضراء", "Black-eyed Pea (Lubia)", "خضار", "كغ", IMG.greenBeans),
    v("sweet_corn", "ذرة حلوة", "Sweet Corn", "خضار", "حبة", IMG.corn),
    v("pumpkin", "قرع (يقطين)", "Pumpkin", "خضار", "كغ", IMG.pumpkin),
    v("radish_red", "فجل أحمر", "Red Radish", "خضار", "ضمة", IMG.radish),
    v("turnip", "لفت", "Turnip", "خضار", "كغ", IMG.radish),
    v("beetroot", "شمندر", "Beetroot", "خضار", "كغ", IMG.radish),
    v("celery", "كرفس", "Celery", "خضار", "ضمة", IMG.mint),
    v("olive_green", "زيتون أخضر", "Green Olives", "خضار", "كغ", IMG.olive),
    v("olive_black", "زيتون أسود", "Black Olives", "خضار", "كغ", IMG.olive),

    // --- فواكه (Fruits) ---
    v("lemon", "ليمون", "Lemon", "فواكه", "كغ", IMG.lemon),
    v("orange_jaffa", "برتقال يافاوي", "Jaffa Orange", "فواكه", "كغ", IMG.orange),
    v("orange_valencia", "برتقال فالنسيا", "Valencia Orange", "فواكه", "كغ", IMG.orange),
    v("clementine", "كلمنتينا", "Clementine", "فواكه", "كغ", IMG.mandarin),
    v("mandarin", "مندلينا (يوسفي)", "Mandarin", "فواكه", "كغ", IMG.mandarin),
    v("pomelo", "بوملي", "Pomelo", "فواكه", "حبة", IMG.grapefruit),
    v("grapefruit", "جريب فروت", "Grapefruit", "فواكه", "كغ", IMG.grapefruit),
    v("strawberry", "فراولة", "Strawberry", "فواكه", "كغ", IMG.strawberry),
    v("watermelon", "بطيخ", "Watermelon", "فواكه", "كغ", IMG.watermelon),
    v("melon", "شمام", "Melon", "فواكه", "كغ", IMG.melon),
    v("grapes_green", "عنب أخضر", "Green Grapes", "فواكه", "كغ", IMG.grapes),
    v("grapes_red", "عنب أحمر", "Red Grapes", "فواكه", "كغ", IMG.grapes),
    v("grapes_black", "عنب أسود", "Black Grapes", "فواكه", "كغ", IMG.grapes),
    v("pomegranate", "رمان", "Pomegranate", "فواكه", "كغ", IMG.pomegranate),
    v("fig_baladi", "تين بلدي", "Baladi Fig", "فواكه", "كغ", IMG.fig),
    v("peach", "دراق", "Peach", "فواكه", "كغ", IMG.peach),
    v("nectarine", "نكتارين", "Nectarine", "فواكه", "كغ", IMG.peach),
    v("apricot", "مشمش", "Apricot", "فواكه", "كغ", IMG.peach),
    v("plum", "برقوق (خوخ)", "Plum", "فواكه", "كغ", IMG.fig),
    v("apple_red", "تفاح أحمر", "Red Apple", "فواكه", "كغ", IMG.apple),
    v("apple_green", "تفاح أخضر", "Green Apple", "فواكه", "كغ", IMG.apple),
    v("pear", "إجاص (كمثرى)", "Pear", "فواكه", "كغ", IMG.pear),
    v("banana_valley", "موز غوري", "Jordan Valley Banana", "فواكه", "كغ", IMG.banana),
    v("dates_medjool", "تمر مجهول", "Medjool Dates", "فواكه", "كغ", IMG.dates),
    v("avocado", "أفوكادو", "Avocado", "فواكه", "كغ", IMG.avocado),
    v("guava", "جوافة", "Guava", "فواكه", "كغ", IMG.avocado),
    v("loquat", "أسكدنيا", "Loquat", "فواكه", "كغ", IMG.peach),

    // --- ورقيات (Leafy Greens) ---
    v("mint", "نعنع أخضر", "Fresh Mint", "ورقيات", "ضمة", IMG.mint),
    v("parsley", "بقدونس", "Parsley", "ورقيات", "ضمة", IMG.parsley),
    v("cilantro", "كزبرة خضراء", "Cilantro (Coriander)", "ورقيات", "ضمة", IMG.cilantro),
    v("arugula", "جرجير", "Arugula (Rocket)", "ورقيات", "ضمة", IMG.spinach),
    v("lettuce_romaine", "خس روماني", "Romaine Lettuce", "ورقيات", "حبة", IMG.lettuce),
    v("lettuce_iceberg", "خس أمريكي (آيسبرغ)", "Iceberg Lettuce", "ورقيات", "حبة", IMG.lettuce),
    v("spinach", "سبانخ", "Spinach", "ورقيات", "كغ", IMG.spinach),
    v("molokhia", "ملوخية خضراء", "Molokhia", "ورقيات", "كغ", IMG.spinach),
    v("grape_leaves", "ورق عنب (دوالي)", "Grape Leaves", "ورقيات", "كغ", IMG.spinach),
    v("green_onion", "بصل أخضر", "Green Onion", "ورقيات", "ضمة", IMG.lettuce),
    v("chard", "سلق", "Swiss Chard", "ورقيات", "ضمة", IMG.spinach),
    v("dill", "شبت", "Dill", "ورقيات", "ضمة", IMG.mint),
    v("watercress", "بقلة (رجلة)", "Purslane", "ورقيات", "ضمة", IMG.spinach),

    // --- أعشاب (Herbs) ---
    v("thyme_green", "زعتر أخضر", "Fresh Thyme (Zaatar)", "أعشاب", "ضمة", IMG.thyme),
    v("sage", "مريمية", "Sage (Maramiyeh)", "أعشاب", "ضمة", IMG.sage),
    v("basil", "ريحان (حبق)", "Fresh Basil", "أعشاب", "ضمة", IMG.basil),
    v("rosemary", "إكليل الجبل (روزماري)", "Rosemary", "أعشاب", "ضمة", IMG.rosemary),
    v("oregano", "أوريغانو طازج", "Fresh Oregano", "أعشاب", "ضمة", IMG.rosemary),
    v("chamomile", "بابونج", "Chamomile", "أعشاب", "ضمة", IMG.rosemary),
    v("verbena", "مليسا (لويزة)", "Lemon Verbena", "أعشاب", "ضمة", IMG.mint),
    v("chives", "ثوم معمر (تشايفز)", "Chives", "أعشاب", "ضمة", IMG.mint),
    v("tarragon", "طرخون", "Tarragon", "أعشاب", "ضمة", IMG.basil),
    v("bay_leaf", "ورق غار طازج", "Fresh Bay Leaf", "أعشاب", "ضمة", IMG.basil),

    // --- Manual Custom Option ---
    {
      key: "other",
      labelAr: "أخرى (إدخال يدوي)",
      labelEn: "Other (Manual Entry)",
      category: "أخرى",
      defaultUnit: "كغ",
      defaultImage: CATEGORY_IMAGES["أخرى"]
    }
  ];

  function normalizeArabic(text) {
    return String(text || "")
      .trim()
      .toLowerCase()
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/[\u064B-\u065F\u0670]/g, "");
  }

  function findVarietyByKey(key) {
    return VARIETIES.find((item) => item.key === key) || null;
  }

  function searchVarieties(query) {
    const q = normalizeArabic(query);
    if (!q) return VARIETIES;
    const matches = VARIETIES.filter((item) => {
      if (item.key === "other") return false;
      const ar = normalizeArabic(item.labelAr);
      const en = String(item.labelEn || "").toLowerCase();
      const cat = normalizeArabic(item.category);
      return ar.includes(q) || en.includes(q) || cat.includes(q) || item.key.includes(q);
    });
    const other = findVarietyByKey("other");
    return other ? [...matches, other] : matches;
  }

  function slugifyCustomVariety(label) {
    const raw = String(label || "").trim().toLowerCase();
    if (!raw) return "other";
    const ascii = raw
      .replace(/[^a-z0-9\s_-]/g, "")
      .trim()
      .replace(/[\s-]+/g, "_")
      .slice(0, 32);
    if (ascii && ascii.length >= 2) {
      return "custom_" + ascii;
    }
    // Stable short hash for Arabic-only custom names so identical names share the same key
    const norm = normalizeArabic(raw).replace(/\s+/g, " ");
    let hash = 0;
    for (let i = 0; i < norm.length; i++) {
      hash = (hash * 31 + norm.charCodeAt(i)) >>> 0;
    }
    return "custom_" + hash.toString(36);
  }

  function guessVarietyFromTitle(title) {
    const norm = normalizeArabic(title);
    if (!norm) return null;
    // Exact Arabic match first
    const exact = VARIETIES.find(
      (item) => item.key !== "other" && normalizeArabic(item.labelAr) === norm
    );
    if (exact) return exact;
    // Specific tomato subtypes before generic tomato
    if (norm.includes("بندوره")) {
      if (norm.includes("معلق")) return findVarietyByKey("tomato_trellis");
      if (norm.includes("بعلي")) return findVarietyByKey("tomato_rainfed");
      if (norm.includes("كرزي")) return findVarietyByKey("tomato_cherry");
      return findVarietyByKey("tomato_baladi");
    }
    // Partial match fallback
    return (
      VARIETIES.find(
        (item) =>
          item.key !== "other" &&
          (norm.includes(normalizeArabic(item.labelAr)) ||
            normalizeArabic(item.labelAr).includes(norm))
      ) || null
    );
  }

  function getCategoryDefaultImage(category) {
    return CATEGORY_IMAGES[category] || CATEGORY_IMAGES["أخرى"];
  }

  window.CROPFLOW_VARIETIES = {
    list: VARIETIES,
    categories: ["الكل", "خضار", "فواكه", "ورقيات", "أعشاب"],
    normalizeArabic,
    findVarietyByKey,
    searchVarieties,
    slugifyCustomVariety,
    guessVarietyFromTitle,
    getCategoryDefaultImage
  };
})();
