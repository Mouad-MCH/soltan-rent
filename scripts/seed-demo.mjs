// Demo catalogue + demo orders for a fresh project.
//
//   SUPABASE_SECRET_KEY=... node --env-file=.env.local scripts/seed-demo.mjs
//
// - Outfits, pieces and one pack are created with the secret key (admin work).
// - Orders go through the public `submit_booking` RPC with the publishable key,
//   exactly like the booking form, then get their demo status/dates/pieces.
// - Safe to re-run: existing outfits (by slug) and existing demo orders are skipped.
//
// Photos: Unsplash (free licence, https://unsplash.com/license). Swap them for the
// shop's own photos from the admin panel once the owner agrees.

import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const secret = process.env.SUPABASE_SECRET_KEY
if (!url || !publishable || !secret) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_SECRET_KEY")
  process.exit(1)
}

const admin = createClient(url, secret, { auth: { persistSession: false } })
const anon = createClient(url, publishable, { auth: { persistSession: false } })

const unsplash = (id) => `https://images.unsplash.com/photo-${id}?w=1600&fm=webp&q=80`

// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------

const OUTFITS = [
  {
    slug: "smoking-noir-brode",
    category: "smokings",
    name_fr: "Smoking noir brodé",
    name_ar: "سموكينغ أسود مطرز",
    description_fr: "Smoking trois pièces aux revers brodés de motifs noirs brillants. Pour un marié qui veut briller sans en faire trop.",
    description_ar: "سموكينغ ثلاث قطع بياقة مطرزة بنقوش سوداء لامعة. للعريس الذي يريد التميز بأناقة.",
    price_from: 900,
    deposit: 1000,
    includes_fr: ["Veste", "Gilet", "Pantalon", "Chemise blanche", "Nœud papillon"],
    includes_ar: ["الجاكيت", "الصدرية", "السروال", "قميص أبيض", "فراشة"],
    sizes: { 48: 1, 50: 2, 52: 1, 54: 1 },
    photos: ["1795531822465-252fa2136507", "1795531822593-8e3bbb83af35", "1795531822583-e9045e39c8a2"],
  },
  {
    slug: "smoking-noir-classique",
    category: "smokings",
    name_fr: "Smoking noir classique",
    name_ar: "سموكينغ أسود كلاسيكي",
    description_fr: "Le smoking intemporel : revers en satin, ceinture de smoking et nœud papillon.",
    description_ar: "السموكينغ الكلاسيكي الذي لا يبطل: ياقة ساتان، حزام وفراشة.",
    price_from: 600,
    deposit: 800,
    includes_fr: ["Veste", "Pantalon", "Chemise", "Ceinture de smoking", "Nœud papillon"],
    includes_ar: ["الجاكيت", "السروال", "القميص", "حزام السموكينغ", "فراشة"],
    sizes: { 46: 1, 48: 2, 50: 2, 52: 2, 54: 1, 56: 1 },
    photos: ["1785336872763-d05035e4a72f", "1794562386146-1e1c26cffd1b", "1786467470383-cfc7d19f7644"],
  },
  {
    slug: "smoking-blanc-revers-noirs",
    category: "smokings",
    name_fr: "Smoking blanc à revers noirs",
    name_ar: "سموكينغ أبيض بياقة سوداء",
    description_fr: "Veste blanche texturée, revers châle noirs. Parfait pour une soirée d'été ou la deuxième tenue de la nuit.",
    description_ar: "جاكيت أبيض بياقة سوداء. مثالي لحفلات الصيف أو اللبسة الثانية في العرس.",
    price_from: 700,
    deposit: 800,
    includes_fr: ["Veste blanche", "Pantalon noir", "Chemise", "Nœud papillon"],
    includes_ar: ["جاكيت أبيض", "سروال أسود", "القميص", "فراشة"],
    sizes: { 48: 1, 50: 2, 52: 1 },
    photos: ["1766416143517-ee39c8db4f99", "1788156224896-8bf97366b61d"],
  },
  {
    slug: "costume-marie-anthracite",
    category: "maries",
    name_fr: "Costume du marié anthracite",
    name_ar: "بدلة العريس رمادي غامق",
    description_fr: "Costume deux pièces gris anthracite, coupe ajustée, pour la cérémonie ou la soirée.",
    description_ar: "بدلة قطعتين رمادي غامق بقصة مضبوطة، للحفل أو السهرة.",
    price_from: 500,
    deposit: 600,
    includes_fr: ["Veste", "Pantalon", "Chemise", "Nœud papillon ou cravate"],
    includes_ar: ["الجاكيت", "السروال", "القميص", "فراشة أو كرافاطة"],
    sizes: { 48: 1, 50: 1, 52: 1 },
    photos: ["1526922782478-4946233fabf5", "1710587384936-b6d796c0eb58"],
  },
  {
    slug: "costume-bleu-roi",
    category: "costumes",
    name_fr: "Costume bleu roi",
    name_ar: "بدلة زرقاء ملكية",
    description_fr: "Costume bleu roi coupe slim, idéal pour les fiançailles, la henna ou les invités du mariage.",
    description_ar: "بدلة زرقاء بقصة ضيقة، مناسبة للخطوبة والحناء ولضيوف العرس.",
    price_from: 400,
    deposit: 500,
    includes_fr: ["Veste", "Pantalon", "Chemise blanche"],
    includes_ar: ["الجاكيت", "السروال", "قميص أبيض"],
    sizes: { 46: 1, 48: 1, 50: 2, 52: 1 },
    photos: ["1617137968427-85924c800a22", "1617137984095-74e4e5e3613f", "1603394151492-5e9b974b090b"],
  },
  {
    slug: "costume-gris-trois-pieces",
    category: "costumes",
    name_fr: "Costume gris à carreaux trois pièces",
    name_ar: "بدلة رمادية مربعات ثلاث قطع",
    description_fr: "Gris à fins carreaux avec gilet assorti. Élégant et facile à porter.",
    description_ar: "رمادي بمربعات رقيقة مع صدرية من نفس الثوب. أنيقة وسهلة اللبس.",
    price_from: 450,
    deposit: 500,
    includes_fr: ["Veste", "Gilet", "Pantalon", "Chemise", "Cravate"],
    includes_ar: ["الجاكيت", "الصدرية", "السروال", "القميص", "كرافاطة"],
    sizes: { 48: 1, 50: 1, 52: 1 },
    photos: ["1609840170480-4c440bcd5d8f", "1604822106141-d9dccd171fad"],
  },
  {
    slug: "costume-beige-croise",
    category: "costumes",
    name_fr: "Costume beige croisé",
    name_ar: "بدلة بيج بصفين من الأزرار",
    description_fr: "Costume croisé beige en tissu léger, pour les cérémonies de jour.",
    description_ar: "بدلة بيج بصفين من الأزرار من ثوب خفيف، للحفلات النهارية.",
    price_from: 450,
    deposit: 500,
    includes_fr: ["Veste croisée", "Pantalon", "Chemise"],
    includes_ar: ["جاكيت بصفين", "السروال", "القميص"],
    sizes: { 46: 1, 48: 1, 50: 1 },
    photos: ["1789141744933-b378dbead9e5", "1772404245903-d374e4aa0312", "1620064913221-c137b534f9da"],
  },
  {
    slug: "jabador-blanc-brode",
    category: "traditionnel",
    name_fr: "Jabador blanc brodé",
    name_ar: "جابادور أبيض مطرز",
    description_fr: "Tenue traditionnelle blanche brodée de fil doré, pour la henna ou l'entrée du marié.",
    description_ar: "لباس تقليدي أبيض مطرز بخيط ذهبي، للحناء أو دخلة العريس.",
    price_from: 500,
    deposit: 600,
    includes_fr: ["Jabador", "Pantalon", "Babouches"],
    includes_ar: ["الجابادور", "السروال", "البلغة"],
    sizes: { 50: 1, 52: 2, 54: 1, 56: 1 },
    photos: ["1780831769051-1c9b6cd31806", "1780831768850-a650936de831", "1780831768479-b01552aa4ea5", "1780601246998-d418b862d9ac"],
  },
  {
    slug: "chaussures-richelieu-noires",
    category: "chaussures",
    name_fr: "Chaussures richelieu noires",
    name_ar: "حذاء ريشيليو أسود",
    description_fr: "Richelieu en cuir noir verni, à porter avec un smoking ou un costume.",
    description_ar: "حذاء ريشيليو من الجلد الأسود اللامع، مع السموكينغ أو البدلة.",
    price_from: 100,
    deposit: 200,
    includes_fr: ["Une paire de chaussures"],
    includes_ar: ["زوج أحذية"],
    sizes: { 40: 1, 41: 1, 42: 2, 43: 2, 44: 1, 45: 1 },
    photos: ["1784822041434-3e5715e08d4e", "1784822041270-7cc959c33cbb", "1785119774548-d5bce3a964d3"],
  },
]

const PACK = {
  slug: "pack-soltan",
  name_fr: "Pack Soltan",
  name_ar: "باقة السلطان",
  description_fr: "La tenue complète du marié : smoking brodé, jabador pour la henna et chaussures.",
  description_ar: "لباس العريس الكامل: سموكينغ مطرز، جابادور للحناء والحذاء.",
  price: 1300,
  deposit: 1500,
  featured: true,
  outfits: ["smoking-noir-brode", "jabador-blanc-brode", "chaussures-richelieu-noires"],
}

// ---------------------------------------------------------------------------
// Demo orders (fake people, fake 0600 00 00 xx numbers)
// ---------------------------------------------------------------------------

// days are relative to today (shop timezone); minutesAgo = when it was "received"
const ORDERS = [
  { name: "Youssef Bennani", phone: "0600000001", outfit: "smoking-noir-brode", size: "50", wedding: 15, status: "new", minutesAgo: 12 },
  { name: "Amine Idrissi", phone: "0600000002", outfit: "costume-beige-croise", size: "48", wedding: 8, status: "new", minutesAgo: 40 },
  { name: "Hamza Alaoui", phone: "0600000003", pack: "pack-soltan", size: "52", wedding: 22, status: "new", minutesAgo: 125 },
  { name: "Mehdi Soussi", phone: "0600000004", outfit: "costume-bleu-roi", size: "48", wedding: 1, status: "confirmed", minutesAgo: 3 * 1440 },
  { name: "Karim Fassi", phone: "0600000005", outfit: "smoking-blanc-revers-noirs", size: "50", wedding: 1, status: "out", minutesAgo: 5 * 1440 },
  { name: "Bilal Merabet", phone: "0600000006", outfit: "jabador-blanc-brode", size: "52", wedding: -2, status: "out", minutesAgo: 9 * 1440 },
  { name: "Omar Hassani", phone: "0600000007", outfit: "costume-gris-trois-pieces", size: "48", wedding: -2, status: "returned", minutesAgo: 12 * 1440 },
  { name: "Zakaria Cherkaoui", phone: "0600000008", outfit: "smoking-noir-classique", size: "46", wedding: 30, status: "cancelled", minutesAgo: 2 * 1440 },
]

// ---------------------------------------------------------------------------

const must = ({ data, error }, what) => {
  if (error) throw new Error(`${what}: ${error.message}`)
  return data
}

function shopToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca" }).format(new Date())
}
function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

async function seedOutfits() {
  const categories = must(await admin.from("categories").select("id, slug"), "categories")
  const catId = Object.fromEntries(categories.map((c) => [c.slug, c.id]))
  const ids = {}

  for (const [sort, o] of OUTFITS.entries()) {
    const existing = must(await admin.from("outfits").select("id").eq("slug", o.slug).maybeSingle(), "find outfit")
    if (existing) {
      ids[o.slug] = existing.id
      console.log(`= ${o.slug} (exists)`)
      continue
    }
    const { sizes, photos, category, ...fields } = o
    const outfit = must(
      await admin
        .from("outfits")
        .insert({ ...fields, category_id: catId[category], published: true, sort })
        .select("id")
        .single(),
      `insert ${o.slug}`,
    )
    ids[o.slug] = outfit.id

    const pieces = Object.entries(sizes).flatMap(([size, n]) =>
      Array.from({ length: n }, (_, i) => ({ outfit_id: outfit.id, size, label: `${o.slug.split("-")[0].slice(0, 3).toUpperCase()}-${size}-${i + 1}` })),
    )
    must(await admin.from("pieces").insert(pieces), `pieces ${o.slug}`)

    for (const [i, id] of photos.entries()) {
      const res = await fetch(unsplash(id))
      if (!res.ok) throw new Error(`download ${id}: ${res.status}`)
      const body = new Uint8Array(await res.arrayBuffer())
      const path = `${outfit.id}/${crypto.randomUUID()}.webp`
      must(
        await admin.storage.from("outfits").upload(path, body, { contentType: "image/webp", cacheControl: "31536000" }),
        `upload ${id}`,
      )
      must(await admin.from("outfit_photos").insert({ outfit_id: outfit.id, path, sort: i }), "photo row")
    }
    console.log(`+ ${o.slug}: ${pieces.length} pieces, ${photos.length} photos`)
  }
  return ids
}

async function seedPack(outfitIds) {
  const existing = must(await admin.from("packs").select("id").eq("slug", PACK.slug).maybeSingle(), "find pack")
  if (existing) {
    console.log(`= ${PACK.slug} (exists)`)
    return { [PACK.slug]: existing.id }
  }
  const { outfits, ...fields } = PACK
  const pack = must(await admin.from("packs").insert({ ...fields, published: true }).select("id").single(), "insert pack")
  must(
    await admin.from("pack_outfits").insert(outfits.map((slug) => ({ pack_id: pack.id, outfit_id: outfitIds[slug] }))),
    "pack outfits",
  )
  console.log(`+ ${PACK.slug}: ${outfits.length} outfits`)
  return { [PACK.slug]: pack.id }
}

async function seedOrders(outfitIds, packIds) {
  const already = must(
    await admin.from("orders").select("id", { count: "exact" }).like("phone", "0600000%"),
    "find demo orders",
  )
  if (already.length) {
    console.log(`= demo orders (exist: ${already.length})`)
    return
  }
  const settings = must(await admin.from("settings").select("days_before, days_after").eq("id", 1).single(), "settings")
  const today = shopToday()

  for (const o of ORDERS) {
    // 1. Book exactly like the public form (future date, publishable key).
    const number = must(
      await anon.rpc("submit_booking", {
        p_customer_name: o.name,
        p_phone: o.phone,
        p_wedding_date: addDays(today, Math.max(o.wedding, 1) + 40),
        p_outfit_id: o.outfit ? outfitIds[o.outfit] : undefined,
        p_pack_id: o.pack ? packIds[o.pack] : undefined,
        p_requested_size: o.size,
      }),
      `book ${o.name}`,
    )

    // 2. Give it its demo story: real dates, status, price, assigned pieces.
    const wedding = addDays(today, o.wedding)
    const order = must(
      await admin.from("orders").select("id, items:order_items(id, outfit_id, requested_size)").eq("number", number).single(),
      "read order",
    )
    const priceRow = o.pack
      ? must(await admin.from("packs").select("price, deposit").eq("id", packIds[o.pack]).single(), "pack price")
      : must(await admin.from("outfits").select("price_from, deposit").eq("id", outfitIds[o.outfit]).single(), "outfit price")
    const handled = o.status !== "new"
    must(
      await admin
        .from("orders")
        .update({
          wedding_date: wedding,
          pickup_date: addDays(wedding, -settings.days_before),
          return_date: addDays(wedding, settings.days_after),
          status: o.status,
          price: handled ? (priceRow.price ?? priceRow.price_from) : null,
          deposit: ["out", "returned"].includes(o.status) ? priceRow.deposit : null,
          created_at: new Date(Date.now() - o.minutesAgo * 60_000).toISOString(),
        })
        .eq("id", order.id),
      "update order",
    )

    // Confirmed / out / returned orders hold a real piece of the right size.
    if (["confirmed", "out", "returned"].includes(o.status)) {
      for (const item of order.items) {
        if (!item.requested_size) continue
        const piece = must(
          await admin
            .from("pieces")
            .select("id")
            .eq("outfit_id", item.outfit_id)
            .eq("size", item.requested_size)
            .eq("active", true)
            .limit(1)
            .maybeSingle(),
          "find piece",
        )
        if (piece) must(await admin.from("order_items").update({ piece_id: piece.id }).eq("id", item.id), "assign piece")
      }
    }
    console.log(`+ order #${number} ${o.name} → ${o.status}, wedding ${wedding}`)
  }
}

async function checkAvailability(outfitIds) {
  // Mehdi's confirmed order holds the only size-48 "costume bleu roi" around tomorrow.
  const tomorrow = addDays(shopToday(), 1)
  const later = addDays(shopToday(), 60)
  const busy = must(await anon.rpc("outfit_availability", { p_outfit_id: outfitIds["costume-bleu-roi"], p_wedding_date: tomorrow }), "availability")
  const free = must(await anon.rpc("outfit_availability", { p_outfit_id: outfitIds["costume-bleu-roi"], p_wedding_date: later }), "availability")
  const at = (rows, size) => rows.find((r) => r.size === size)?.available
  console.log(`availability costume-bleu-roi size 48: ${tomorrow} → ${at(busy, "48")}, ${later} → ${at(free, "48")}`)
}

const outfitIds = await seedOutfits()
const packIds = await seedPack(outfitIds)
await seedOrders(outfitIds, packIds)
await checkAvailability(outfitIds)
console.log("done")
