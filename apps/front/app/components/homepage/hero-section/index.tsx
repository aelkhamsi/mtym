import Image from 'next/image'
import FaqButton from '../../cta/faq-button'
import RegulationButton from '../../cta/regulation-button'
import CtaButton from '../../cta/cta-button'
import ProblemsButton from '../../cta/problems-button'
import TransitionBorder from '../transition-border'
import HeroSectionSeparator from './hero-section-separator'
import HeroSectionTitle from './hero-section-title'

const HeroSection = () => {
  return (
    <>
      <section className="relative overflow-hidden bg-[linear-gradient(to_bottom,#244B3A,#244B3A,#122019)] px-6 md:px-8">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <Image
            src="/images/homepage/slideshow/amphi.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-[0.12] mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_38%,rgba(246,168,6,0.16),transparent_70%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(36,75,58,0.6)_0%,transparent_40%,transparent_70%,#122019_100%)]" />
        </div>

        <div
          className="relative mx-auto flex min-h-[65svh] w-full max-w-7xl flex-col items-center justify-center gap-7 pb-14 pt-24 text-center animate-fade-up opacity-0"
          style={{ animationDelay: "0.30s", animationFillMode: "forwards" }}
        >
          <div className="flex w-full flex-col items-center gap-6">
            <Image
              src="/images/logos/mtym.svg"
              alt="MTYM logo"
              width={420}
              height={86}
              priority
              className="h-auto w-64 sm:w-80 md:w-[26rem]"
            />
            <HeroSectionSeparator />
          </div>

          <div className="flex flex-col items-center gap-4">
            <HeroSectionTitle />
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <ProblemsButton />
            <CtaButton />
            <RegulationButton />
            <FaqButton />
          </div>
        </div>
      </section>

      <TransitionBorder position="bottom" />
    </>
  )
}

export default HeroSection
