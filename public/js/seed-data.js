/**
 * CropFlow — Demo Accounts & Seed Data
 * Matches the exact Firestore schema requested for users & products.
 */
window.CROPFLOW_DEMO = {
  farmer: {
    uid: "demo-farmer-wadi-001",
    name: "مزرعة الوادي الأخضر",
    email: "farmer@cropflow.demo",
    password: "Crop1234!",
    role: "farmer",
    phone: "0791234567",
    farmName: "مزرعة الوادي الأخضر",
    location: "الأغوار الشمالية",
    farmImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400"
  },
  buyer: {
    uid: "demo-buyer-reef-001",
    name: "مطعم الريف الطازج",
    email: "buyer@cropflow.demo",
    password: "Crop1234!",
    role: "buyer",
    phone: "0789876543"
  },
  // All 6 demo crops are linked to the Green Valley Farm (مزرعة الوادي الأخضر)
  products: [
    {
      id: "demo-prod-1",
      title: "بندورة بلدية",
      category: "خضار",
      price: 0.45,
      unit: "كغ",
      qtyAvailable: 500,
      availableFrom: "2026-12-20",
      availableUntil: "2027-01-10",
      imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500"
    },
    {
      id: "demo-prod-2",
      title: "بندورة كرزية",
      category: "خضار",
      price: 0.85,
      unit: "كغ",
      qtyAvailable: 180,
      availableFrom: "2026-12-22",
      availableUntil: "2027-01-05",
      imageUrl: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=500"
    },
    {
      id: "demo-prod-3",
      title: "خيار بيتي",
      category: "خضار",
      price: 0.50,
      unit: "كغ",
      qtyAvailable: 350,
      availableFrom: "2026-12-21",
      availableUntil: "2027-01-15",
      imageUrl: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=500"
    },
    {
      id: "demo-prod-4",
      title: "ليمون طازج",
      category: "فواكه",
      price: 0.70,
      unit: "كغ",
      qtyAvailable: 400,
      availableFrom: "2026-12-18",
      availableUntil: "2027-02-01",
      imageUrl: "https://images.unsplash.com/photo-1590502593747-42a996133562?w=500"
    },
    {
      id: "demo-prod-5",
      title: "نعنع أخضر",
      category: "ورقيات",
      price: 0.25,
      unit: "ضمة",
      qtyAvailable: 600,
      availableFrom: "2026-12-24",
      availableUntil: "2027-01-02",
      imageUrl: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=500"
    },
    {
      id: "demo-prod-6",
      title: "برتقال يافاوي",
      category: "فواكه",
      price: 0.65,
      unit: "كغ",
      qtyAvailable: 750,
      availableFrom: "2026-12-19",
      availableUntil: "2027-02-10",
      imageUrl: "https://images.unsplash.com/photo-1547514701-42782101795e?w=500"
    }
  ],
  defaultFarmImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400",
  defaultProductImage: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500"
};
