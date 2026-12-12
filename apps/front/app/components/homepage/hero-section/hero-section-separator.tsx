// Glowing orange line under the logo. Sized to its container so it never overflows on mobile.
const HeroSectionSeparator = () => {
  return (
    <div className="relative h-[5px] w-full max-w-2xl" aria-hidden>
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#F6A806] to-transparent blur-sm" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F6A806] to-transparent" />
      <div className="absolute inset-x-[25%] top-0 h-[5px] bg-gradient-to-r from-transparent via-[#F6A806] to-transparent blur-sm" />
      <div className="absolute inset-x-[25%] top-0 h-px bg-gradient-to-r from-transparent via-[#F6A806] to-transparent" />
    </div>
  )
}

export default HeroSectionSeparator
