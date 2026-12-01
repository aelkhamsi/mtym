import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { UseFormReturn } from 'react-hook-form'
import {
  Checkbox,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Separator,
} from "@mdm/ui"
import {
  departureShuttleLabelMap,
  foodAllergyLabelMap,
  genderLabelMap,
  nonFoodAllergyLabelMap,
  workshopLabelMap,
  yesNoLabelMap,
} from '@mdm/shared'
import { RequiredAsterisk } from '@/app/components/forms/required-asterisk'
import { WORKSHOPS_ENABLED } from '../config'
import { finalistName, useFinalists } from '../../hooks/use-finalists'

const EMPTY = '—'

const labelOf = (labelMap: Record<string, string>, value?: string) =>
  value ? (labelMap[value] ?? value) : EMPTY

/* Known options are shown by label, free-text "Autre" entries as typed */
const listOf = (labelMap: Record<string, string>, values?: string[]) =>
  Array.isArray(values) && values.length
    ? values.map((value) => labelMap[value] ?? value).join(', ')
    : EMPTY

const RecapSection = ({ title, children }: { title: string, children: ReactNode }) => (
  <div>
    <h3 className='text-sm font-semibold text-[#0284C7] mb-2'>{title}</h3>
    <dl className='grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 gap-y-1 text-sm'>
      {children}
    </dl>
  </div>
)

const RecapRow = ({ label, value }: { label: string, value?: ReactNode }) => (
  <>
    <dt className='text-gray-500'>{label}</dt>
    <dd className='mb-2 md:mb-0 whitespace-pre-wrap break-words'>{value || EMPTY}</dd>
  </>
)

export const ValidationStep = ({
  form,
  delta,
}:{
  form: UseFormReturn,
  delta: number
}) => {
  const values = form.getValues()
  const { finalists } = useFinalists()
  const fileStatus = (key: string) =>
    values?.[key]?.length || values?.[`${key}Url`] ? '✅ Fichier ajouté' : EMPTY

  return (
    <motion.div
      initial={{ x: delta >= 0 ? '50%' : '-50%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <h2 className='text-base font-semibold leading-7 text-[#0284C7]'>
        Récapitulatif
      </h2>
      <p className='mt-1 text-sm leading-6 text-gray-600'>
        Vérifiez les informations saisies avant de soumettre le formulaire. Revenez aux étapes précédentes pour les modifier.
      </p>
      <Separator className='mt-4 mb-6 bg-[#0284C7]'/>

      <div className='space-y-8'>
        <RecapSection title='Informations médicales'>
          <RecapRow label='Genre' value={labelOf(genderLabelMap, values.gender)} />
          <RecapRow label='Parent / tuteur' value={values.guardianFullName} />
          <RecapRow label='Téléphone du parent / tuteur' value={values.guardianPhoneNumber} />
          <RecapRow label='Deuxième contact' value={values.secondContactFullName} />
          <RecapRow label='Téléphone du deuxième contact' value={values.secondContactPhoneNumber} />
          <RecapRow label='Allergies alimentaires / régime' value={listOf(foodAllergyLabelMap, values.foodAllergy)} />
          <RecapRow label='Allergies non alimentaires' value={listOf(nonFoodAllergyLabelMap, values.nonFoodAllergy)} />
          <RecapRow label='Traitement médical' value={labelOf(yesNoLabelMap, values.isOnMedication)} />
          {values.isOnMedication === 'yes' &&
            <RecapRow label='Traitement' value={values.medication} />
          }
          <RecapRow label='Maladie chronique ou handicap' value={labelOf(yesNoLabelMap, values.hasIllnessOrDisability)} />
          {values.hasIllnessOrDisability === 'yes' &&
            <RecapRow label='Précisions' value={values.illnessOrDisabilityDetails} />
          }
          <RecapRow label='Déjà hospitalisé(e)' value={labelOf(yesNoLabelMap, values.hasBeenHospitalized)} />
          <RecapRow label='Besoins spécifiques' value={labelOf(yesNoLabelMap, values.specialAccommodations)} />
          {values.specialAccommodations === 'yes' &&
            <RecapRow label='Aménagements demandés' value={values.specialAccommodationsDetails} />
          }
        </RecapSection>

        <RecapSection title='Logistique'>
          <RecapRow label="Navette aller" value={labelOf(departureShuttleLabelMap, values.needDepartureShuttle)} />
          {values.needDepartureShuttle === 'no' &&
            <RecapRow label="Heure d'arrivée prévue" value={values.estimatedArrivalTime} />
          }
          <RecapRow label='Navette retour' value={labelOf(yesNoLabelMap, values.needArrivalShuttle)} />
          <RecapRow label='Préférence de colocataire' value={finalistName(finalists, values.roommatePreference) ?? values.roommatePreference} />
        </RecapSection>

        <RecapSection title='Activités'>
          <RecapRow label='Talent Show' value={labelOf(yesNoLabelMap, values.haveTalent)} />
          {values.haveTalent === 'yes' &&
            <RecapRow label='Talent' value={values.talentDescription} />
          }
          {WORKSHOPS_ENABLED &&
            <RecapRow
              label='Workshops (par ordre de préférence)'
              value={Array.isArray(values.workshops) && values.workshops.length
                ? <ol className='list-decimal pl-5'>{values.workshops.map((workshop: string) => <li key={workshop}>{workshopLabelMap[workshop] ?? workshop}</li>)}</ol>
                : EMPTY
              }
            />
          }
        </RecapSection>

        <RecapSection title='Uploads'>
          <RecapRow label="Photo d'identité" value={fileStatus('filePhoto')} />
          <RecapRow label="Pièce d'identité / certificat de scolarité" value={fileStatus('fileIdentityDocument')} />
          <RecapRow label='Code de conduite signé' value={fileStatus('fileCodeOfConduct')} />
          <RecapRow label='Autorisation parentale légalisée' value={fileStatus('fileParentalAuthorization')} />
        </RecapSection>
      </div>

      <Separator className='my-8 bg-[#0284C7]'/>

      <FormField
        control={form.control}
        name="termsAgreement"
        render={({ field }) => (
          <div className="space-y-2">
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormLabel className="leading-none">
                Je certifie que les informations fournies sont exactes. <RequiredAsterisk />
              </FormLabel>
            </FormItem>
            <FormMessage />
          </div>
        )}
      />
    </motion.div>
  )
}
