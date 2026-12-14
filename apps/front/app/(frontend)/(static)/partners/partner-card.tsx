import Image from 'next/image'
import { ColoredRichText } from '@/app/components/rich-text/colored-rich-text'
const LOGO_BASE_WIDTH = 150
const LOGO_RATIO_EXPONENT = 0.75

const logoDisplayWidth = (width: number, height: number) => {
  const ratio = width > 0 && height > 0 ? width / height : 1.5
  return Math.round(LOGO_BASE_WIDTH * ratio ** LOGO_RATIO_EXPONENT)
}

const PartnerCard = ({
  imageSrc,
  imageAlt,
  imageWidth,
  imageHeight,
  description,
  layout = 'vertical',
}: {
  imageSrc: string
  imageAlt: string
  imageWidth: number
  imageHeight: number
  description: any
  // "horizontal" puts the logo beside the text on desktop (used when a category has a single partner)
  layout?: 'vertical' | 'horizontal'
}) => {
  const horizontal = layout === 'horizontal'

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white transition-shadow duration-200 hover:shadow-md ${
        horizontal ? 'md:flex-row' : ''
      }`}
    >
      <div
        className={`flex h-52 shrink-0 items-center justify-center border-b border-gray-100 p-6 ${
          horizontal ? 'md:h-auto md:min-h-[13rem] md:w-80 md:border-b-0 md:border-r' : ''
        }`}
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={imageAlt}
            width={imageWidth}
            height={imageHeight}
            unoptimized
            className="max-h-40 max-w-full object-contain"
            style={{ width: logoDisplayWidth(imageWidth, imageHeight), height: 'auto' }}
          />
        ) : (
          <span className="font-neco text-xl font-bold text-[#244B3A]/60">{imageAlt}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4 p-6 md:p-8">
        <span className="h-1 w-8 rounded-full bg-[#F6A806]" aria-hidden />
        <ColoredRichText
          data={description}
          className="prose prose-sm max-w-none leading-relaxed text-gray-600 [&_p]:my-0 [&>*+*]:mt-3 [&_strong]:text-gray-900 [&_em]:text-inherit [&_code]:text-inherit"
        />
      </div>
    </article>
  )
}

export default PartnerCard
