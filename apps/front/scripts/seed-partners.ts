/**
 * Seed the Payload partner collections (partner-categories, partner-logos,
 * partners) so /partners has realistic content in a fresh local database.
 *
 * The lineup and logos mirror the homepage partners section
 * (app/components/homepage/sponsors-section.tsx). Descriptions come from the old
 * hard-coded /partners page (git 2fb8a8b) where one existed; the others are
 * short example texts to review in /admin before relying on them.
 *
 * Logos are uploaded through Payload's Local API (webp conversion, "card"
 * size, MinIO/S3 when MINIO_ENDPOINT is set). Local files come from
 * public/images/logos/; the others are downloaded from s3.mathmaroc.org.
 *
 * Idempotent: categories are matched by name, logos by alt and partners by
 * name + category, so it is safe to run several times.
 *
 * Run from apps/front:
 *   pnpm payload run scripts/seed-partners.ts
 *
 * It writes to whatever DATABASE_URL / MINIO_* point to in apps/front/.env:
 * check they are local before running it.
 */
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '@payload-config'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const LOGOS_DIR = path.resolve(dirname, '../public/images/logos')
const REMOTE = 'https://s3.mathmaroc.org/mtym-s3/partner-logos/'

const categories = [
  { key: 'organizer', name: 'Organisateur', order: 1 },
  { key: 'coorganizer', name: 'Co-organisateur', order: 2 },
  { key: 'official', name: 'Partenaire officiel', order: 3 },
  { key: 'partners', name: 'Partenaires', order: 4 },
  { key: 'hosts', name: 'Établissements hôtes', order: 5 },
  { key: 'sponsors', name: 'Sponsors', order: 6 },
] as const

type CategoryKey = (typeof categories)[number]['key']
type Scope = 'regional' | 'national'

type PartnerSeed = {
  name: string
  category: CategoryKey
  scope: Scope[]
  // Local file name in public/images/logos/, or a full URL
  logo: string
  // One string per paragraph; **text** is rendered bold
  description: string[]
}

const BOTH: Scope[] = ['regional', 'national']

const partners: PartnerSeed[] = [
  {
    name: 'Math&Maroc',
    category: 'organizer',
    scope: BOTH,
    logo: 'mm.png',
    description: [
      '**Math&Maroc** est une association à but non lucratif créée en 2016 par de jeunes Marocains souhaitant redonner à la collectivité.',
      '**Notre mission** est de promouvoir les mathématiques et les sciences au Maroc, et ainsi guider les jeunes vers l’excellence.',
      '**Math&Maroc** organise le **MTYM** depuis sa première édition en mai 2024.',
    ],
  },
  {
    name: 'Université Al Akhawayn',
    category: 'coorganizer',
    scope: ['national'],
    logo: 'aui.png',
    description: [
      'L’**Université Al Akhawayn (AUI)** est une institution d’élite au Maroc, reconnue pour son excellence académique. Elle forme des leaders ouverts sur le monde, dans un cadre multiculturel et moderne.',
      'L’**AUI** co-organise le Tournoi National du **MTYM** avec **Math&Maroc**.',
    ],
  },
  {
    name: 'Adria Business & Technology',
    category: 'official',
    scope: BOTH,
    logo: 'adria.png',
    description: [
      '**Adria Business & Technology** est un expert dans l’édition et l’intégration des logiciels destinés aux institutions financières.',
      'Il s’agit du **partenaire officiel** de **Math&Maroc**, qui a permis à la majorité de nos événements de voir le jour.',
    ],
  },
  {
    name: 'CDG',
    category: 'partners',
    scope: BOTH,
    logo: 'CDG.png',
    description: [
      'La **Caisse de Dépôt et de Gestion du Maroc (CDG)** incarne un pilier stratégique du développement national, œuvrant avec vision au service de l’intérêt général.',
      'Par son engagement durable et sa capacité à structurer des projets d’envergure, la CDG contribue activement à bâtir le Maroc de demain.',
    ],
  },
  {
    name: 'CDG Capital',
    category: 'partners',
    scope: BOTH,
    logo: 'cdg_capital.webp',
    description: [
      '**CDG Capital** est la banque d’investissement du groupe CDG.',
      'Elle soutient le **MTYM** aux côtés de la CDG.',
    ],
  },
  {
    name: 'UM6P',
    category: 'hosts',
    scope: ['regional'],
    logo: `${REMOTE}UM6P_wordmark_(2024)%20(1).svg`,
    description: [
      'L’**Université Mohammed VI Polytechnique (UM6P)** accueille l’un des Tournois Régionaux du **MTYM**.',
    ],
  },
  {
    name: 'Université Privée de Fès',
    category: 'hosts',
    scope: ['regional'],
    logo: `${REMOTE}UPF%20(1)-600x357.webp`,
    description: [
      'L’**Université Privée de Fès (UPF)** accueille l’un des Tournois Régionaux du **MTYM**.',
    ],
  },
  {
    name: 'Université Internationale de Casablanca',
    category: 'hosts',
    scope: ['regional'],
    logo: `${REMOTE}New-Logo-UIC-H-600x158.webp`,
    description: [
      'L’**Université Internationale de Casablanca (UIC)** accueille l’un des Tournois Régionaux du **MTYM**.',
    ],
  },
  {
    name: 'LYMED',
    category: 'hosts',
    scope: ['regional'],
    logo: `${REMOTE}LOGO%20DEF%20variante%20chartique-12%20(1)-600x220.webp`,
    description: ['**LYMED** accueille l’un des Tournois Régionaux du **MTYM**.'],
  },
  {
    name: 'Fondation Omar Ibn Abdelaziz',
    category: 'hosts',
    scope: ['regional'],
    logo: `${REMOTE}834ddcbe-e186-4fda-92d3-3f72885c9e83-foia_logo-511x400.webp`,
    description: [
      'La **Fondation Omar Ibn Abdelaziz** accueille l’un des Tournois Régionaux du **MTYM**.',
    ],
  },
  {
    name: 'Lycée Annayir',
    category: 'hosts',
    scope: ['regional'],
    logo: `${REMOTE}images%20(2)-400x400.webp`,
    description: ['Le **Lycée Annayir** accueille l’un des Tournois Régionaux du **MTYM**.'],
  },
  {
    name: 'Afretec Network',
    category: 'sponsors',
    scope: ['national'],
    logo: `${REMOTE}WhatsApp%20Image%202026-11-27%20at%2000.48.39-400x400.webp`,
    description: [
      '**Afretec** est un réseau panafricain d’universités technologiques, mené par Carnegie Mellon University Africa, pour accélérer la transformation numérique du continent.',
      'Il favorise l’enseignement, la recherche et l’entrepreneuriat inclusifs en ingénierie et technologie.',
    ],
  },
  {
    name: 'AtlantaSanad',
    category: 'sponsors',
    scope: ['national'],
    logo: 'atlantasanad.webp',
    description: [
      '**AtlantaSanad** est une compagnie d’assurance marocaine.',
      'Elle soutient le **MTYM** en tant que sponsor.',
    ],
  },
]

// Builds the Lexical JSON the `description` richText field stores
const toRichText = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: paragraphs.map((paragraph) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      textStyle: '',
      children: paragraph
        .split(/(\*\*[^*]+\*\*)/)
        .filter(Boolean)
        .map((part) => {
          const bold = part.startsWith('**') && part.endsWith('**')
          return {
            type: 'text',
            text: bold ? part.slice(2, -2) : part,
            format: bold ? 1 : 0,
            mode: 'normal',
            style: '',
            detail: 0,
            version: 1,
          }
        }),
    })),
  },
})

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
}

const loadLogo = async (logo: string) => {
  const isRemote = /^https?:\/\//.test(logo)
  const name = decodeURIComponent(path.basename(isRemote ? new URL(logo).pathname : logo))
  let data: Buffer
  if (isRemote) {
    const response = await fetch(logo)
    if (!response.ok) throw new Error(`Download failed (${response.status}): ${logo}`)
    data = Buffer.from(await response.arrayBuffer())
  } else {
    data = await fs.readFile(path.join(LOGOS_DIR, logo))
  }
  const mimetype = MIME[path.extname(name).toLowerCase()] ?? 'application/octet-stream'
  return { data, mimetype, name, size: data.length }
}

const seed = async () => {
  const payload = await getPayload({ config })

  const categoryIds = {} as Record<CategoryKey, number>
  for (const category of categories) {
    const existing = await payload.find({
      collection: 'partner-categories',
      where: { name: { equals: category.name } },
      limit: 1,
    })
    const doc =
      existing.docs[0] ??
      (await payload.create({
        collection: 'partner-categories',
        data: { name: category.name, order: category.order },
      }))
    categoryIds[category.key] = doc.id as number
    console.log(`${existing.docs[0] ? '=' : '+'} category ${category.name}`)
  }

  let created = 0
  for (let index = 0; index < partners.length; index++) {
    const partner = partners[index]
    const existingPartner = await payload.find({
      collection: 'partners',
      where: {
        and: [
          { name: { equals: partner.name } },
          { category: { equals: categoryIds[partner.category] } },
        ],
      },
      limit: 1,
    })
    if (existingPartner.docs[0]) continue

    // Matched by alt, not filename: Payload renames files on collisions
    const existingLogo = await payload.find({
      collection: 'partner-logos',
      where: { alt: { equals: partner.name } },
      limit: 1,
    })
    const logo =
      existingLogo.docs[0] ??
      (await payload.create({
        collection: 'partner-logos',
        data: { alt: partner.name },
        file: await loadLogo(partner.logo),
      }))

    await payload.create({
      collection: 'partners',
      data: {
        name: partner.name,
        logo: logo.id as number,
        category: categoryIds[partner.category],
        scope: partner.scope,
        order: index,
        description: toRichText(partner.description) as any,
      },
    })
    console.log(`+ partner ${partner.name}`)
    created++
  }

  console.log(`\nDone: ${created} partner(s) created, ${partners.length - created} already present.`)
}

// `payload run` exits as soon as the module import resolves, so the seed has to
// be awaited at the top level. The front tsconfig's module target flags that.
// @ts-expect-error TS1378: top-level await
await seed()
process.exit(0)
