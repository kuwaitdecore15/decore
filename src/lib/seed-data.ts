import type {
  GalleryCategoryData,
  HomepageContentMap,
  ProjectData,
  SeoData,
  ServiceData,
} from "./content-types";

/**
 * Canonical bilingual content — used by prisma/seed.ts to populate the DB and
 * by src/lib/data.ts as a graceful fallback when the database is unreachable.
 * All imagery references locally bundled placeholder art (/images/…).
 */

const img = (name: string) => `/images/${name}.png`;

export const seedServices: ServiceData[] = [
  {
    slug: "gypsum-ceiling",
    titleEn: "Gypsum Ceiling",
    titleAr: "أسقف جبسية",
    descEn:
      "Sculpted multi-level gypsum ceilings with hidden coves, recessed lighting channels and hand-finished cornices — engineered for perfect leveling and crack-free longevity in Kuwait's climate.",
    descAr:
      "أسقف جبسية متعددة المستويات منحوتة بعناية، مع تجاويف مخفية وقنوات إضاءة غائرة وكرانيش مُشطّبة يدوياً — مصممة باستواء مثالي ومتانة خالية من التشققات تناسب مناخ الكويت.",
    imageUrl: img("service-gypsum-ceiling"),
    sortOrder: 1,
  },
  {
    slug: "tv-wall-designs",
    titleEn: "TV Wall Designs",
    titleAr: "جدران تلفزيون",
    descEn:
      "Statement TV walls that blend gypsum relief, wood cladding, marble accents and ambient backlighting into a single focal composition — cabling fully concealed, sound and ventilation planned in.",
    descAr:
      "جدران تلفزيون مميزة تمزج بين نقوش الجبس وتكسية الخشب ولمسات الرخام والإضاءة الخلفية المحيطة في تكوين بصري واحد — مع إخفاء كامل للكابلات وتخطيط مسبق للصوت والتهوية.",
    imageUrl: img("service-tv-wall"),
    sortOrder: 2,
  },
  {
    slug: "decorative-walls",
    titleEn: "Decorative Walls",
    titleAr: "جدران ديكورية",
    descEn:
      "3D gypsum panels, carved arabesque reliefs and geometric feature walls that turn flat surfaces into architecture — finished in premium paints, microcement or gold-leaf detailing.",
    descAr:
      "ألواح جبسية ثلاثية الأبعاد ونقوش أرابيسك محفورة وجدران هندسية مميزة تحوّل الأسطح المسطحة إلى عمارة — بتشطيبات دهانات فاخرة أو ميكروسمنت أو تفاصيل من ورق الذهب.",
    imageUrl: img("service-decorative-walls"),
    sortOrder: 3,
  },
  {
    slug: "office-decoration",
    titleEn: "Office Decoration",
    titleAr: "ديكور مكاتب",
    descEn:
      "Boardrooms, receptions and open-plan ceilings that carry your brand identity — acoustic-rated gypsum systems, integrated HVAC slots and clean linear lighting for productive workspaces.",
    descAr:
      "قاعات اجتماعات واستقبالات وأسقف مكاتب مفتوحة تحمل هوية علامتك التجارية — أنظمة جبسية معتمدة للعزل الصوتي وفتحات تكييف مدمجة وإضاءة خطية نظيفة لبيئة عمل منتجة.",
    imageUrl: img("service-office"),
    sortOrder: 4,
  },
  {
    slug: "villa-decoration",
    titleEn: "Villa Decoration",
    titleAr: "ديكور فلل",
    descEn:
      "Complete villa fit-outs from majlis to master suite — classical cornices or contemporary minimalism, executed room by room with a dedicated site manager and daily photo updates.",
    descAr:
      "تشطيب فلل كامل من المجلس إلى الجناح الرئيسي — كرانيش كلاسيكية أو بساطة عصرية، يُنفَّذ غرفة غرفة بإشراف مدير موقع مخصص وتحديثات مصورة يومية.",
    imageUrl: img("service-villa"),
    sortOrder: 5,
  },
  {
    slug: "commercial-projects",
    titleEn: "Commercial Projects",
    titleAr: "مشاريع تجارية",
    descEn:
      "Restaurants, boutiques, clinics and showrooms delivered to commercial deadlines — fire-rated boards, brand-matched feature elements and night-shift execution to keep your business running.",
    descAr:
      "مطاعم ومتاجر وعيادات وصالات عرض تُسلَّم وفق مواعيد تجارية صارمة — ألواح مقاومة للحريق وعناصر مميزة تطابق هويتك وتنفيذ بنظام الورديات الليلية لاستمرار أعمالك دون توقف.",
    imageUrl: img("service-commercial"),
    sortOrder: 6,
  },
  {
    slug: "false-ceiling",
    titleEn: "False Ceiling",
    titleAr: "أسقف مستعارة",
    descEn:
      "Moisture-resistant and acoustic false ceiling systems for kitchens, bathrooms and corridors — concealing services while adding clean lines, access hatches and shadow-gap elegance.",
    descAr:
      "أنظمة أسقف مستعارة مقاومة للرطوبة وعازلة للصوت للمطابخ والحمامات والممرات — تخفي التمديدات وتضيف خطوطاً نظيفة وفتحات صيانة وأناقة الفواصل الظلية.",
    imageUrl: img("service-false-ceiling"),
    sortOrder: 7,
  },
  {
    slug: "lighting-design",
    titleEn: "Lighting Design",
    titleAr: "تصميم إضاءة",
    descEn:
      "Layered lighting engineered with the gypsum form — cove washes, profile channels, dimmable scenes and spotlight placement calculated per room, not guessed on site.",
    descAr:
      "إضاءة متعددة الطبقات مصممة بالتوازي مع الشكل الجبسي — إضاءة تجويفية وقنوات بروفايل ومشاهد قابلة للتعتيم ومواقع سبوتات محسوبة لكل غرفة، لا تُقدَّر ارتجالاً في الموقع.",
    imageUrl: img("service-lighting"),
    sortOrder: 8,
  },
];

const stepCaptions = [
  { en: "Site survey and level marking", ar: "معاينة الموقع وتحديد المناسيب" },
  { en: "Metal framing and board installation", ar: "تثبيت الهيكل المعدني والألواح" },
  { en: "Joint finishing and detail carving", ar: "معالجة الفواصل ونحت التفاصيل" },
  { en: "Final paint and lighting reveal", ar: "الطلاء النهائي وكشف الإضاءة" },
];

function projectImages(slug: string): ProjectData["images"] {
  return stepCaptions.map((c, i) => ({
    imageUrl: img(`project-${slug}-${i + 1}`),
    captionEn: c.en,
    captionAr: c.ar,
    sortOrder: i + 1,
    isBefore: i === 0,
    isAfter: i === 3,
  }));
}

export const seedProjects: ProjectData[] = [
  {
    slug: "mishref-villa-majlis",
    titleEn: "Royal Majlis — Mishref Villa",
    titleAr: "مجلس ملكي — فيلا مشرف",
    descEn:
      "A 9-metre span majlis ceiling in layered classical coffers with a hand-gilded central dome, hidden curtain pelmets and a 2700K cove wash that flatters evening gatherings.",
    descAr:
      "سقف مجلس بامتداد 9 أمتار بمربعات كلاسيكية متدرجة وقبة مركزية مذهّبة يدوياً، مع ستائر مخفية وإضاءة تجويفية دافئة 2700 كلفن تلائم لقاءات المساء.",
    category: "VILLAS",
    isFeatured: true,
    images: projectImages("mishref-villa-majlis"),
  },
  {
    slug: "salmiya-penthouse-ceiling",
    titleEn: "Skyline Penthouse — Salmiya",
    titleAr: "بنتهاوس سكاي لاين — السالمية",
    descEn:
      "Minimal floating ceiling planes with shadow gaps and integrated linear LEDs, framing panoramic Gulf views without a single visible fixture.",
    descAr:
      "أسطح سقف عائمة بسيطة بفواصل ظلية وإضاءة LED خطية مدمجة، تؤطر إطلالة بانورامية على الخليج دون أي وحدة إضاءة ظاهرة.",
    category: "RESIDENTIAL",
    isFeatured: true,
    images: projectImages("salmiya-penthouse-ceiling"),
  },
  {
    slug: "avenues-boutique",
    titleEn: "Boutique Fit-Out — The Avenues",
    titleAr: "تشطيب بوتيك — الأفنيوز",
    descEn:
      "A fashion boutique where arched gypsum portals and backlit display niches guide shoppers through the collection — executed over 21 night shifts.",
    descAr:
      "بوتيك أزياء تُرشد فيه قناطر الجبس المقوسة ومناطق العرض المضاءة المتسوقين عبر المجموعة — نُفّذ خلال 21 وردية ليلية.",
    category: "COMMERCIAL",
    isFeatured: true,
    images: projectImages("avenues-boutique"),
  },
  {
    slug: "kuwait-city-law-office",
    titleEn: "Law Firm Headquarters — Kuwait City",
    titleAr: "مقر شركة محاماة — مدينة الكويت",
    descEn:
      "Acoustic coffered boardroom ceiling, fluted gypsum reception wall and corridor lighting rhythms that lend quiet authority to a leading law firm.",
    descAr:
      "سقف قاعة اجتماعات بمربعات عازلة للصوت، وجدار استقبال جبسي مضلّع، وإيقاعات إضاءة في الممرات تضفي هيبة هادئة على شركة محاماة رائدة.",
    category: "OFFICES",
    isFeatured: true,
    images: projectImages("kuwait-city-law-office"),
  },
  {
    slug: "jabriya-family-home",
    titleEn: "Family Residence — Jabriya",
    titleAr: "مسكن عائلي — الجابرية",
    descEn:
      "Warm contemporary ceilings across living and dining zones, with a sculpted TV wall in lime-wash finish and a child's room of soft rounded coves.",
    descAr:
      "أسقف عصرية دافئة في مناطق المعيشة والطعام، مع جدار تلفزيون منحوت بتشطيب جيري وغرفة أطفال بتجاويف مستديرة ناعمة.",
    category: "RESIDENTIAL",
    isFeatured: false,
    images: projectImages("jabriya-family-home"),
  },
  {
    slug: "fahaheel-restaurant",
    titleEn: "Seafood Restaurant — Fahaheel",
    titleAr: "مطعم بحري — الفحيحيل",
    descEn:
      "Wave-carved gypsum ceiling flowing above 40 covers, moisture-rated boards and amber cove lighting that echoes the sunset over the marina.",
    descAr:
      "سقف جبسي منحوت بأمواج متدفقة فوق 40 مقعداً، بألواح مقاومة للرطوبة وإضاءة عنبرية تجويفية تحاكي غروب المارينا.",
    category: "COMMERCIAL",
    isFeatured: false,
    images: projectImages("fahaheel-restaurant"),
  },
];

export const seedGallery: GalleryCategoryData[] = [
  {
    nameEn: "Ceilings",
    nameAr: "أسقف",
    sortOrder: 1,
    items: [
      { type: "IMAGE", url: img("service-gypsum-ceiling"), titleEn: "Layered classical coffer", titleAr: "مربعات كلاسيكية متدرجة" },
      { type: "IMAGE", url: img("service-false-ceiling"), titleEn: "Shadow-gap minimalism", titleAr: "بساطة الفواصل الظلية" },
      { type: "IMAGE", url: img("project-mishref-villa-majlis-4"), titleEn: "Gilded dome reveal", titleAr: "كشف القبة المذهّبة" },
    ],
  },
  {
    nameEn: "Walls",
    nameAr: "جدران",
    sortOrder: 2,
    items: [
      { type: "IMAGE", url: img("service-tv-wall"), titleEn: "Backlit TV composition", titleAr: "تكوين تلفزيون بإضاءة خلفية" },
      { type: "IMAGE", url: img("service-decorative-walls"), titleEn: "Carved arabesque relief", titleAr: "نقش أرابيسك بارز" },
      { type: "IMAGE", url: img("project-jabriya-family-home-4"), titleEn: "Lime-wash feature wall", titleAr: "جدار مميز بتشطيب جيري" },
    ],
  },
  {
    nameEn: "Lighting",
    nameAr: "إضاءة",
    sortOrder: 3,
    items: [
      { type: "IMAGE", url: img("service-lighting"), titleEn: "Cove wash study", titleAr: "دراسة الإضاءة التجويفية" },
      { type: "IMAGE", url: img("project-salmiya-penthouse-ceiling-4"), titleEn: "Linear LED integration", titleAr: "دمج إضاءة LED خطية" },
    ],
  },
  {
    nameEn: "Site Works",
    nameAr: "أعمال الموقع",
    sortOrder: 4,
    items: [
      { type: "IMAGE", url: img("project-avenues-boutique-2"), titleEn: "Night-shift framing", titleAr: "تثبيت الهياكل في الوردية الليلية" },
      { type: "IMAGE", url: img("project-fahaheel-restaurant-3"), titleEn: "Detail carving in progress", titleAr: "نحت التفاصيل قيد التنفيذ" },
    ],
  },
];

export const seedHomepage: HomepageContentMap = {
  hero: {
    slides: [
      {
        imageUrl: img("hero-1"),
        titleEn: "Ceilings That Crown Your Space",
        titleAr: "أسقف تتوّج مساحتك",
        subtitleEn: "Hand-crafted gypsum artistry for Kuwait's finest villas, offices and majlis.",
        subtitleAr: "حرفية جبسية يدوية لأرقى فلل ومكاتب ومجالس الكويت.",
      },
      {
        imageUrl: img("hero-2"),
        titleEn: "Where Light Meets Sculpture",
        titleAr: "حيث يلتقي الضوء بالنحت",
        subtitleEn: "Cove lighting and carved relief, engineered as one composition.",
        subtitleAr: "إضاءة تجويفية ونقوش بارزة، مصممة كتكوين واحد متكامل.",
      },
      {
        imageUrl: img("hero-3"),
        titleEn: "Fifteen Years of Quiet Perfection",
        titleAr: "خمسة عشر عاماً من الإتقان الهادئ",
        subtitleEn: "Over 500 projects delivered on time — and on promise.",
        subtitleAr: "أكثر من 500 مشروع سُلّم في موعده — ووفاءً بالوعد.",
      },
    ],
  },
  about: {
    imageUrl: img("about-atelier"),
    titleEn: "An Atelier, Not a Contractor",
    titleAr: "مرسم فني، لا مجرد مقاول",
    textEn:
      "Every Decore project begins on the drawing board — proportion studies, lighting calculations and material samples — long before a single metal profile is fixed. That discipline is why our ceilings stay crack-free and our clients stay for decades.",
    textAr:
      "كل مشروع في ديكور يبدأ على لوحة الرسم — دراسات التناسب وحسابات الإضاءة وعينات المواد — قبل تثبيت أي هيكل معدني بزمن طويل. هذا الانضباط هو سر بقاء أسقفنا بلا تشققات وبقاء عملائنا معنا لعقود.",
    pointsEn: ["In-house 3D design studio", "German & UAE board systems", "Written 5-year warranty", "Dedicated site manager"],
    pointsAr: ["استوديو تصميم ثلاثي الأبعاد داخلي", "أنظمة ألواح ألمانية وإماراتية", "ضمان مكتوب 5 سنوات", "مدير موقع مخصص"],
  },
  why_choose_us: {
    items: [
      {
        icon: "Award",
        titleEn: "Master Craftsmen",
        titleAr: "حرفيون مهرة",
        descEn: "Forty specialists, each with a decade of gypsum work — no day labour, no shortcuts.",
        descAr: "أربعون مختصاً، لكل منهم عقد من أعمال الجبس — لا عمالة يومية ولا طرق مختصرة.",
      },
      {
        icon: "Ruler",
        titleEn: "Laser-Level Precision",
        titleAr: "دقة بمستوى الليزر",
        descEn: "Every ceiling leveled to the millimetre and documented before boarding begins.",
        descAr: "كل سقف يُضبط بمستوى المليمتر ويُوثَّق قبل بدء تركيب الألواح.",
      },
      {
        icon: "Clock",
        titleEn: "Dates We Keep",
        titleAr: "مواعيد نلتزم بها",
        descEn: "Fixed schedules with penalty-backed handover dates on commercial contracts.",
        descAr: "جداول ثابتة ومواعيد تسليم مدعومة بشروط جزائية في العقود التجارية.",
      },
      {
        icon: "ShieldCheck",
        titleEn: "5-Year Warranty",
        titleAr: "ضمان 5 سنوات",
        descEn: "Written warranty on structure and finish, with an aftercare line that answers.",
        descAr: "ضمان مكتوب على الهيكل والتشطيب، وخط صيانة يجيب دائماً.",
      },
    ],
  },
  stats: {
    items: [
      { value: 500, suffix: "+", labelEn: "Projects Completed", labelAr: "مشروع منجز" },
      { value: 15, suffix: "+", labelEn: "Years of Experience", labelAr: "عام من الخبرة" },
      { value: 480, suffix: "+", labelEn: "Happy Clients", labelAr: "عميل سعيد" },
      { value: 40, suffix: "", labelEn: "Skilled Craftsmen", labelAr: "حرفي ماهر" },
    ],
  },
  testimonials: {
    items: [
      {
        nameEn: "Sheikh Fahad Al-Sabah",
        nameAr: "الشيخ فهد الصباح",
        roleEn: "Villa Owner, Mishref",
        roleAr: "مالك فيلا، مشرف",
        textEn: "The majlis ceiling is the first thing guests ask about. Precision, cleanliness, and a finish date they actually kept.",
        textAr: "سقف المجلس هو أول ما يسأل عنه الضيوف. دقة ونظافة وموعد تسليم التزموا به فعلاً.",
        rating: 5,
      },
      {
        nameEn: "Noura Al-Otaibi",
        nameAr: "نورة العتيبي",
        roleEn: "Homeowner, Salmiya",
        roleAr: "مالكة منزل، السالمية",
        textEn: "They designed around our lighting obsession — every cove is dimmable, every gap is perfect. Worth every fils.",
        textAr: "صمموا حول شغفنا بالإضاءة — كل تجويف قابل للتعتيم وكل فاصلة مثالية. يستحق كل فلس.",
        rating: 5,
      },
      {
        nameEn: "Khalid Al-Rashidi",
        nameAr: "خالد الرشيدي",
        roleEn: "Restaurant Owner, Fahaheel",
        roleAr: "مالك مطعم، الفحيحيل",
        textEn: "Forty covers dining under a carved wave ceiling, finished without closing the restaurant a single day.",
        textAr: "أربعون مقعداً تحت سقف منحوت كالأمواج، واكتمل العمل دون إغلاق المطعم ولو يوماً واحداً.",
        rating: 5,
      },
    ],
  },
};

export const seedSettings: Record<string, string> = {
  logo: "", // empty → text wordmark is used
  phone: "+965 2226 6880",
  whatsapp: "96599008877",
  email: "info@decorekw.com",
  address_en: "Shuwaikh Industrial Area, Block 3, Street 25, Kuwait City",
  address_ar: "الشويخ الصناعية، قطعة 3، شارع 25، مدينة الكويت",
  hours_en: "Sat–Thu: 8:00 AM – 6:00 PM",
  hours_ar: "السبت–الخميس: 8:00 ص – 6:00 م",
  facebook: "https://facebook.com/decorekw",
  instagram: "https://instagram.com/decorekw",
  twitter: "https://x.com/decorekw",
  linkedin: "https://linkedin.com/company/decorekw",
  map_embed:
    "https://www.google.com/maps?q=Shuwaikh+Industrial+Area+Kuwait&output=embed",
};

export const seedSeo: SeoData[] = [
  {
    page: "home",
    metaTitleEn: "Decore Kuwait | Luxury Gypsum Ceilings & Wall Decoration",
    metaTitleAr: "ديكور الكويت | أسقف جبسية فاخرة وديكورات جدران",
    metaDescEn:
      "Kuwait's premium gypsum decoration atelier — false ceilings, TV walls, villa & office decoration and lighting design. Free quotes across Kuwait.",
    metaDescAr:
      "مرسم الكويت الرائد للديكورات الجبسية — أسقف مستعارة، جدران تلفزيون، ديكور فلل ومكاتب وتصميم إضاءة. عروض أسعار مجانية في الكويت.",
    keywordsEn: "gypsum ceiling kuwait, false ceiling, TV wall design, villa decoration",
    keywordsAr: "اسقف جبسية الكويت, اسقف مستعارة, جدران تلفزيون, ديكور فلل",
  },
  {
    page: "about",
    metaTitleEn: "About Decore | Kuwait's Gypsum Decoration Atelier",
    metaTitleAr: "عن ديكور | مرسم الكويت للديكورات الجبسية",
    metaDescEn: "Fifteen years of gypsum craftsmanship in Kuwait — our story, values and the team behind 500+ elegant interiors.",
    metaDescAr: "خمسة عشر عاماً من الحرفية الجبسية في الكويت — قصتنا وقيمنا والفريق خلف أكثر من 500 ديكور أنيق.",
    keywordsEn: "gypsum company kuwait, decoration atelier",
    keywordsAr: "شركة جبس الكويت, ديكورات جبسية",
  },
  {
    page: "services",
    metaTitleEn: "Gypsum Decoration Services | Decore Kuwait",
    metaTitleAr: "خدمات الديكور الجبسي | ديكور الكويت",
    metaDescEn: "Gypsum ceilings, TV walls, decorative walls, villa, office and commercial decoration, false ceilings and lighting design in Kuwait.",
    metaDescAr: "أسقف جبسية، جدران تلفزيون، جدران ديكورية، ديكور فلل ومكاتب ومشاريع تجارية، أسقف مستعارة وتصميم إضاءة في الكويت.",
    keywordsEn: "gypsum services kuwait, false ceiling, lighting design",
    keywordsAr: "خدمات جبس الكويت, اسقف مستعارة, تصميم اضاءة",
  },
  {
    page: "projects",
    metaTitleEn: "Our Projects | Decore Kuwait",
    metaTitleAr: "مشاريعنا | ديكور الكويت",
    metaDescEn: "Browse gypsum decoration projects across Kuwait — villas, homes, offices and commercial spaces, with before & after transformations.",
    metaDescAr: "تصفح مشاريع الديكور الجبسي في الكويت — فلل ومنازل ومكاتب ومساحات تجارية، مع تحولات قبل وبعد.",
    keywordsEn: "gypsum projects kuwait, ceiling portfolio",
    keywordsAr: "مشاريع جبس الكويت, اعمال ديكور",
  },
  {
    page: "gallery",
    metaTitleEn: "Gallery | Decore Kuwait",
    metaTitleAr: "المعرض | ديكور الكويت",
    metaDescEn: "Photos and films from our gypsum workshops and finished spaces across Kuwait.",
    metaDescAr: "صور ومقاطع من ورش الجبس ومساحاتنا المنجزة في جميع أنحاء الكويت.",
    keywordsEn: "gypsum gallery kuwait",
    keywordsAr: "معرض جبس الكويت",
  },
  {
    page: "contact",
    metaTitleEn: "Contact Us | Decore Kuwait",
    metaTitleAr: "تواصل معنا | ديكور الكويت",
    metaDescEn: "Reach Decore Kuwait — phone, WhatsApp, email and showroom address in Shuwaikh. Replies within one working day.",
    metaDescAr: "تواصل مع ديكور الكويت — هاتف وواتساب وبريد إلكتروني وعنوان صالة العرض في الشويخ. نرد خلال يوم عمل واحد.",
    keywordsEn: "contact gypsum kuwait",
    keywordsAr: "تواصل ديكور الكويت",
  },
  {
    page: "quote",
    metaTitleEn: "Get a Free Quote | Decore Kuwait",
    metaTitleAr: "اطلب عرض سعر مجاني | ديكور الكويت",
    metaDescEn: "Request a free, no-obligation quote for gypsum ceilings, walls and lighting anywhere in Kuwait.",
    metaDescAr: "اطلب عرض سعر مجاني وغير ملزم للأسقف والجدران الجبسية والإضاءة في أي منطقة بالكويت.",
    keywordsEn: "free quote gypsum kuwait",
    keywordsAr: "عرض سعر جبس الكويت",
  },
];

export const seedAdmin = {
  name: "Super Admin",
  email: "admin@example.com",
  password: "Admin@123", // hashed at seed time — change immediately in production
};
