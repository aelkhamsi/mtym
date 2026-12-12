// SponsorsSection.tsx
// One bento grid: each group is a bordered block with a small mono label,
// and every logo is its own (optionally clickable) tile.

export type PartnerLogo = {
  src: string
  alt: string
  width: number
  href?: string
}

export type PartnerGroup = {
  label: string
  logos: PartnerLogo[]
  size?: 1 | 2 | 3
  span?: number
  highlighted?: boolean
}

type SponsorsSectionProps = {
  title?: string
  description?: string
}

const MD_SPAN: Record<number, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
  6: 'md:col-span-6',
  7: 'md:col-span-7',
  8: 'md:col-span-8',
  9: 'md:col-span-9',
  10: 'md:col-span-10',
  11: 'md:col-span-11',
  12: 'md:col-span-12',
}

const MD_COLS: Record<number, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
}

const SM_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
}

const TILE_SPAN = { 1: 6, 2: 4, 3: 3 } as const

const TILE_HEIGHT = {
  1: 'h-40 md:h-[220px] p-8',
  2: 'h-36 md:h-40 p-7',
  3: 'h-28 md:h-[120px] p-4',
} as const

const LOGO_MAX_H = {
  1: 'max-h-[120px]',
  2: 'max-h-[84px]',
  3: 'max-h-[80px]',
} as const

const groups: PartnerGroup[] = [
  { label: 'Organisé par', size: 1, logos: [{ src: '/images/logos/mm.png', alt: 'Math&Maroc', width: 160, href: 'https://mathmaroc.org' }] },
  { label: 'Co-organisateur · Tournoi national', size: 1, logos: [{ src: '/images/logos/aui.png', alt: 'Université Al Akhawayn', width: 180, href: 'https://aui.ma/' }] },
  { label: 'Partenaire officiel', size: 2, logos: [{ src: '/images/logos/adria.png', alt: 'Adria', width: 180, href: 'https://adria-bt.com/' }] },
  { label: 'Partenaires', size: 2, logos: [
    { src: '/images/logos/CDG.png', alt: 'CDG', width: 130, href: 'https://www.cdg.ma/' },
    { src: '/images/logos/cdg_capital.webp', alt: 'CDG Capital', width: 240, href: 'https://www.cdgcapital.ma/' },
  ] },
  { label: 'Établissements hôtes · Tournois régionaux', size: 3, span: 9, logos: [
    { src: 'https://s3.mathmaroc.org/mtym-s3/partner-logos/UM6P_wordmark_(2024)%20(1).svg', alt: 'UM6P', width: 120, href: 'https://um6p.ma/' },
    { src: 'https://s3.mathmaroc.org/mtym-s3/partner-logos/UPF%20(1)-600x357.webp', alt: 'Université Privée de Fès', width: 135, href: 'https://upf.ac.ma/' },
    { src: 'https://s3.mathmaroc.org/mtym-s3/partner-logos/New-Logo-UIC-H-600x158.webp', alt: 'Université Internationale de Casablanca', width: 220, href: 'https://uic.ac.ma/' },
    { src: 'https://s3.mathmaroc.org/mtym-s3/partner-logos/LOGO%20DEF%20variante%20chartique-12%20(1)-600x220.webp', alt: 'LYMED', width: 200, href: 'https://www.lymed.ma/' },
    { src: 'https://s3.mathmaroc.org/mtym-s3/partner-logos/834ddcbe-e186-4fda-92d3-3f72885c9e83-foia_logo-511x400.webp', alt: 'Fondation Omar Ibn Abdelaziz', width: 100, href: 'https://foia.ma/_/' },
    { src: 'https://s3.mathmaroc.org/mtym-s3/partner-logos/images%20(2)-400x400.webp', alt: 'Lycée Annayir', width: 80 },
  ] },
  { label: 'Sponsors', size: 3, span: 3, logos: [
    { src: 'https://s3.mathmaroc.org/mtym-s3/partner-logos/WhatsApp%20Image%202026-11-27%20at%2000.48.39-400x400.webp', alt: 'Afretec Network', width: 80, href: 'https://aui.ma/afretec-network' },
    { src: '/images/logos/atlantasanad.webp', alt: 'AtlantaSanad', width: 220, href: 'https://www.atlantasanad.ma/' },
  ] },
]

function LogoTile({ logo, size }: { logo: PartnerLogo; size: 1 | 2 | 3 }) {
  const base = `flex items-center justify-center bg-white ${TILE_HEIGHT[size]}`

  const img = (
    <img
      src={logo.src}
      alt={logo.alt}
      style={{ width: logo.width }}
      className={`h-auto max-w-full object-contain ${LOGO_MAX_H[size]} opacity-80 transition-opacity duration-200 group-hover/tile:opacity-100`}
      loading="lazy"
    />
  )

  if (!logo.href) return <div className={base}>{img}</div>

  return (
    <a
      href={logo.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} group/tile transition-colors duration-200 hover:bg-[#F7FAF8] focus-visible:relative focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#629F73]`}
    >
      {img}
    </a>
  )
}

function Group({ group }: { group: PartnerGroup }) {
  const size = group.size ?? 2
  const tileSpan = TILE_SPAN[size]
  const span = Math.min(12, group.span ?? group.logos.length * tileSpan)
  const mdCols = Math.max(1, Math.min(4, Math.round(span / tileSpan)))
  const smCols = Math.min(2, group.logos.length)
  const highlighted = group.highlighted ?? size === 1

  return (
    <div
      className={`col-span-12 ${MD_SPAN[span]} flex flex-col border bg-white ${
        highlighted ? 'border-[#C9DCCD] border-t-2 border-t-[#F6A806]' : 'border-[#E1E9E3]'
      }`}
    >
      <div
        className={`flex items-center justify-between border-b px-5 py-3.5 font-mono text-xs uppercase tracking-[0.18em] ${
          highlighted ? 'border-[#C9DCCD] text-[#244B3A]' : 'border-[#E1E9E3] text-[#5B6B61]'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 shrink-0 bg-[#F6A806]" aria-hidden />
          {group.label}
        </span>
        {group.logos.length > 3 && (
          <span className="text-[#7A5403]">{String(group.logos.length).padStart(2, '0')}</span>
        )}
      </div>

      {/* gap-px over a colored background draws the hairlines between tiles */}
      <div className={`grid flex-1 gap-px bg-[#E1E9E3] ${SM_COLS[smCols]} ${MD_COLS[mdCols]}`}>
        {group.logos.map((logo) => (
          <LogoTile key={logo.alt} logo={logo} size={size} />
        ))}
      </div>
    </div>
  )
}

export default function SponsorsSection({
  title = 'Derrière MTYM',
  description = "Organisateurs, partenaires et établissements hôtes : ils rendent possible le Moroccan Tournament of Young Mathematicians.",
}: SponsorsSectionProps) {
  return (
    <section className="bg-[#F3F7F4] px-6 py-20 text-[#122019] md:px-8 md:py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 md:gap-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-3xl flex-col gap-4">
            <span className="w-fit rounded-full bg-[#F6A806]/15 px-3 py-1 text-xs font-bold text-[#7A5403]">
              Partenaires
            </span>
            <h2 className="font-neco text-3xl font-bold leading-tight text-[#244B3A] md:text-4xl">
              {title}
            </h2>
            {description && <p className="text-lg leading-relaxed text-[#4B5B51]">{description}</p>}
          </div>
          
          <a
            href="/partners"
            className="py-2.5 text-lg font-medium text-[#244B3A] underline decoration-[#F6A806] decoration-2 underline-offset-[6px] transition-colors hover:decoration-[#244B3A]"
          >
            Tous nos partenaires
          </a>
        </div>

        <div className="grid grid-cols-12 gap-4">
          {groups.map((group) => (
            <Group key={group.label} group={group} />
          ))}
        </div>
      </div>
    </section>
  )
}
