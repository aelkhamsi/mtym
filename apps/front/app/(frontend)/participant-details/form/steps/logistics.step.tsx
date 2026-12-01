"use client"

import { motion } from 'framer-motion'
import { UseFormReturn } from 'react-hook-form'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Separator,
} from "@mdm/ui"
import { RequiredAsterisk } from '@/app/components/forms/required-asterisk'
import { departureShuttleOptions } from '@mdm/shared'
import { RadioField } from '../components/radio-field'
import { RoommateChoiceField } from '../components/roommate-choice.field'
import { useFinalists } from '../../hooks/use-finalists'

export const LogisticsStep = ({
  form,
  delta,
}:{
  form: UseFormReturn,
  delta: number
}) => {
  const comesByOwnMeans = form.watch('needDepartureShuttle') === 'no'
  const { finalists, loading: loadingFinalists } = useFinalists()

  return (
    <motion.div
      initial={{ x: delta >= 0 ? '50%' : '-50%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {/* Transport */}
      <h2 className='text-base font-semibold leading-7 text-[#0284C7]'>
        Transport
      </h2>
      <Separator className='mt-2 mb-6 bg-[#0284C7]'/>

      <p className='text-gray-600 font-light text-sm mb-2'>
        Nous organisons des navettes pour faciliter votre venue à l&apos;Université Al Akhawayn, pour les participants qui ne peuvent pas se déplacer seuls.
      </p>

      <ul className='list-disc pl-5 text-gray-600 font-light text-sm mb-2 space-y-1'>
        <li>
          <span className='font-semibold'>Navettes aller :</span> deux navettes partiront de la gare de Meknès vers l&apos;Université Al Akhawayn le <span className='font-semibold'>jeudi 24 décembre 2026</span>, l&apos;une à <span className='font-semibold'>10h</span> et l&apos;autre à <span className='font-semibold'>12h30</span>.<br/>
          ⚠️ Si le nombre d&apos;inscrits à l&apos;une des deux navettes est trop faible, celle-ci sera annulée et une seule navette sera maintenue. Les participants concernés en seront informés.
        </li>
        <li>
          <span className='font-semibold'>Navette retour :</span> de l&apos;Université Al Akhawayn vers la gare de Meknès, le <span className='font-semibold'>dimanche 27 décembre 2026</span>. Les horaires seront communiqués ultérieurement.
        </li>
      </ul>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 justify-between my-6'>
        <div className='space-y-6'>
          <RadioField
            form={form}
            name="needDepartureShuttle"
            label="Avez-vous besoin d'une navette pour l'aller ?"
            description={<span className='italic'>Remarque : nous vous confirmerons si les places sont suffisantes.</span>}
            options={departureShuttleOptions}
            onValueChange={(value) => {
              if (value !== 'no') {
                form.setValue('estimatedArrivalTime', '')
                form.clearErrors('estimatedArrivalTime')
              }
            }}
          />

          {comesByOwnMeans &&
            <FormField
              control={form.control}
              name="estimatedArrivalTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>À quelle heure comptez-vous arriver à l&apos;Université Al Akhawayn ? <RequiredAsterisk /></FormLabel>
                  <FormDescription className='italic'>Attention : l&apos;arrivée doit avoir lieu avant 15h.</FormDescription>
                  <FormControl>
                    <Input type="time" max="14:59" className="w-40" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          }
        </div>

        <RadioField
          form={form}
          name="needArrivalShuttle"
          label="Avez-vous besoin d'une navette pour le retour ?"
        />
      </div>

      {/* Roommate */}
      <h2 className='text-base font-semibold leading-7 text-[#0284C7]'>
        Préférence de colocataire
      </h2>
      <Separator className='mt-2 mb-6 bg-[#0284C7]'/>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 justify-between my-6'>
        <RoommateChoiceField
          form={form}
          name="roommatePreference"
          label="Avec quel(le) participant(e) souhaiteriez-vous partager votre chambre ?"
          description="Seuls les participants qualifiés pour le tournoi national apparaissent dans la liste."
          finalists={finalists}
          loading={loadingFinalists}
        />
      </div>

      <p className='text-gray-600 font-light text-sm italic mb-2'>
        NB : les préférences de colocataires et de workshops seront prises en considération dans la limite des disponibilités et des contraintes organisationnelles.
      </p>
    </motion.div>
  )
}
