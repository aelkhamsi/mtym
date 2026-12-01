import { Input, Separator, Textarea, PhoneInput } from '@mdm/ui'
import { motion } from 'framer-motion'
import { UseFormReturn } from 'react-hook-form'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@mdm/ui"
import { CheckboxAndInput } from '@/app/components/forms/checkbox-and-input'
import { RequiredAsterisk } from '@/app/components/forms/required-asterisk'
import {
  foodAllergyOptions,
  genderOptions,
  nonFoodAllergyOptions,
} from '@mdm/shared'
import { RadioField } from '../components/radio-field'

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <>
    <h2 className='text-base font-semibold leading-7 text-[#0284C7] mt-4'>{children}</h2>
    <Separator className='mt-2 mb-6 bg-[#0284C7]'/>
  </>
)

const NameField = ({ form, name, label }: { form: UseFormReturn, name: string, label: string }) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label} <RequiredAsterisk /></FormLabel>
        <FormControl>
          <Input placeholder="Nom et prénom" {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
)

const PhoneField = ({ form, name, label }: { form: UseFormReturn, name: string, label: string }) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem className="flex flex-col mt-2 items-start">
        <FormLabel className="text-left">{label} <RequiredAsterisk /></FormLabel>
        <FormControl className="w-full">
          <PhoneInput onValueChange={field.onChange} defaultValue={field.value} defaultCountry='MA' />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
)

const DetailsField = ({ form, name, label, description }: { form: UseFormReturn, name: string, label: string, description?: string }) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label} <RequiredAsterisk /></FormLabel>
        {description && <FormDescription>{description}</FormDescription>}
        <FormControl>
          <Textarea placeholder="Maximum 100 mots" className="resize-none" {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
)

export const MedicalInformationStep = ({
  form,
  delta,
}:{
  form: UseFormReturn,
  delta: number
}) => {
  const isOnMedication = form.watch('isOnMedication') === 'yes'
  const hasIllnessOrDisability = form.watch('hasIllnessOrDisability') === 'yes'
  const needsSpecialAccommodations = form.watch('specialAccommodations') === 'yes'

  const resetFields = (fields: string[]) => {
    fields.forEach((field) => {
      form.setValue(field, field.startsWith('file') ? undefined : '')
      form.clearErrors(field)
    })
  }

  return (
    <motion.div
      initial={{ x: delta >= 0 ? '50%' : '-50%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 justify-between my-6'>
        <RadioField form={form} name="gender" label="Genre" options={genderOptions} />
      </div>

      {/* Guardian */}
      <SectionTitle>Parent / Tuteur</SectionTitle>

      <p className='text-gray-600 font-light text-sm mb-2'>
        <span className='font-semibold'>Important :</span> ces informations doivent correspondre à celles renseignées dans l&apos;autorisation parentale.
      </p>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 justify-between my-6'>
        <NameField form={form} name="guardianFullName" label="Nom et prénom de l'un de vos parents / tuteurs" />
        <PhoneField form={form} name="guardianPhoneNumber" label="Numéro de téléphone" />
        <NameField form={form} name="secondContactFullName" label="Deuxième contact : nom et prénom" />
        <PhoneField form={form} name="secondContactPhoneNumber" label="Deuxième contact : numéro de téléphone" />
      </div>

      {/* Allergies & medical information */}
      <SectionTitle>Allergies et informations médicales</SectionTitle>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 justify-between my-6'>
        <CheckboxAndInput
          name="foodAllergy"
          form={form}
          label="Avez-vous des allergies alimentaires ou un régime spécifique ?"
          options={foodAllergyOptions}
          required={true}
          addOptionLabel="+ Autre (à préciser)"
        />

        <CheckboxAndInput
          name="nonFoodAllergy"
          form={form}
          label="Avez-vous des allergies non alimentaires ?"
          options={nonFoodAllergyOptions}
          required={true}
          addOptionLabel="+ Autre (à préciser)"
        />
      </div>

      <div className='mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 justify-between'>
        <RadioField
          form={form}
          name="isOnMedication"
          label="Suivez-vous actuellement un traitement médical ?"
          onValueChange={(value) => {
            if (value === 'no') resetFields(['medication'])
          }}
        />

        {isOnMedication &&
          <DetailsField
            form={form}
            name="medication"
            label="Merci de préciser le traitement"
          />
        }

        <RadioField
          form={form}
          name="hasIllnessOrDisability"
          label="Souffrez-vous d'une maladie chronique ou d'un handicap ?"
          onValueChange={(value) => {
            if (value === 'no') resetFields(['illnessOrDisabilityDetails'])
          }}
        />

        {hasIllnessOrDisability &&
          <DetailsField
            form={form}
            name="illnessOrDisabilityDetails"
            label="Lequel / laquelle ?"
          />
        }

        <RadioField
          form={form}
          name="hasBeenHospitalized"
          label="Avez-vous déjà été hospitalisé(e) ?"
        />
      </div>

      {/* Specific needs */}
      <SectionTitle>Besoins spécifiques</SectionTitle>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-6 justify-between my-6'>
        <RadioField
          form={form}
          name="specialAccommodations"
          label="Avez-vous des besoins spécifiques dont nous devrions tenir compte durant l'événement (mobilité réduite, assistance particulière, etc.) ?"
          onValueChange={(value) => {
            if (value === 'no') resetFields(['specialAccommodationsDetails'])
          }}
        />

        {needsSpecialAccommodations &&
          <DetailsField
            form={form}
            name="specialAccommodationsDetails"
            label="De quels aménagements avez-vous besoin ?"
          />
        }
      </div>
    </motion.div>
  )
}
