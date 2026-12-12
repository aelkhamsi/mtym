import Link from "next/link";
import { ReactNode } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import CtaButton from '../cta/cta-button';

type Step = {
  title: string
  deadline: string
  description: ReactNode
  action: ReactNode
}

const steps: Step[] = [
  {
    title: 'Soumets ta candidature',
    deadline: 'Avant le 30 juillet 2026',
    description: 'Vous devez remplir et soumettre votre candidature de façon individuelle.',
    action: <CtaButton label="Candidature" />,
  },
  {
    title: 'Crée ou rejoins ton équipe',
    deadline: 'Avant le 30 juillet 2026',
    description: 'Vous devez créer votre propre équipe ou rejoindre une équipe déjà existante.',
    action: <CtaButton label="Équipe" href="/profile/team" />,
  },
  {
    title: 'Résous les problèmes',
    deadline: 'Rapport avant le 7 septembre 2026',
    description: (
      <>
        Les participant·es ayant soumis un dossier complet et intégré·es à une équipe de 3 à 5 membres peuvent dès à présent commencer à travailler sur les problèmes, rédiger leur rapport et le soumettre.
      </>
    ),
    action: (
      <Link
        href="/tournament-format"
        className="group inline-flex h-11 items-center gap-2 font-semibold text-[#244B3A] underline-offset-[6px] hover:underline"
      >
        En savoir plus
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    ),
  },
]

const StepCard = ({ step, index }: { step: Step; index: number }) => (
  <li className="flex flex-col gap-5 rounded-3xl border border-gray-100 bg-[#F9FAFB] p-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#244B3A] font-neco text-xl font-bold text-white">
        {index + 1}
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E6] px-3 py-1 text-xs font-semibold text-[#9A6A04]">
        <CalendarDays className="h-3.5 w-3.5" />
        {step.deadline}
      </span>
    </div>

    <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
    <p className="leading-relaxed text-gray-600">{step.description}</p>

    {/* Pinned to the bottom so the actions line up across cards */}
    <div className="mt-auto pt-2">{step.action}</div>
  </li>
)

const FourthSection = () => {
  return (
    <section className="w-full bg-white px-6 md:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 pb-24 pt-16 md:gap-16 md:pt-20">

        {/* Header */}
        <div className="flex flex-col gap-4">
          <span className="w-fit rounded-full bg-[#629F73]/10 px-3 py-1 text-xs font-bold text-[#244B3A]">
            Participer
          </span>
          <h2 className="font-neco text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
            Comment participer ?
          </h2>
        </div>

        {/* Steps */}
        <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <StepCard key={step.title} step={step} index={index} />
          ))}
        </ol>

        {/* Tutorial video */}
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
          <p className="text-center text-sm font-semibold uppercase tracking-wider text-gray-500">
            Tutoriel vidéo
          </p>
          <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-gray-100 bg-gray-100 shadow-sm">
            <iframe
              className="absolute inset-0 h-full w-full"
              src="https://www.youtube.com/embed/4FmoWRmPn64?si=33vWIDqmvNKTE7lu"
              title="Tutoriel MTYM"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default FourthSection
