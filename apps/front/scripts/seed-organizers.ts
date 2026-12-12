/**
 * Seed the Payload organizer collections (organizer-categories, organizer-photos,
 * organizers) with the team that used to be hard-coded in
 * app/(frontend)/(static)/organizing-team/data.ts, so /organizing-team has
 * realistic content in a fresh local database.
 *
 * Photos are read from public/images/organizing-team/ and uploaded through
 * Payload's Local API, so they go through the normal upload pipeline (webp
 * conversion, 500x500 "card" crop, MinIO/S3 when MINIO_ENDPOINT is set,
 * local disk otherwise). Source files are never modified.
 *
 * Idempotent: categories are matched by name, photos by alt (the person's
 * name) and organizers by name + category, so it is safe to run several times.
 *
 * Run from apps/front:
 *   pnpm payload run scripts/seed-organizers.ts
 *
 * It writes to whatever DATABASE_URL / MINIO_* point to in apps/front/.env:
 * check they are local before running it.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '@payload-config'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const PHOTOS_DIR = path.resolve(dirname, '../public/images/organizing-team')

const categories = [
  { key: 'committee', name: "Comité d'organisation", order: 1 },
  { key: 'web', name: 'Développement web', order: 2 },
  { key: 'design', name: 'Brand Design', order: 3 },
] as const

type CategoryKey = (typeof categories)[number]['key']

const organizers: { name: string; photo: string; category: CategoryKey; url?: string }[] = [
  { name: 'Bilal Bahchani', photo: 'bilal_bahchani.webp', category: 'committee', url: 'https://www.linkedin.com/in/bilal-bahchani-933325326/' },
  { name: 'Omar Bennouna', photo: 'omar_bennouna.webp', category: 'committee', url: 'https://www.linkedin.com/in/omar-bennouna-a6b64b197/' },
  { name: 'Ilyass Bouazza', photo: 'ilyass_bouazza.webp', category: 'committee', url: 'https://www.linkedin.com/in/ilyass-bouazza-98030b290/' },
  { name: 'Hiba El Kasimi', photo: 'hiba_el_kasimi.webp', category: 'committee', url: 'https://www.linkedin.com/in/hiba-el-kasimi/' },
  { name: 'Chaimaa Loutfi', photo: 'chaimaa_loutfi.webp', category: 'committee', url: 'https://www.linkedin.com/in/chaimaa-loutfi-93bba821a/' },
  { name: 'Malak Khaldouni', photo: 'malak_khaldouni.webp', category: 'committee', url: 'https://www.linkedin.com/in/malak-khaldouni-383472253/' },
  { name: 'Mohammed-Taha En-nahili', photo: 'mohammed_taha_en_nahili.webp', category: 'committee', url: 'https://www.linkedin.com/in/mohammed-taha-en-nahili-655322303/' },
  { name: 'Mouad Zemzoumi', photo: 'mouad_zemzoumi.webp', category: 'committee', url: 'https://www.linkedin.com/in/mouad-zemzoumi-a21a9128a/' },
  { name: 'Ali Noufli', photo: 'ali_noufli.webp', category: 'committee' },
  { name: 'Amine Hbar', photo: 'amine_hbar.webp', category: 'committee', url: 'https://www.linkedin.com/in/amine-hbar-0748a2246/' },
  { name: 'FatimaZahra Moudakir', photo: 'fatima_zahra_moudakir.webp', category: 'committee', url: 'https://www.linkedin.com/in/fatima-zahra-moudakir-615527246/' },
  { name: 'Achraf El Khamsi', photo: 'achraf_el_khamsi.webp', category: 'committee', url: 'https://www.linkedin.com/in/achrafelkhamsi/' },
  { name: 'Omar Fathallah', photo: 'omar_fathallah.webp', category: 'committee', url: 'https://www.linkedin.com/in/omar-fathallah-/' },
  { name: 'Souhail El Bakkar', photo: 'souhail_el_bakkare.webp', category: 'committee', url: 'https://www.linkedin.com/in/souhail-elbakkar-9aab2a284/' },
  { name: 'Wassel Ben Yahia', photo: 'wassel_benyahya.webp', category: 'committee', url: 'https://www.linkedin.com/in/wassel-ben-yahia-2b14aa244/' },
  { name: 'Abdelkayoum Kaddouri', photo: 'abdelkayoum_kaddouri.webp', category: 'committee', url: 'https://www.linkedin.com/in/abdelkayoum-kaddouri-1213ab321/' },
  { name: 'Islam Bouikiri', photo: 'islam_bouikiri.webp', category: 'committee', url: 'https://www.linkedin.com/in/islam-bouikiri-630814281/' },
  { name: 'Ismail Bouhaj', photo: 'ismail_bouhaj.webp', category: 'committee', url: 'https://www.linkedin.com/in/ismail-bouhaj-240745235/' },
  { name: 'Nour El Houda El Bouz', photo: 'nour_el_houda_el_bouz.webp', category: 'committee', url: 'https://www.linkedin.com/in/el-bouz-nour-el-houda-631425308/' },
  { name: 'Rania Daya', photo: 'rania_daya.webp', category: 'committee', url: 'https://www.linkedin.com/in/rania-daya-09b758296/' },
  { name: 'Manal Saoui', photo: 'manal_saoui.webp', category: 'committee', url: 'https://www.linkedin.com/in/manal-saoui/' },
  { name: 'Mohammed Younes El Gueddari', photo: 'mohammed_younes_gueddari.webp', category: 'committee', url: 'https://www.linkedin.com/in/mohammed-younes-gueddari-4299b6147/' },
  // Same person and photo as in the committee: the photo document is reused
  { name: 'Achraf El Khamsi', photo: 'achraf_el_khamsi.webp', category: 'web', url: 'https://www.linkedin.com/in/achrafelkhamsi/' },
  { name: 'Ayoub Bennouna', photo: 'ayoub_bennouna.webp', category: 'design', url: 'https://www.ayoubbennouna.com/' },
]

const seed = async () => {
  const payload = await getPayload({ config })

  // Categories
  const categoryIds = {} as Record<CategoryKey, number | string>
  for (const category of categories) {
    const existing = await payload.find({
      collection: 'organizer-categories',
      where: { name: { equals: category.name } },
      limit: 1,
    })
    const doc =
      existing.docs[0] ??
      (await payload.create({
        collection: 'organizer-categories',
        data: { name: category.name, order: category.order },
      }))
    categoryIds[category.key] = doc.id
    console.log(`${existing.docs[0] ? '=' : '+'} category ${category.name}`)
  }

  // Photos (one upload per file, shared when a person appears in several categories)
  const photoIds = new Map<string, number | string>()
  for (const { name, photo } of organizers) {
    if (photoIds.has(photo)) continue
    // Matched by alt (the person's name), not filename: Payload appends "-1", "-2"…
    // to the filename when one with the same name already exists in storage
    const existing = await payload.find({
      collection: 'organizer-photos',
      where: { alt: { equals: name } },
      limit: 1,
    })
    const doc =
      existing.docs[0] ??
      (await payload.create({
        collection: 'organizer-photos',
        data: { alt: name },
        filePath: path.join(PHOTOS_DIR, photo),
      }))
    photoIds.set(photo, doc.id)
    console.log(`${existing.docs[0] ? '=' : '+'} photo ${photo}`)
  }

  // Organizers
  let created = 0
  for (const organizer of organizers) {
    const existing = await payload.find({
      collection: 'organizers',
      where: {
        and: [
          { fullName: { equals: organizer.name } },
          { category: { equals: categoryIds[organizer.category] } },
        ],
      },
      limit: 1,
    })
    if (existing.docs[0]) continue
    await payload.create({
      collection: 'organizers',
      data: {
        fullName: organizer.name,
        portfolioUrl: organizer.url,
        photo: photoIds.get(organizer.photo) as number,
        category: categoryIds[organizer.category] as number,
      },
    })
    created++
  }

  console.log(`\nDone: ${created} organizer(s) created, ${organizers.length - created} already present.`)
}

// `payload run` exits as soon as the module import resolves, so the seed has to
// be awaited at the top level. The front tsconfig's module target flags that.
// @ts-expect-error TS1378: top-level await
await seed()
process.exit(0)
