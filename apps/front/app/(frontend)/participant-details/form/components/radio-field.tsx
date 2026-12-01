import { ReactNode } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RadioGroup,
  RadioGroupItem,
} from '@mdm/ui'
import { yesNoOptions } from '@mdm/shared'
import { RequiredAsterisk } from '@/app/components/forms/required-asterisk'

type RadioOption = { label: string, value: string }

/* Single-choice question rendered as a vertical radio list. Defaults to the
 * Oui / Non options used by most questions of the participant form.
 * `onValueChange` runs before the field is updated, so callers can reset the
 * follow-up fields that only apply to one of the answers. */
export const RadioField = ({
  form,
  name,
  label,
  description,
  options = yesNoOptions,
  required = true,
  onValueChange,
}:{
  form: UseFormReturn,
  name: string,
  label: ReactNode,
  description?: ReactNode,
  options?: readonly RadioOption[],
  required?: boolean,
  onValueChange?: (value: string) => void,
}) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem className="space-y-3">
        <FormLabel>{label} {required && <RequiredAsterisk />}</FormLabel>
        {description && <FormDescription>{description}</FormDescription>}
        <FormControl>
          <RadioGroup
            onValueChange={(value) => {
              onValueChange?.(value)
              field.onChange(value)
            }}
            defaultValue={field.value}
            className="flex flex-col space-y-1"
          >
            {options.map((option) => (
              <FormItem key={option.value} className="flex items-center space-x-3 space-y-0">
                <RadioGroupItem value={option.value} />
                <FormLabel className="font-normal">{option.label}</FormLabel>
              </FormItem>
            ))}
          </RadioGroup>
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
)
