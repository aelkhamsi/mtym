import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import PartnerCard from './partner-card'
import PartnersTabs, { isPartnerScope } from './partners-tabs'

export const dynamic = 'force-dynamic'

type Partner = {
  id: string
  name: string
  imageSrc: string
  imageAlt: string
  imageWidth: number
  imageHeight: number
  description: any
  order: number
  categoryId: string | null
}

type CategorySection = {
  id: string
  name: string
  partners: Partner[]
}

type Props = {
  searchParams: Promise<{ type?: string | string[] }>
}

export default async function PartnersPage({ searchParams }: Props) {
  const { type } = await searchParams
  if (!isPartnerScope(type)) redirect('/partners?type=national')
  const scope = type

  const payload = await getPayload({ config })

  const [partnersResult, categoriesResult] = await Promise.all([
    payload.find({
      collection: 'partners',
      limit: 500,
      depth: 1,
      where: { scope: { equals: scope } },
    }),
    payload.find({
      collection: 'partner-categories',
      limit: 200,
      sort: 'order',
    }),
  ])

  const partners: Partner[] = partnersResult.docs.map((doc) => {
    const logo = doc.logo && typeof doc.logo === 'object' ? doc.logo : null
    const card = logo?.sizes?.card
    const imageSrc =
      (card?.url as string | undefined) ?? (logo?.url as string | undefined) ?? ''
    const imageWidth =
      (card?.width as number | undefined) ?? (logo?.width as number | undefined) ?? 600
    const imageHeight =
      (card?.height as number | undefined) ?? (logo?.height as number | undefined) ?? 400

    const categoryId =
      doc.category && typeof doc.category === 'object'
        ? String(doc.category.id)
        : doc.category != null
          ? String(doc.category)
          : null

    return {
      id: String(doc.id),
      name: doc.name,
      imageSrc,
      imageAlt: (logo?.alt as string | undefined) || doc.name,
      imageWidth,
      imageHeight,
      description: doc.description,
      order: typeof doc.order === 'number' ? doc.order : 0,
      categoryId,
    }
  })

  const sections: CategorySection[] = categoriesResult.docs
    .map((category) => ({
      id: String(category.id),
      name: category.name as string,
      partners: partners
        .filter((p) => p.categoryId === String(category.id))
        .sort((a, b) => a.order - b.order),
    }))
    .filter((section) => section.partners.length > 0)

  return (
    <div className="w-full bg-white px-6 md:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 pb-24 pt-28 md:gap-20 md:pt-32">
        {/* Page header */}
        <header className="flex flex-col gap-5">
          <span className="w-fit rounded-full bg-[#F6A806]/15 px-3 py-1 text-xs font-bold text-[#7A5403]">
            Partenaires
          </span>
          <h1 className="font-neco text-4xl font-bold leading-tight text-[#244B3A] md:text-5xl">
            Nos partenaires
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-gray-600">
            Organisateurs, partenaires et établissements hôtes : ils rendent possible le Moroccan Tournament of Young Mathematicians.
          </p>
          <div className="pt-2">
            <PartnersTabs current={scope} />
          </div>
        </header>

        {sections.length === 0 ? (
          <p className="rounded-3xl border border-gray-100 bg-[#F9FAFB] p-12 text-center text-gray-500">
            Nos partenaires seront bientôt annoncés.
          </p>
        ) : (
          sections.map((section) => {
            const single = section.partners.length === 1
            return (
              <section
                key={`${scope}-${section.id}`}
                className="flex flex-col gap-8 animate-fade-up opacity-0"
                style={{ animationDelay: '0.15s', animationFillMode: 'forwards' }}
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 pb-4">
                  <h2 className="font-neco text-2xl font-bold leading-tight text-[#244B3A] md:text-3xl">
                    {section.name}
                  </h2>
                  <span className="font-mono text-xs tracking-[0.18em] text-[#7A5403]">
                    {String(section.partners.length).padStart(2, '0')}
                  </span>
                </div>

                <div className={single ? '' : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'}>
                  {section.partners.map((partner) => (
                    <PartnerCard
                      key={partner.id}
                      imageSrc={partner.imageSrc}
                      imageAlt={partner.imageAlt}
                      imageWidth={partner.imageWidth}
                      imageHeight={partner.imageHeight}
                      description={partner.description}
                      layout={single ? 'horizontal' : 'vertical'}
                    />
                  ))}
                </div>
              </section>
            )
          })
        )}
      </div>
    </div>
  )
}
