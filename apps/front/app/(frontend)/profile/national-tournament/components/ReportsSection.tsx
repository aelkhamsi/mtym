"use client"

import { useRef, useState } from "react"
import { CircleCheck, CircleDashed, FileText, Lock } from "lucide-react"
import { MTYM_REPORT_MAX_FILE_SIZE } from "@mdm/shared"
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  LoadingDots,
  toast,
} from "@mdm/ui"
import { cn } from "@mdm/utils"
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

/* Every action button has the same width so the rows line up */
const ACTION_BUTTON_CLASSNAME = "h-9 w-28 px-3"

const formatUploadDate = (date: string) => {
  const value = new Date(date)
  const day = value.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" })
  const time = value.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
  return `Déposé le ${day} à ${time}`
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
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const StatusIcon = report ? CircleCheck : CircleDashed

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <StatusIcon
          className={cn("h-5 w-5 shrink-0", report ? "text-green-600" : "text-muted-foreground")}
          aria-hidden
        />
        <div className="min-w-0">
          <div className="font-medium">{label}</div>
          {selectedFile ? (
            <div className="flex items-center gap-1 text-sm text-sky-700">
              <FileText className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">{selectedFile.name}</span>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground" suppressHydrationWarning>
              {report ? formatUploadDate(report.updatedAt) : "Pas encore déposé"}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 pl-8 sm:pl-0">
        {canUpload && (
          <input
            key={inputVersion}
            ref={inputRef}
            id={id}
            type="file"
            accept="application/pdf"
            className="hidden"
            disabled={isDisabled}
            onChange={(event) => onFileChange(event.target.files?.[0])}
          />
        )}

        {selectedFile ? (
          <>
            <Button
              type="button"
              variant="ghost"
              className={ACTION_BUTTON_CLASSNAME}
              disabled={isDisabled}
              onClick={() => onFileChange(undefined)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              className={ACTION_BUTTON_CLASSNAME}
              disabled={isDisabled}
              onClick={onSubmit}
            >
              {isUploading ? <LoadingDots color="#808080" /> : "Envoyer"}
            </Button>
          </>
        ) : (
          <>
            {report && (
              <FilePreviewButton
                filename={report.fileUrl}
                label="Consulter"
                className={cn(ACTION_BUTTON_CLASSNAME, "border-input")}
              />
            )}
            {canUpload && (
              <Button
                type="button"
                variant={report ? "outline" : "default"}
                className={ACTION_BUTTON_CLASSNAME}
                disabled={isDisabled}
                onClick={() => inputRef.current?.click()}
              >
                {report ? "Remplacer" : "Déposer"}
              </Button>
            )}
          </>
        )}
      </div>
    </li>
  )
}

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

  const uploadedCount = slots.filter(({ slot }) => team.reports?.some(
    (report) => report.reportType === reportType && report.problemNumber === slot && report.fileUrl,
  )).length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle>{title}</CardTitle>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
              uploadedCount === slots.length ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground",
            )}
          >
            {uploadedCount}/{slots.length} déposés
          </span>
        </div>
        <CardDescription>{description}</CardDescription>
        {!canUpload && (
          <p className="flex items-center gap-2 pt-1 text-sm font-medium text-amber-800">
            <Lock className="h-4 w-4 shrink-0" aria-hidden />
            La date limite de dépôt est dépassée : il n&apos;est plus possible de déposer ou de remplacer des fichiers.
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {canUpload && !isTeamLeader && (
          <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
            Lecture seule : seul le responsable de l&apos;équipe peut déposer ou remplacer les fichiers.
          </p>
        )}

        <ul className="divide-y rounded-lg border">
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
                if (!file) {
                  setInputVersions((current) => ({ ...current, [slot]: (current[slot] ?? 0) + 1 }))
                }
              }}
            />
          ))}
        </ul>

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
