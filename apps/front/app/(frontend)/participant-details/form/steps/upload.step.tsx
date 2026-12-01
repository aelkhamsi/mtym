import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { UseFormReturn } from 'react-hook-form'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Separator,
} from "@mdm/ui"
import { initFileInput } from '@/app/(frontend)/application/form/steps/upload-step'
import { FileInput } from '../components/file-input'
import { RequiredAsterisk } from '@/app/components/forms/required-asterisk'
import { participantFormDocuments } from '../documents'

const DocumentLink = ({ href, children = 'lien' }: { href: string, children?: ReactNode }) => (
  <a className='text-blue-500 font-medium underline' target='_blank' rel='noopener noreferrer' href={href}>{children}</a>
)

const FileField = ({
  form,
  name,
  label,
  description,
}:{
  form: UseFormReturn,
  name: string,
  label: ReactNode,
  description: ReactNode,
}) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => {
      initFileInput(field, name)

      return (
        <FormItem>
          <FormLabel>{label} <RequiredAsterisk /></FormLabel>
          <FormDescription>{description}</FormDescription>
          <FormControl>
            <FileInput form={form} id={name} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )
    }}
  />
)

export const UploadStep = ({
  form,
  delta,
}:{
  form: UseFormReturn,
  delta: number
}) => {

  return (
    <motion.div
      initial={{ x: delta >= 0 ? '50%' : '-50%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {/* Identity */}
      <h2 className='text-base font-semibold leading-7 text-[#0284C7]'>
        Photo et pièce d&apos;identité
      </h2>
      <Separator className='mt-2 bg-[#0284C7]'/>

      <div className='mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 justify-between'>
        <FileField
          form={form}
          name="filePhoto"
          label="Photo d'identité"
          description={
            <>
              <p>Merci de nous envoyer une photo récente en respectant ces consignes :</p>
              <ul className='list-disc pl-5 my-1 space-y-1'>
                <li><span className='font-semibold'>Cadrage :</span> visage de face, en « tête et épaules » (visage entier et haut de la poitrine visibles), en format portrait</li>
                <li><span className='font-semibold'>À éviter :</span> lunettes de soleil, casquette, filtres et retouches</li>
                <li><span className='font-semibold'>Photo originale uniquement :</span> merci de ne pas photographier une photo existante ou votre pièce d&apos;identité.</li>
              </ul>
              <p>Exemples : voir les photos du comité d&apos;organisation sur <DocumentLink href={participantFormDocuments.organizingTeam}>mtym.mathmaroc.org/organizing-team</DocumentLink></p>
            </>
          }
        />

        <FileField
          form={form}
          name="fileIdentityDocument"
          label="Pièce d'identité ou certificat de scolarité"
          description="Merci de joindre une pièce d'identité ou un certificat de scolarité de l'année 2026-2027 (avec photo)."
        />
      </div>

      {/* Documents to sign */}
      <h2 className='mt-10 text-base font-semibold leading-7 text-[#0284C7]'>
        Documents à signer
      </h2>
      <Separator className='mt-2 bg-[#0284C7]'/>

      <p className='mt-4 text-sm text-gray-600'>
        <span className='font-semibold'>Attention :</span> les deux documents doivent être déposés sur le site <span className='font-semibold'>et</span> apportés avec vous le jour J.
      </p>

      <div className='mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 justify-between'>
        <FileField
          form={form}
          name="fileCodeOfConduct"
          label="Règlement et Code de conduite"
          description={
            <>
              Lisez le règlement (<DocumentLink href={participantFormDocuments.reglement} />), puis signez uniquement le « Code de conduite » (<DocumentLink href={participantFormDocuments.codeOfConduct} />). Aucune légalisation n&apos;est nécessaire.
            </>
          }
        />

        <FileField
          form={form}
          name="fileParentalAuthorization"
          label="Autorisation parentale"
          description={
            <>
              Téléchargez l&apos;autorisation parentale (<DocumentLink href={participantFormDocuments.parentalAuthorization} />), remplissez-la, puis faites-la <span className='font-semibold'>légaliser obligatoirement</span>.
              L&apos;accès à l&apos;Université AUI sera refusé sans autorisation parentale légalisée.
            </>
          }
        />
      </div>
    </motion.div>
  )
}
