import { useState } from 'react'
import { UseFormReturn } from "react-hook-form"
import { Check, ChevronsUpDown } from 'lucide-react'
import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@mdm/ui"
import { cn } from '@mdm/utils'
import { Finalist, finalistName } from '../../hooks/use-finalists'

export const RoommateChoiceField = ({
  form,
  name,
  label,
  description,
  finalists,
  loading,
}:{
  form: UseFormReturn<any>,
  name: string,
  label: string,
  description?: string,
  finalists: Finalist[],
  loading?: boolean,
}) => {
  const [open, setOpen] = useState(false)

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}</FormLabel>
          {description && <FormDescription>{description}</FormDescription>}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "w-full justify-between font-normal",
                    !field.value && "text-muted-foreground"
                  )}
                >
                  <span className="truncate">
                    {finalistName(finalists, field.value) ?? "Sélectionnez un participant"}
                  </span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>

            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
              <Command>
                <CommandInput placeholder="Chercher un participant..." />
                <CommandList>
                  <CommandEmpty>{loading ? "Chargement..." : "Aucun résultat"}</CommandEmpty>
                  <CommandGroup>
                    {finalists.map((finalist) => {
                      const value = String(finalist.id)
                      const label = `${finalist.firstName} ${finalist.lastName}`
                      return (
                        <CommandItem
                          key={value}
                          value={`${label} ${value}`}
                          onSelect={() => {
                            form.setValue(name, field.value === value ? '' : value, { shouldValidate: true })
                            setOpen(false)
                          }}
                        >
                          <Check className={cn("mr-2 h-4 w-4", field.value === value ? "opacity-100" : "opacity-0")} />
                          {label}
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {field.value &&
            <Button
              type="button"
              variant="link"
              size="sm"
              className="w-fit h-auto p-0 font-light text-muted-foreground"
              onClick={() => form.setValue(name, '', { shouldValidate: true })}
            >
              Retirer ma préférence
            </Button>
          }

          <FormMessage />
        </FormItem>
      )}
    />
  )
}
