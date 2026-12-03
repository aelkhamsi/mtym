import * as React from "react"

import { cn } from "@mdm/utils"

export interface StepProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of completed steps (clamped to [0, max]) */
  value: number
  /** Total number of steps */
  max: number
  /** Text shown above the bar, e.g. "Progression". Also used as the accessible name. */
  label?: React.ReactNode
  /** Shows "value/max" next to the label (default: true) */
  showValue?: boolean
  /** Classes of the completed segments (default: sky blue) */
  indicatorClassName?: string
}

const StepProgress = React.forwardRef<HTMLDivElement, StepProgressProps>(
  ({ value, max, label, showValue = true, indicatorClassName, className, ...props }, ref) => {
    const total = Math.max(0, Math.floor(max))
    const completed = Math.min(Math.max(0, Math.floor(value || 0)), total)
    const labelId = React.useId()

    return (
      <div ref={ref} className={cn("w-full space-y-1.5", className)} {...props}>
        {(label || showValue) && (
          <div className="flex items-center justify-between text-sm">
            {label && <span id={labelId} className="font-medium">{label}</span>}
            {showValue && (
              <span className="text-muted-foreground tabular-nums">
                {completed}/{total}
              </span>
            )}
          </div>
        )}

        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={completed}
          aria-valuetext={`${completed}/${total}`}
          aria-labelledby={label ? labelId : undefined}
          className="flex gap-1"
        >
          {Array.from({ length: total }, (_, index) => (
            <div
              key={index}
              className={cn(
                "h-2 flex-1 rounded-full transition-colors",
                index < completed ? cn("bg-sky-600", indicatorClassName) : "bg-gray-200",
              )}
            />
          ))}
        </div>
      </div>
    )
  }
)
StepProgress.displayName = "StepProgress"

export { StepProgress }
