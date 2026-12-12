import Image from "next/image"
import { cn } from "@mdm/utils"
import TransitionBorder from "./transition-border"

type Pillar = {
  title: string
  image: string
  className: string
  sizes: string
}

// Bento layout: on desktop the competition tile takes a 2×2 block,
// conferences a 2×1 block, and the last two a single cell each.
const pillars: Pillar[] = [
  {
    title: 'Compétition de Math',
    image: '/images/homepage/slideshow/competition2.webp',
    className: 'sm:col-span-2 lg:row-span-2',
    sizes: '(max-width: 1024px) 100vw, 50vw',
  },
  {
    title: 'Conférences & Panel',
    image: '/images/homepage/slideshow/conference_amine.webp',
    className: 'sm:col-span-2',
    sizes: '(max-width: 1024px) 100vw, 50vw',
  },
  {
    title: 'Workshops',
    image: '/images/homepage/slideshow/workshop_math.webp',
    className: '',
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw',
  },
  {
    title: 'Jeux & Divertissements',
    image: '/images/homepage/slideshow/board_games.webp',
    className: '',
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw',
  },
]

const PillarCard = ({ pillar, index }: { pillar: Pillar; index: number }) => (
  <div
    className={cn(
      'group relative h-64 overflow-hidden rounded-3xl border border-white/10 bg-[#0D1812] sm:h-72 lg:h-auto',
      pillar.className,
    )}
  >
    <Image
      src={pillar.image}
      alt=""
      fill
      sizes={pillar.sizes}
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-[#122019] via-[#122019]/40 to-transparent" />

    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
      <h3 className="text-xl font-bold text-white md:text-2xl">{pillar.title}</h3>
      <span className="font-mono text-xs text-[#F6A806]">{String(index + 1).padStart(2, '0')}</span>
    </div>
  </div>
)

const ThirdSection = () => {
  return (
    <>
      <TransitionBorder position="top" />

      <section className="relative overflow-hidden bg-[#122019] px-6 text-white md:px-8">
        {/* Ceremony photo behind the header: solid at the top so it blends into the
            transition border, fades in, then fades out before the grid */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[36rem]">
          <Image
            src="/images/homepage/opening_ceremony.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#122019_0%,rgba(18,32,25,0.3)_35%,rgba(18,32,25,0.75)_70%,#122019_100%)]" />
        </div>

        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-12 pb-20 pt-14 md:gap-14 md:pt-20">
          <div className="flex flex-col gap-4">
            <span className="w-fit rounded-full bg-[#F6A806]/10 px-3 py-1 text-xs font-bold text-[#F6A806]">
              Au programme
            </span>
            <h2 className="font-neco text-3xl font-bold leading-tight text-[#F6A806] md:text-4xl">
              Votre aventure MTYM
            </h2>
            <p className="max-w-2xl text-lg leading-relaxed text-white/70">
              Tous les piliers qui font de MTYM une expérience unique
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[36rem] lg:grid-cols-4 lg:grid-rows-2">
            {pillars.map((pillar, index) => (
              <PillarCard key={pillar.title} pillar={pillar} index={index} />
            ))}
          </div>
        </div>
      </section>

      <TransitionBorder position="bottom" />
    </>
  )
}

export default ThirdSection
