/**
 * CropFlow JO — Market Averages Engine (48–72 Hours)
 * يحسب متوسط أسعار السوق لكل صنف (varietyKey) لآخر 48 أو 72 ساعة مع قائمة العروض وأسماء المزارع.
 */
(function () {
  const imagePickCache = {};

  function resolveVarietyMeta(product) {
    const catalog = window.CROPFLOW_VARIETIES;
    const key = product.varietyKey || (catalog && catalog.guessVarietyFromTitle(product.title)?.key) || "";
    const meta = key && catalog ? catalog.findVarietyByKey(key) : null;

    if (meta && meta.key !== "other") {
      return {
        varietyKey: meta.key,
        varietyName: meta.labelAr,
        varietyNameEn: meta.labelEn || meta.labelAr,
        categoryLabel: product.categoryLabel || product.category || meta.category,
        defaultImage: meta.defaultImage
      };
    }

    const fallbackKey =
      key ||
      (catalog && catalog.slugifyCustomVariety(product.title)) ||
      "other";

    return {
      varietyKey: fallbackKey,
      varietyName: String(product.title || "صنف").trim(),
      varietyNameEn: String(product.title || "Variety").trim(),
      categoryLabel: product.categoryLabel || product.category || "أخرى",
      defaultImage:
        (catalog && catalog.getCategoryDefaultImage(product.categoryLabel || product.category)) ||
        (window.CROPFLOW_DEMO && window.CROPFLOW_DEMO.defaultProductImage) ||
        ""
    };
  }

  function pickStableRandomImage(varietyKey, imageUrls, fallback) {
    const unique = [...new Set((imageUrls || []).filter((u) => /^https?:\/\//i.test(u) || /^data:image\//i.test(u)))];
    if (!unique.length) return fallback;
    const cached = imagePickCache[varietyKey];
    if (cached && unique.includes(cached)) return cached;
    const chosen = unique[Math.floor(Math.random() * unique.length)];
    imagePickCache[varietyKey] = chosen;
    return chosen;
  }

  /**
   * Compute market averages per varietyKey within the given windowHours (default 72h).
   */
  function computeMarketAverages(products, windowHours = 72) {
    const nowMs = Date.now();
    const cutoffMs = nowMs - Number(windowHours || 72) * 3600 * 1000;
    const groups = {};

    (products || []).forEach((p) => {
      const price = Number(p.price);
      if (!Number.isFinite(price) || price <= 0) return;

      const createdMs = p.createdAt ? new Date(p.createdAt).getTime() : NaN;
      if (Number.isFinite(createdMs) && createdMs < cutoffMs) return;

      const meta = resolveVarietyMeta(p);
      if (!groups[meta.varietyKey]) {
        groups[meta.varietyKey] = {
          varietyKey: meta.varietyKey,
          varietyName: meta.varietyName,
          varietyNameEn: meta.varietyNameEn,
          categoryLabel: meta.categoryLabel,
          defaultImage: meta.defaultImage,
          prices: [],
          farms: new Set(),
          farmNamesByTime: [],
          units: {},
          images: [],
          offers: [],
          newestMs: 0
        };
      }

      const g = groups[meta.varietyKey];
      g.prices.push(price);
      if (p.farmId) g.farms.add(p.farmId);
      if (p.farmName) {
        g.farmNamesByTime.push({ name: p.farmName, ts: Number.isFinite(createdMs) ? createdMs : 0 });
      }
      const unit = String(p.unit || "كغ").trim();
      g.units[unit] = (g.units[unit] || 0) + 1;
      if (p.imageUrl) g.images.push(p.imageUrl);
      g.offers.push(p);
      if (Number.isFinite(createdMs) && createdMs > g.newestMs) {
        g.newestMs = createdMs;
      }
    });

    const summaries = Object.values(groups).map((g) => {
      const sum = g.prices.reduce((a, b) => a + b, 0);
      const avgPrice = Number((sum / g.prices.length).toFixed(2));
      const minPrice = Number(Math.min(...g.prices).toFixed(2));
      const maxPrice = Number(Math.max(...g.prices).toFixed(2));
      const primaryUnit =
        Object.entries(g.units).sort((a, b) => b[1] - a[1])[0]?.[0] || "كغ";

      // Distinct farm names ordered newest-first
      const sortedFarmNames = g.farmNamesByTime
        .sort((a, b) => b.ts - a.ts)
        .map((x) => x.name);
      const uniqueFarmNames = [...new Set(sortedFarmNames)];

      // Offers ordered newest-first
      const sortedOffers = [...g.offers].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );

      return {
        varietyKey: g.varietyKey,
        varietyName: g.varietyName,
        varietyNameEn: g.varietyNameEn,
        categoryLabel: g.categoryLabel,
        unit: primaryUnit,
        avgPrice,
        minPrice,
        maxPrice,
        offersCount: g.prices.length,
        farmsCount: g.farms.size,
        latestFarmName: uniqueFarmNames[0] || "",
        farmNames: uniqueFarmNames,
        offers: sortedOffers,
        imageUrl: pickStableRandomImage(g.varietyKey, g.images, g.defaultImage),
        updatedAt: new Date(g.newestMs || nowMs).toISOString()
      };
    });

    summaries.sort((a, b) => {
      if (b.farmsCount !== a.farmsCount) return b.farmsCount - a.farmsCount;
      if (b.offersCount !== a.offersCount) return b.offersCount - a.offersCount;
      return a.varietyName.localeCompare(b.varietyName, "ar");
    });

    return summaries;
  }

  function resetImageCache() {
    Object.keys(imagePickCache).forEach((k) => delete imagePickCache[k]);
  }

  function formatRelativeArabicTime(isoStr, lang) {
    const isEn = lang === "en";
    if (!isoStr) return isEn ? "Just now" : "الآن";
    const diffMs = Math.max(0, Date.now() - new Date(isoStr).getTime());
    const mins = Math.floor(diffMs / 60000);
    if (mins < 5) return isEn ? "Just now" : "الآن";
    if (mins < 60) return isEn ? `${mins}m ago` : `منذ ${mins} د`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return isEn ? `${hours}h ago` : `منذ ${hours} س`;
    const days = Math.floor(hours / 24);
    if (isEn) return days === 1 ? "1d ago" : `${days}d ago`;
    return days === 1 ? "منذ يوم" : `منذ ${days} أيام`;
  }

  window.CropFlowMarketAverages = {
    compute: computeMarketAverages,
    resolveVarietyMeta,
    resetImageCache,
    formatRelativeArabicTime
  };
})();
