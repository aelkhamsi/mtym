import { motion } from 'framer-motion'
import { UseFormReturn } from 'react-hook-form'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Separator,
  Textarea,
} from "@mdm/ui"
import { RequiredAsterisk } from '@/app/components/forms/required-asterisk'
import RankedSelect from '@/app/components/forms/ranked-select'
import { workshopOptions } from '@mdm/shared'
import { RadioField } from '../components/radio-field'
import { participantFormDocuments } from '../documents'
import { WORKSHOPS_ENABLED } from '../config'

export const ActivitiesStep = ({
  form,
  delta,
}:{
  form: UseFormReturn,
  delta: number
}) => {
  const haveTalent = form.watch('haveTalent') === 'yes'

  return (
    <motion.div
      initial={{ x: delta >= 0 ? '50%' : '-50%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {/* Talent show */}
      <h2 className='text-base font-semibold leading-7 text-[#0284C7]'>
        Talent Show
      </h2>
      <Separator className='my-2 bg-[#0284C7]'/>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 justify-between my-6'>
        <RadioField
          form={form}
          name="haveTalent"
          label="Souhaitez-vous présenter un talent sur scène lors du Talent Show ?"
          onValueChange={(value) => {
            if (value === 'no') {
              form.setValue('talentDescription', '')
              form.clearErrors('talentDescription')
            }
          }}
        />

        {haveTalent &&
          <FormField
            control={form.control}
            name="talentDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Décrivez-nous votre talent et précisez si vous avez besoin de matériel (musique, micro, etc.) <RequiredAsterisk /></FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Maximum 100 mots"
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        }
      </div>

      {/* Workshops */}
      {WORKSHOPS_ENABLED && <>
        <h2 className='text-base font-semibold leading-7 text-[#0284C7]'>
          Préférences des workshops
        </h2>
        <Separator className='my-2 bg-[#0284C7]'/>

        <p className='text-gray-600 font-light text-sm mb-6'>
          Les workshops proposés sont présentés dans ce document : <a href={participantFormDocuments.workshops} target='_blank' rel='noopener noreferrer'><span className='text-blue-500 font-medium'>(cliquez sur ce lien)</span></a><br/>
          Classez les workshops proposés par ordre de préférence <span className='font-semibold'>(du plus souhaité au moins souhaité)</span>. <RequiredAsterisk />
        </p>

        <RankedSelect
          form={form}
          name='workshops'
          options={workshopOptions}
        />
      </>}
    </motion.div>
  )
}
