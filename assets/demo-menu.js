/* بيانات البراند التجريبي في الديمو.
   ده براند وهمي مخصوص لصفحة الشركة — مش محل حقيقي. */
window.DEMO_SHOP = {
  id: "haret-burger",
  name: "حارة برجر",
  tagline: "برجر على الفحم · المهندسين، الجيزة",
  cover: "assets/food/cover.jpg",
  currency: "ج.م",
  hours: "من 12 الظهر لـ 2 بالليل",
  deliveryMinutes: "35–45 دقيقة",
  pickupMinutes: "15–20 دقيقة",
  minOrder: 60,
  modes: ["delivery", "pickup"],

  zones: [
    { id: "gam3a",    name: "شارع جامعة الدول", fee: 15 },
    { id: "lebanon",  name: "ميدان لبنان",      fee: 20 },
    { id: "shahab",   name: "شهاب",             fee: 20 },
    { id: "mostafa",  name: "مصطفى محمود",      fee: 25 },
    { id: "agouza",   name: "العجوزة",          fee: 25 },
    { id: "dokki",    name: "الدقي",            fee: 30 }
  ],

  categories: [
    { id: "burger",  name: "برجر" },
    { id: "chicken", name: "تشيكن" },
    { id: "combo",   name: "كومبو" },
    { id: "sides",   name: "سايدز" },
    { id: "drinks",  name: "مشروبات" },
    { id: "sweet",   name: "حلو" }
  ],

  items: [
    { id: "classic", cat: "burger", name: "كلاسيك برجر", desc: "لحمة 120 جم على الفحم، خس وطماطم ومخلل وصوص المحل", price: 130, img: "assets/food/classic.jpg",
      sizes: [{ id: "single", name: "ساندوتش", delta: 0 }, { id: "double", name: "دبل لحمة", delta: 55 }],
      extras: [{ id: "cheese", name: "جبنة شيدر", delta: 15 }, { id: "bacon", name: "بيكون", delta: 25 }] },

    { id: "doublecheese", cat: "burger", name: "دوبل شيز", desc: "دبل لحمة، شيدر سايح، وصوص بارد", price: 185, img: "assets/food/double.jpg", tag: "الأكثر طلبًا",
      sizes: [{ id: "single", name: "ساندوتش", delta: 0 }, { id: "triple", name: "تريبل لحمة", delta: 60 }],
      extras: [{ id: "cheese", name: "جبنة زيادة", delta: 15 }, { id: "bacon", name: "بيكون", delta: 25 }, { id: "jalapeno", name: "هالبينو", delta: 8 }] },

    { id: "bacon", cat: "burger", name: "بيف بيكون", desc: "لحمة، بيكون مقرمش، شيدر، وبصل مكرمل", price: 175, img: "assets/food/bacon.jpg",
      sizes: [{ id: "single", name: "ساندوتش", delta: 0 }, { id: "double", name: "دبل لحمة", delta: 55 }],
      extras: [{ id: "cheese", name: "جبنة شيدر", delta: 15 }, { id: "egg", name: "بيضة", delta: 12 }] },

    { id: "spicy", cat: "burger", name: "برجر حار", desc: "شطة حمراء، هالبينو، وجبنة أمريكي", price: 160, img: "assets/food/spicy.jpg",
      sizes: [{ id: "single", name: "ساندوتش", delta: 0 }, { id: "double", name: "دبل لحمة", delta: 55 }],
      extras: [{ id: "cheese", name: "جبنة شيدر", delta: 15 }, { id: "sauce", name: "صوص حار زيادة", delta: 8 }] },

    { id: "smash", cat: "burger", name: "سماش برجر", desc: "قطعتين سماش رقيقة وجبنة أمريكي وصوص خاص", price: 145, img: "assets/food/smash.jpg",
      sizes: [{ id: "single", name: "ساندوتش", delta: 0 }, { id: "double", name: "دبل", delta: 50 }],
      extras: [{ id: "cheese", name: "جبنة زيادة", delta: 15 }] },

    { id: "crunchy", cat: "chicken", name: "كرانشي تشيكن", desc: "تشيكن مقرمش، رانش، وخس", price: 145, img: "assets/food/crunchy.jpg",
      sizes: [{ id: "single", name: "ساندوتش", delta: 0 }, { id: "double", name: "قطعتين تشيكن", delta: 45 }],
      extras: [{ id: "cheese", name: "جبنة شيدر", delta: 15 }, { id: "ranch", name: "رانش زيادة", delta: 10 }] },

    { id: "crispy", cat: "chicken", name: "سبايسي تشيكن", desc: "تشيكن حار، مخلل، وصوص حار", price: 150, img: "assets/food/crispy.jpg",
      sizes: [{ id: "single", name: "ساندوتش", delta: 0 }, { id: "double", name: "قطعتين تشيكن", delta: 45 }],
      extras: [{ id: "cheese", name: "جبنة شيدر", delta: 15 }, { id: "jalapeno", name: "هالبينو", delta: 8 }] },

    { id: "wings", cat: "chicken", name: "وينجز 6 قطع", desc: "بالباربكيو أو حار — اختار النوع في الملاحظات", price: 120, img: "assets/food/wings.jpg",
      sizes: [{ id: "6", name: "6 قطع", delta: 0 }, { id: "12", name: "12 قطعة", delta: 95 }],
      extras: [{ id: "ranch", name: "صوص رانش", delta: 10 }] },

    { id: "combo", cat: "combo", name: "كومبو كلاسيك", desc: "كلاسيك برجر + بطاطس وسط + مشروب", price: 190, img: "assets/food/combo.jpg", tag: "توفير 30 ج.م",
      sizes: [{ id: "single", name: "كومبو عادي", delta: 0 }, { id: "double", name: "كومبو بدبل لحمة", delta: 55 }],
      extras: [{ id: "cheese", name: "جبنة شيدر", delta: 15 }] },

    { id: "fries", cat: "sides", name: "بطاطس", desc: "مقرمشة ومملحة على قد ما تحب", price: 45, img: "assets/food/fries.jpg",
      sizes: [{ id: "m", name: "وسط", delta: 0 }, { id: "l", name: "كبير", delta: 20 }],
      extras: [{ id: "cheese", name: "جبنة شيدر سايحة", delta: 20 }] },

    { id: "rings", cat: "sides", name: "حلقات بصل", desc: "8 قطع مقرمشة", price: 55, img: "assets/food/rings.jpg",
      sizes: [], extras: [] },

    { id: "cola", cat: "drinks", name: "كولا", desc: "باردة", price: 25, img: "assets/food/cola.jpg",
      sizes: [{ id: "reg", name: "عادي", delta: 0 }, { id: "big", name: "كبير", delta: 10 }],
      extras: [] },

    { id: "shake", cat: "drinks", name: "ميلك شيك شوكولاتة", desc: "بالآيس كريم والكريمة", price: 55, img: "assets/food/shake.jpg",
      sizes: [{ id: "reg", name: "وسط", delta: 0 }, { id: "big", name: "كبير", delta: 15 }],
      extras: [] },

    { id: "brownie", cat: "sweet", name: "براوني", desc: "قطعة براوني شوكولاتة دافية", price: 45, img: "assets/food/brownie.jpg",
      sizes: [], extras: [] }
  ]
};
