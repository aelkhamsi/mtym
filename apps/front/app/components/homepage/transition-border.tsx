import { cn } from "@mdm/utils"

// Angled border between the white sections and the dark green (#122019) ones.
// "top": white above, dark below (overlaps the previous section by its height).
// "bottom": dark above, white below.
export const TransitionBorder = ({ position }: { position: 'top' | 'bottom' }) => {
  const top = position === 'top'
  return (
    <div className={cn('relative w-full flex justify-between h-11', top && '-mt-11')}>
      <div className={cn('mr-[calc(-1*(theme(spacing.8)-theme(spacing[1.5])))] h-11 flex-auto bg-[#122019]', !top && 'z-10')}></div>
      <div className="flex justify-between mx-auto w-full px-[1.6rem] sm:max-w-[40rem] md:max-w-[48rem] lg:max-w-[64rem] xl:max-w-[80rem]">
        {top ? (
          <>
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <polygon points="0,100 0,0 100,100" fill="#122019" />
              <polygon points="100,0 0,0 100,100" fill="#FFFFFF" />
            </svg>
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <polygon points="0,0 100,0 0,100" fill="#FFFFFF" />
              <polygon points="100,100 100,0 0,100" fill="#122019" />
            </svg>
          </>
        ) : (
          <>
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <polygon points="0,0 100,0 0,100" fill="#122019" />
              <polygon points="100,100 100,0 0,100" fill="#FFFFFF" />
            </svg>
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <polygon points="0,100 0,0 100,100" fill="#FFFFFF" />
              <polygon points="100,0 0,0 100,100" fill="#122019" />
            </svg>
          </>
        )}
      </div>
      <div className="ml-[calc(-1*(theme(spacing.8)-theme(spacing[1.5])))] h-11 flex-auto bg-[#122019]"></div>
    </div>
  )
}

export default TransitionBorder
