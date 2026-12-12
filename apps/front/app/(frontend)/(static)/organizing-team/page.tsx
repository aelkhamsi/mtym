import { getPayload } from 'payload'
import config from '@payload-config'
import Image from 'next/image'
import { shuffle } from '@mdm/utils'
import { ArrowUpRight } from 'lucide-react'

type Organizer = {
  id: string
  name: string
  imageSrc: string
  portfolioSrc?: string
}

type CategorySection = {
  id: string
  name: string
  members: Organizer[]
}

type Row =
  | { type: 'full'; section: CategorySection }
  | { type: 'group'; sections: CategorySection[] }

const SMALL_CATEGORY_MAX = 2

const groupSectionsIntoRows = (sections: CategorySection[]): Row[] => {
  const rows: Row[] = []
  let smallRun: CategorySection[] = []

  const flush = () => {
    if (smallRun.length > 0) {
      rows.push({ type: 'group', sections: smallRun })
      smallRun = []
    }
  }

  for (const section of sections) {
    if (section.members.length <= SMALL_CATEGORY_MAX) {
      smallRun.push(section)
    } else {
      flush()
      rows.push({ type: 'full', section })
    }
  }
  flush()

  return rows
}

const initials = (name: string) =>
  name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

const portfolioLabel = (url: string) =>
  url.includes('linkedin.com') ? 'LinkedIn' : 'Site web'

const Card = ({ person }: { person: Organizer }) => {
  const { name, imageSrc, portfolioSrc } = person

  const inner = (
    <>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F3F7F4]">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={name}
            fill
            unoptimized
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-neco text-3xl font-bold text-[#244B3A]/60">
            {initials(name)}
          </div>
        )}
      </div>

      <span
        className="h-1 w-8 rounded-full bg-[#F6A806] transition-all duration-300 group-hover:w-16"
        aria-hidden
      />

      <div className="flex flex-col gap-0.5">
        <span className="font-semibold leading-snug text-gray-900">{name}</span>
        {portfolioSrc && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 transition-colors group-hover:text-[#244B3A]">
            {portfolioLabel(portfolioSrc)}
            <ArrowUpRight className="h-3 w-3" />
          </span>
        )}
      </div>
    </>
  )

  if (!portfolioSrc) {
    return <li className="group flex flex-col gap-3">{inner}</li>
  }

  return (
    <li>
      <a
        href={portfolioSrc}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col gap-3 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#629F73]"
      >
        {inner}
      </a>
    </li>
  )
}

const CategoryHeader = ({ section }: { section: CategorySection }) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 pb-4">
    <h2 className="font-neco text-2xl font-bold leading-tight text-[#244B3A] md:text-3xl">
      {section.name}
    </h2>
    <span className="font-mono text-xs tracking-[0.18em] text-[#7A5403]">
      {String(section.members.length).padStart(2, '0')}
    </span>
  </div>
)

const CategoryBlock = ({ section }: { section: CategorySection }) => (
  <section className="flex flex-col gap-8">
    <CategoryHeader section={section} />
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
      {section.members.map((person) => (
        <Card key={person.id} person={person} />
      ))}
    </ul>
  </section>
)

const SmallCategoryBlock = ({ section }: { section: CategorySection }) => (
  <section className="flex flex-col gap-8">
    <CategoryHeader section={section} />
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10">
      {section.members.map((person) => (
        <Card key={person.id} person={person} />
      ))}
    </ul>
  </section>
)

export default async function OrganizingTeamPage() {
  const payload = await getPayload({ config })

  const [organizersResult, categoriesResult] = await Promise.all([
    payload.find({ collection: 'organizers', limit: 500, depth: 1 }),
    payload.find({
      collection: 'organizer-categories',
      limit: 200,
      sort: 'order',
    }),
  ])

  const organizers: (Organizer & { categoryId: string | null })[] =
    organizersResult.docs.map((doc) => {
      const photo =
        doc.photo && typeof doc.photo === 'object' ? doc.photo : null
      const imageSrc =
        (photo?.sizes?.card?.url as string | undefined) ??
        (photo?.url as string | undefined) ??
        ''

      const categoryId =
        doc.category && typeof doc.category === 'object'
          ? String(doc.category.id)
          : doc.category != null
            ? String(doc.category)
            : null

      return {
        id: String(doc.id),
        name: doc.fullName,
        portfolioSrc: doc.portfolioUrl || undefined,
        imageSrc,
        categoryId,
      }
    })

  // shuffling the members within each section to avoid implying any ranking
  const sections: CategorySection[] = categoriesResult.docs
    .map((category) => ({
      id: String(category.id),
      name: category.name as string,
      members: shuffle(
        organizers.filter((o) => o.categoryId === String(category.id)),
      ),
    }))
    .filter((section) => section.members.length > 0)

  const rows = groupSectionsIntoRows(sections)

  return (
    <div className="w-full bg-white px-6 md:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 pb-24 pt-28 md:gap-20 md:pt-32">
        {/* Page header */}
        <header className="flex flex-col gap-5">
          <span className="w-fit rounded-full bg-[#629F73]/10 px-3 py-1 text-xs font-bold text-[#244B3A]">
            Qui sommes-nous ?
          </span>
          <h1 className="font-neco text-4xl font-bold leading-tight text-[#244B3A] md:text-5xl">
            L&apos;équipe organisatrice
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-gray-600">
            Nous sommes des passionné·es de science, uni·es par le désir de partager et de former les leaders de demain.
            Notre vision est celle d&apos;un Maroc où chaque jeune a la possibilité de réaliser son plein potentiel grâce à une éducation de qualité.
          </p>
        </header>

        {rows.length === 0 ? (
          <p className="rounded-3xl border border-gray-100 bg-[#F9FAFB] p-12 text-center text-gray-500">
            L&apos;équipe sera bientôt dévoilée.
          </p>
        ) : (
          rows.map((row, i) =>
            row.type === 'full' ? (
              <CategoryBlock key={row.section.id} section={row.section} />
            ) : (
              <div
                key={`group-${i}`}
                className="grid grid-cols-1 gap-16 md:grid-cols-2 lg:grid-cols-3"
              >
                {row.sections.map((section) => (
                  <SmallCategoryBlock key={section.id} section={section} />
                ))}
              </div>
            ),
          )
        )}
      </div>
    </div>
  )
}
