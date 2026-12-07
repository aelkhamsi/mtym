"use client"

import { useState } from "react"
import { MTYM_REPORT_MAX_FILE_SIZE } from "@mdm/shared"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  LoadingDots,
  toast,
} from "@mdm/ui"
import type { TeamReport } from "@mdm/types"
import { useAtom, useAtomValue } from "jotai"
import { uploadFile } from "@/app/api/MediaApi"
import {
  getNationalReportUploadUrl,
  updateNationalReport,
  type NationalReportKind,
} from "@/app/api/TeamApi"
import { teamAtom } from "@/app/store/teamAtom"
import { userAtom } from "@/app/store/userAtom"
import { computeSHA256 } from "@/app/utils/file.utils"
import FilePreviewButton from "@/app/(payload)/views/components/file/file-preview-button"

type NationalReportType = TeamReport["reportType"]

const ACTION_BUTTON_WIDTH = "w-48"

export const nationalReports: Record<NationalReportKind, {
  reportType: NationalReportType
  title: string
  description: string
  slots: { slot: number, label: string }[]
}> = {
  'final-work': {
    reportType: 'NATIONAL_FINAL',
    title: 'Travail final',
    description: 'Déposez la solution de chaque problème au format PDF.',
    slots: [1, 2, 3, 4].map((slot) => ({ slot, label: `Solution P${slot}` })),
  },
  'synthesis-notes': {
    reportType: 'NATIONAL_SYNTHESIS',
    title: 'Notes de synthèse',
    description: 'Déposez la note de synthèse présentant votre analyse et votre compréhension de la solution proposée par l’équipe défenseuse du problème que vous aurez opposé.',
    slots: [1, 2].map((slot) => ({ slot, label: `Note de synthèse Jour ${slot}` })),
  },
  'presentations': {
    reportType: 'NATIONAL_PRESENTATION',
    title: 'Présentations orales',
    description: 'Déposez, au format PDF, le support de présentation du problème que vous défendrez, en veillant à fournir un document distinct pour chaque journée.',
    slots: [1, 2].map((slot) => ({ slot, label: `Présentation Jour ${slot}` })),
  },
}

export const isNationalReportMissing = (reports: TeamReport[] | undefined, kind: NationalReportKind) => {
  const { reportType, slots } = nationalReports[kind]
  return slots.some(({ slot }) => !reports?.some(
    (report) => report.reportType === reportType && report.problemNumber === slot && report.fileUrl,
  ))
}

const ReportRow = ({
  id,
  label,
  report,
  selectedFile,
  canUpload,
  onFileChange,
  onSubmit,
  inputVersion,
  isDisabled,
  isUploading,
}: {
  id: string
  label: string
  report?: TeamReport
  selectedFile?: File
  canUpload: boolean
  onFileChange: (file?: File) => void
  onSubmit: () => void
  inputVersion: number
  isDisabled: boolean
  isUploading: boolean
}) => (
  <div className="space-y-3 rounded-md border p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="font-medium">{label}</div>

      {report
        ? <FilePreviewButton filename={report.fileUrl} className='w-48' />
        : <span className="text-sm text-red-500">Pas encore déposé</span>
      }
    </div>

    {canUpload && (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          key={inputVersion}
          id={id}
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={isDisabled}
          onChange={(event) => onFileChange(event.target.files?.[0])}
        />
        <label
          htmlFor={id}
          className="flex min-w-0 flex-1 gap-x-4 rounded-md border px-4 py-2 text-sm hover:cursor-pointer"
        >
          <div className="shrink-0 font-semibold">
            {report || selectedFile ? "Modifier le fichier" : "Ajouter un fichier"}
          </div>
          <div className="truncate">
            {selectedFile?.name ?? (report ? "✅ Votre fichier a été envoyé!" : "Pas de fichier")}
          </div>
        </label>
        <Button type="button" className='shrink-0 w-48' disabled={isDisabled || !selectedFile} onClick={onSubmit}>
          {isUploading
            ? <LoadingDots color="#808080" />
            : "Envoyer le fichier"
          }
        </Button>
      </div>
    )}
  </div>
)

const ReportsSection = ({ kind, canUpload }: { kind: NationalReportKind, canUpload: boolean }) => {
  const user = useAtomValue(userAtom)
  const [team, setTeam] = useAtom(teamAtom)
  const [files, setFiles] = useState<Record<number, File | undefined>>({})
  const [uploadingSlot, setUploadingSlot] = useState<number>()
  const [inputVersions, setInputVersions] = useState<Record<number, number>>({})
  const { reportType, title, description, slots } = nationalReports[kind]

  if (!team || team.status !== "FINALIST") return null

  const isTeamLeader = team.leader?.id === user?.id

  const submit = async (slot: number, label: string) => {
    const file = files[slot]

    if (!file) {
      toast({
        title: "Fichier manquant",
        description: "Veuillez sélectionner un PDF.",
        variant: "destructive",
      })
      return
    }
    if (file.type !== "application/pdf") {
      toast({
        title: "Fichier invalide",
        description: "Le fichier doit être au format PDF.",
        variant: "destructive",
      })
      return
    }
    if (file.size > MTYM_REPORT_MAX_FILE_SIZE) {
      toast({
        title: "Fichier trop volumineux",
        description: "Le fichier doit faire moins de 10 Mo.",
        variant: "destructive",
      })
      return
    }

    setUploadingSlot(slot)

    try {
      const checksum = await computeSHA256(file)
      const signedUrlResponse = await getNationalReportUploadUrl(
        team.id,
        kind,
        slot,
        file.size,
        checksum,
      ) as { url?: string; fileUrl?: string }

      if (!signedUrlResponse.url || !signedUrlResponse.fileUrl) {
        throw new Error()
      }

      const uploadResponse = await uploadFile(
        signedUrlResponse.url,
        file,
      ) as { statusCode: number }
      if (uploadResponse.statusCode < 200 || uploadResponse.statusCode >= 300) {
        throw new Error()
      }

      const savedReport = await updateNationalReport(
        team.id,
        kind,
        slot,
        signedUrlResponse.fileUrl,
      ) as TeamReport
      if (!savedReport.id) throw new Error()

      setTeam((current) => current ? {
        ...current,
        reports: [
          ...(current.reports ?? []).filter(
            (report) => report.reportType !== reportType || report.problemNumber !== slot,
          ),
          savedReport,
        ],
      } : current)
      setFiles((current) => ({ ...current, [slot]: undefined }))
      setInputVersions((current) => ({
        ...current,
        [slot]: (current[slot] ?? 0) + 1,
      }))
      toast({
        title: "Fichier envoyé",
        description: `« ${label} » a bien été enregistré.`,
      })
    } catch {
      toast({
        title: "Échec de l'envoi",
        description: "Le fichier n'a pas pu être envoyé. Veuillez réessayer.",
        variant: "destructive",
      })
    } finally {
      setUploadingSlot(undefined)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isTeamLeader && (
          <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
            Lecture seule : seul le responsable de l&apos;équipe peut déposer ou remplacer les fichiers.
          </p>
        )}

        {slots.map(({ slot, label }) => (
          <ReportRow
            key={slot}
            id={`${kind}-${slot}`}
            label={label}
            report={team.reports?.find(
              (item) => item.reportType === reportType && item.problemNumber === slot,
            )}
            selectedFile={files[slot]}
            canUpload={canUpload && isTeamLeader}
            inputVersion={inputVersions[slot] ?? 0}
            isDisabled={uploadingSlot !== undefined}
            isUploading={uploadingSlot === slot}
            onSubmit={() => submit(slot, label)}
            onFileChange={(file) => {
              setFiles((current) => ({ ...current, [slot]: file }))
            }}
          />
        ))}

        {canUpload && isTeamLeader && (
          <p className="text-xs text-muted-foreground">
            PDF uniquement, 10 Mo maximum par fichier.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export default ReportsSection
