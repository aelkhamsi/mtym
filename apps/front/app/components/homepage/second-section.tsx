"use client"

import dynamic from "next/dynamic";
import { ComponentType, ReactNode } from "react";
import { CalendarMDMIcon, GlitterIcon, LightbulbIcon, BookIcon, StarShineIcon } from '@mdm/ui'

const ImageStack = dynamic(() => import("../image-stack").then(m => m.ImageStack), {
  ssr: false,
  // Reserve the stack's height so the layout doesn't jump once it loads
  loading: () => <div className="h-80 sm:h-[26rem] lg:h-full lg:min-h-[28rem] w-full" />,
})

const images = [
  { name: 'Slideshow photo 1', src: '/images/homepage/slideshow/competition.webp' },
  { name: 'Slideshow photo 2', src: '/images/homepage/slideshow/amphi.webp' },
  { name: 'Slideshow photo 3', src: '/images/homepage/slideshow/workshop_ai.webp' },
  { name: 'Slideshow photo 4', src: '/images/homepage/slideshow/board_games.webp' },
  { name: 'Slideshow photo 5', src: '/images/homepage/slideshow/closing_ceremony.webp' },
  { name: 'Slideshow photo 6', src: '/images/homepage/slideshow/president_aui.webp' },
]

const stats = [
  { value: '+1000', label: 'participant·es aux tournois régionaux dans 9 villes du Maroc' },
  { value: '+150', label: 'étudiant·es au tournoi national (4 jours)' },
  { value: '3', label: 'éditions : une communauté en pleine croissance' },
  { value: '10', label: 'étudiant·es sélectionné·es pour ETEAM 2025 (Lyon) et 2026 (Lausanne)' },
]

const timeline = [
  { month: 'Octobre', title: 'Tournois régionaux', text: 'Dans 9 villes, ouverts à tous·tes les étudiant·es intéressé·es.' },
  { month: 'Décembre', title: 'Tournoi national', text: 'Les meilleures équipes du Maroc se retrouvent pour le trophée.' },
]

const activities = [
  'Débats scientifiques',
  'Ateliers en mathématiques, informatique et IA',
  "Sessions d'orientation",
  'Activités ludiques et conviviales',
]

const InfoChip = ({
  Icon,
  label,
  children,
}: {
  Icon: ComponentType<{ className?: string }>
  label: string
  children: ReactNode
}) => (
  <div className="flex items-center gap-2.5 rounded-full border border-gray-200 bg-white py-1.5 pl-2 pr-4 text-sm">
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FEF6E6]">
      <Icon className="h-4 w-4" />
    </span>
    <span className="text-gray-500">{label}</span>
    <span className="font-semibold text-gray-900">{children}</span>
  </div>
)

const FeatureCard = ({
  Icon,
  title,
  children,
}: {
  Icon: ComponentType<{ className?: string }>
  title: string
  children: ReactNode
}) => (
  <div className="flex flex-col gap-6 rounded-3xl border border-gray-100 bg-[#F9FAFB] p-8 md:p-10">
    <div className="flex items-center gap-4">
      <div className="w-fit rounded-full bg-[#629F73] p-[10px]">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-xl font-bold text-gray-900">{title}</h3>
    </div>
    {children}
  </div>
)

const SecondSection = () => {
  return (
    <section className="w-full bg-white px-6 md:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 pb-28 pt-16 md:gap-20 md:pt-24">

        {/* Intro + photos */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <span className="w-fit rounded-full bg-[#629F73]/10 px-3 py-1 text-xs font-bold text-[#244B3A]">
              Qu&apos;est-ce que le MTYM ?
            </span>

            <h2 className="font-neco text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
              MTYM, Les maths comme on ne les fait pas en classe
            </h2>

            <p className="text-lg leading-relaxed text-gray-800">
              Organisé par <span className="font-semibold">Math&amp;Maroc</span>, le <span className="font-semibold">Moroccan Tournament of Young Mathematicians (MTYM)</span> est la première compétition de recherche mathématique destinée aux lycéen·nes au Maroc et aux lycéen·nes marocain·nes scolarisé·es à l&apos;étranger.
            </p>

            <div className="space-y-4 leading-relaxed text-gray-600">
              <p>
                Le MTYM propose une approche des mathématiques différente du cadre scolaire traditionnel à travers des problèmes de recherche ouverts qui encouragent la curiosité, l&apos;esprit critique, la créativité et le travail collaboratif.
              </p>
              <p>
                Réunis en équipes de 3 à 5 élèves, les participant·es explorent ces problèmes pendant plusieurs mois avant de présenter et défendre leurs résultats devant d&apos;autres équipes et un·e jury lors des Tournois Régionaux puis du Tournoi National.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <InfoChip Icon={CalendarMDMIcon} label="Calendrier">
                Octobre → Décembre
              </InfoChip>
              <InfoChip Icon={BookIcon} label="Pour qui ?">
                Lycéen·nes · 2026-2027
              </InfoChip>
            </div>
          </div>

          {/* Stretches to the height of the text column on desktop */}
          <div className="w-full px-4 sm:px-8 lg:col-span-5 lg:px-0">
            <ImageStack
              images={images}
              autoplay={true}
              className="h-80 sm:h-[26rem] md:h-[26rem] lg:h-full lg:min-h-[28rem] md:max-w-lg lg:max-w-none"
            />
          </div>
        </div>

        {/* Key figures */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="w-fit rounded-full bg-[#629F73] p-2">
              <StarShineIcon className="h-5 w-5" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Chiffres clés</h3>
          </div>

          {/* gap-px over a colored background draws the dividers between tiles */}
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-gray-100 bg-gray-100 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.value} className="flex flex-col gap-2 bg-[#F9FAFB] p-8">
                <span className="font-neco text-4xl font-bold text-[#244B3A] md:text-5xl">
                  {stat.value}
                </span>
                <span className="text-sm leading-relaxed text-gray-600">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Format + experience */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FeatureCard Icon={GlitterIcon} title="Vers le trophée MTYM">
            <p className="leading-relaxed text-gray-600">
              Avec son format XXL, le MTYM est ouvert à tous·tes.
            </p>

            <ol className="relative flex flex-col gap-6 border-l-2 border-[#629F73]/30 pl-6">
              {timeline.map((step) => (
                <li key={step.month} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-[#F6A806] ring-4 ring-[#F9FAFB]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#629F73]">{step.month}</p>
                  <p className="font-semibold text-gray-900">{step.title}</p>
                  <p className="text-sm leading-relaxed text-gray-600">{step.text}</p>
                </li>
              ))}
            </ol>
          </FeatureCard>

          <FeatureCard Icon={LightbulbIcon} title="Une expérience unique">
            <p className="leading-relaxed text-gray-600">
              Plus qu&apos;une compétition, le MTYM est un espace d&apos;apprentissage et de rencontres. Au programme :
            </p>

            <ul className="flex flex-col gap-3">
              {activities.map((activity) => (
                <li
                  key={activity}
                  className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 text-sm font-medium text-gray-800"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#F6A806]" />
                  {activity}
                </li>
              ))}
            </ul>
          </FeatureCard>
        </div>
      </div>
    </section>
  )
}

export default SecondSection
