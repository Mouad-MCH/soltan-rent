import { notFound } from "next/navigation"

export const LOCALES = ["fr", "ar"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "fr"

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** Locale from route params; unknown values show the 404 page. */
export async function localeFrom(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  return lang
}

export const dir = (lang: Locale) => (lang === "ar" ? "rtl" : "ltr")

/** Pick `name_fr` / `name_ar` (or any `<key>_fr` / `<key>_ar`) from a row. */
export function pick<K extends string, T extends Record<`${K}_fr` | `${K}_ar`, unknown>>(
  row: T,
  key: K,
  lang: Locale,
): T[`${K}_fr`] {
  return (row[`${key}_${lang}` as `${K}_fr`] ?? row[`${key}_fr`]) as T[`${K}_fr`]
}

const fr = {
  meta: {
    title: "Location de costumes de mariage",
    description: "Costumes, smokings et tenues traditionnelles à louer pour le marié et ses proches. Essayage en boutique.",
  },
  nav: {
    collections: "Collections",
    packs: "Packs mariage",
    how: "Comment ça marche",
    gallery: "Galerie",
    contact: "Contact",
    otherLang: "عربي",
    menu: "Menu",
  },
  common: {
    whatsapp: "WhatsApp",
    writeWhatsapp: "Écrire sur WhatsApp",
    from: "dès",
    dh: "DH",
    deposit: "Caution",
    priceInShop: "Prix en boutique",
    see: "Voir les modèles",
    seeOutfit: "Voir la tenue",
    allCollections: "Toutes les tenues",
    back: "Retour",
  },
  hero: {
    kicker: "Location de costumes de mariage",
    title1: "Soyez le",
    em: "sultan",
    title2: "de votre mariage.",
    text: "Costumes, smokings et tenues traditionnelles à louer pour le marié et ses proches. Essayez en boutique, repartez prêt pour le grand jour.",
    book: "Réserver une tenue",
    trustCollections: "Costumes, smokings & traditionnel",
    trustFitting: "Essayage et retouches en boutique",
    trustDeposit: "Paiement en boutique",
    badgeSmall: "Signature",
  },
  collections: {
    kicker: "Nos collections",
    title: "Une tenue pour chaque nuit du mariage",
    text: "Choisissez en ligne, essayez en boutique. Chaque tenue est ajustée avant la cérémonie.",
    pageTitle: "Nos tenues",
    pageText: "Choisissez une tenue, vérifiez la disponibilité de votre taille pour la date du mariage et envoyez votre demande.",
    empty: "Aucune tenue dans cette collection pour le moment.",
  },
  featured: {
    kicker: "À louer",
    title: "Les tenues du moment",
  },
  packs: {
    kicker: "Packs mariage",
    title: "Tout le look, en une réservation",
    text: "Un prix clair pour la tenue complète. La caution se règle en boutique.",
    choose: "Choisir ce pack",
    star: "Le plus demandé",
    includes: "Le pack comprend",
  },
  how: {
    kicker: "Comment ça marche",
    title: "Simple, du choix au retour",
    steps: [
      { title: "Choisissez", text: "Parcourez les tenues et envoyez votre demande avec la date du mariage." },
      { title: "Essayez", text: "Passez en boutique pour l'essayage et les ajustements." },
      { title: "Récupérez", text: "Votre tenue vous attend, prête, la veille de la cérémonie." },
      { title: "Rendez", text: "Rapportez la tenue après la fête, on s'occupe du reste." },
    ],
    step: "ÉTAPE",
  },
  gallery: {
    kicker: "Galerie",
    title: "Nos mariés",
    follow: "Suivez-nous sur Instagram",
  },
  contact: {
    kicker: "Nous trouver",
    title: "Passez nous voir pour l'essayage",
    address: "Adresse",
    phone: "Téléphone",
    instagram: "Instagram",
    hours: "Horaires",
    hoursMissing: "Appelez-nous pour connaître les horaires",
    openMaps: "Ouvrir dans Google Maps",
  },
  outfit: {
    includes: "Ce qui est inclus",
    sizes: "Tailles disponibles",
    similar: "Vous aimerez aussi",
    rentalNote: "Prix pour une location (veille du mariage → 2 jours après).",
  },
  booking: {
    title: "Demander cette tenue",
    titlePack: "Demander ce pack",
    weddingDate: "Date du mariage",
    checking: "Vérification…",
    pickDate: "Choisissez la date pour voir les tailles libres.",
    available: "Libre",
    booked: "Réservée",
    size: "Taille",
    sizeUnknown: "Je ne sais pas — prise de mesures en boutique",
    sizePlaceholder: "Choisir la taille",
    name: "Nom complet",
    phone: "Téléphone",
    phonePlaceholder: "06 12 34 56 78",
    note: "Message (facultatif)",
    notePlaceholder: "Une question, une préférence…",
    submit: "Envoyer la demande",
    sending: "Envoi…",
    finalNote: "La disponibilité est confirmée par la boutique. Aucun paiement en ligne.",
    successTitle: "Demande envoyée",
    successText: "Votre demande n° {number} est bien reçue. Envoyez-la aussi sur WhatsApp pour une réponse plus rapide.",
    sendWhatsapp: "Envoyer sur WhatsApp",
    another: "Faire une autre demande",
    errors: {
      generic: "Impossible d'envoyer la demande. Réessayez ou écrivez-nous sur WhatsApp.",
      phone: "Numéro de téléphone invalide.",
      name: "Entrez votre nom (2 à 80 caractères).",
      date: "Choisissez une date dans les 12 prochains mois.",
      unavailable: "Cette tenue n'est plus disponible.",
    },
    allBooked: "Toutes les tailles sont réservées à cette date. Envoyez quand même la demande : la boutique vous proposera une solution.",
  },
  footer: {
    rights: "Location de costumes de mariage",
  },
  notFound: {
    title: "Page introuvable",
    text: "Cette tenue ou cette page n'existe pas (ou plus).",
    cta: "Voir les tenues",
  },
}

export type Dictionary = typeof fr

const ar: Dictionary = {
  meta: {
    title: "كراء بدلات العرس",
    description: "بدلات وسموكينغ ولباس تقليدي للكراء للعريس ولأهله. القياس في المحل.",
  },
  nav: {
    collections: "المجموعات",
    packs: "باقات العرس",
    how: "كيف تعمل",
    gallery: "المعرض",
    contact: "اتصل بنا",
    otherLang: "Français",
    menu: "القائمة",
  },
  common: {
    whatsapp: "واتساب",
    writeWhatsapp: "راسلنا على واتساب",
    from: "ابتداءً من",
    dh: "درهم",
    deposit: "الضمان",
    priceInShop: "الثمن في المحل",
    see: "شوف الموديلات",
    seeOutfit: "شوف اللبسة",
    allCollections: "كل الملابس",
    back: "رجوع",
  },
  hero: {
    kicker: "كراء بدلات العرس",
    title1: "كن",
    em: "سلطان",
    title2: "عرسك.",
    text: "بدلات وسموكينغ ولباس تقليدي للكراء للعريس ولأهله. جرّب في المحل، وخرج واجد لليوم الكبير.",
    book: "احجز لبستك",
    trustCollections: "بدلات، سموكينغ وتقليدي",
    trustFitting: "القياس والتعديل في المحل",
    trustDeposit: "الأداء في المحل",
    badgeSmall: "المميز",
  },
  collections: {
    kicker: "مجموعاتنا",
    title: "لبسة لكل ليلة من العرس",
    text: "اختار من الموقع وجرّب في المحل. كل لبسة كتعدّل قبل الحفل.",
    pageTitle: "ملابسنا",
    pageText: "اختار اللبسة، شوف واش المقاس ديالك متوفر نهار العرس، وصيفط الطلب.",
    empty: "ما كاين حتى لبسة فهاد المجموعة دابا.",
  },
  featured: {
    kicker: "للكراء",
    title: "ملابس هاد الموسم",
  },
  packs: {
    kicker: "باقات العرس",
    title: "اللوك كامل فحجز واحد",
    text: "ثمن واضح للبسة كاملة. الضمان كيتخلص فالمحل.",
    choose: "اختار هاد الباقة",
    star: "الأكثر طلباً",
    includes: "الباقة فيها",
  },
  how: {
    kicker: "كيف تعمل",
    title: "ساهلة، من الاختيار حتى الرجوع",
    steps: [
      { title: "اختار", text: "تصفح الملابس وصيفط الطلب مع تاريخ العرس." },
      { title: "جرّب", text: "دوز للمحل باش تقيس وتعدّل اللبسة." },
      { title: "خود", text: "اللبسة كتسناك واجدة نهار قبل العرس." },
      { title: "رجّع", text: "رجّع اللبسة من بعد الحفلة، والباقي علينا." },
    ],
    step: "المرحلة",
  },
  gallery: {
    kicker: "المعرض",
    title: "عرساننا",
    follow: "تابعونا على إنستغرام",
  },
  contact: {
    kicker: "فين تلقانا",
    title: "دوز عندنا باش تقيس",
    address: "العنوان",
    phone: "الهاتف",
    instagram: "إنستغرام",
    hours: "أوقات العمل",
    hoursMissing: "اتصل بنا لمعرفة أوقات العمل",
    openMaps: "فتح في خرائط Google",
  },
  outfit: {
    includes: "شنو كاين فاللبسة",
    sizes: "المقاسات المتوفرة",
    similar: "غادي يعجبوك حتى هادو",
    rentalNote: "الثمن لكراء واحد (نهار قبل العرس ← يومين من بعد).",
  },
  booking: {
    title: "اطلب هاد اللبسة",
    titlePack: "اطلب هاد الباقة",
    weddingDate: "تاريخ العرس",
    checking: "كنتأكدو…",
    pickDate: "اختار التاريخ باش تشوف المقاسات الخاوية.",
    available: "متوفر",
    booked: "محجوز",
    size: "المقاس",
    sizeUnknown: "ما عرفتش — نقيس فالمحل",
    sizePlaceholder: "اختار المقاس",
    name: "الاسم الكامل",
    phone: "الهاتف",
    phonePlaceholder: "06 12 34 56 78",
    note: "رسالة (اختياري)",
    notePlaceholder: "سؤال، تفضيل…",
    submit: "صيفط الطلب",
    sending: "كنصيفطو…",
    finalNote: "التأكيد النهائي من المحل. ما كاين حتى أداء فالموقع.",
    successTitle: "الطلب وصل",
    successText: "الطلب ديالك رقم {number} توصلنا بيه. صيفطو حتى فواتساب باش نجاوبوك بسرعة.",
    sendWhatsapp: "صيفط فواتساب",
    another: "طلب آخر",
    errors: {
      generic: "ما قدرناش نصيفطو الطلب. عاود أو راسلنا فواتساب.",
      phone: "رقم الهاتف غير صحيح.",
      name: "دخل سميتك (من 2 حتى 80 حرف).",
      date: "اختار تاريخ فـ 12 شهر الجاية.",
      unavailable: "هاد اللبسة ما بقاتش متوفرة.",
    },
    allBooked: "كل المقاسات محجوزة فهاد التاريخ. صيفط الطلب على كل حال: المحل غادي يقترح عليك حل.",
  },
  footer: {
    rights: "كراء بدلات العرس",
  },
  notFound: {
    title: "الصفحة غير موجودة",
    text: "هاد اللبسة ولا هاد الصفحة ما كايناش.",
    cta: "شوف الملابس",
  },
}

const DICTIONARIES: Record<Locale, Dictionary> = { fr, ar }

export function getDictionary(lang: Locale): Dictionary {
  return DICTIONARIES[lang]
}
