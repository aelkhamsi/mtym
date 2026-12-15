'use client'

import {
  Card,
  CardHeader,
  CardTitle,
  RadioGroup,
  RadioGroupItem,
  toast,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@mdm/ui"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@mdm/ui"
import { Textarea } from "@mdm/ui"
import { Input } from "@mdm/ui"
import { Button } from "@mdm/ui"
import { useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
import { applicationReviewSchema } from "@/app/schemas/application-review.schema"
import { RequiredAsterisk } from "@/app/components/forms/required-asterisk"
import { cityOptions } from "@mdm/shared"
import { Loader2 } from "lucide-react"
import { putApplicationReview } from "@/app/api/ApplicationApi"
import { putParticipantDetailsReview } from "@/app/api/ParticipantDetailsApi"
import {
  participantDetailsReviewSchema,
  participantDetailsReviewDefaultValues,
  type ParticipantDetailsReview,
} from "@/app/schemas/participant-details-review.schema"
import { useAtom, useSetAtom } from "jotai"
import { applicationsAtom } from "@/app/store/admin/applicationsAtom"
import { useState, type ReactNode } from "react"
import PageTabs from "./PageTabs"
import { ApplicationReviewer } from "../../../applications/components/table/application-reviewer"
import { ParticipantDetailsReviewer } from "../../../participant-details/components/table/participant-details-reviewer"
import type { AdminOption } from "../../../applications/components/table/columns"
// Emails tab hidden for now
// import { EmailHistory } from "./EmailHistory"
import { sleep } from "@mdm/utils"
// import EmailDialog from "./EmailDialog"

const checklistOptions = [
  {label: 'Yes', value: 'YES'},
  {label: 'No', value: 'NO'},
  {label: 'Not sure', value: 'NOT_SURE'},
]

const cityCheclistOptions = [
  {label: 'Yes', value: 'YES'},
  {label: 'Changed', value: 'CHANGED'},
  {label: 'Not sure', value: 'NOT_SURE'},
]

const parentalAuthorizationOptions = [
  {label: 'Valid', value: 'VALID'},
  {label: 'Wrong center', value: 'WRONG_CENTER'},
  {label: 'Non valid', value: 'NOT_VALID'},
]

const documentCheckOptions = [
  {label: 'Valide', value: 'VALID'},
  {label: 'Non valide', value: 'NOT_VALID'},
]

const yesNoOptions = [
  {label: 'Oui', value: 'YES'},
  {label: 'Non', value: 'NO'},
]

const lastDayExitOptions = [
  {label: 'Navette', value: 'SHUTTLE'},
  {label: 'Départ seul', value: 'LEAVES_ALONE'},
  {label: "Parent récupère l'enfant", value: 'PARENT_PICKUP'},
  {label: 'Procuration', value: 'PROXY'},
]

const ReviewerPanel = ({
  application,
  admins,
  initialTab,
}:{
  application: any,
  admins: AdminOption[],
  initialTab?: string,
}) => {
  const [tab, setTab] = useState(initialTab ?? "application")
  const setApplications = useSetAtom(applicationsAtom)
  const participantDetails = application?.user?.participantDetails

  /* This page reads the participant details from the application in
   * applicationsAtom: write the new reviewer there so the page updates. */
  const onParticipantDetailsReviewerChange = (reviewerId: string | null) =>
    setApplications((applications: any) => (applications ?? []).map((entry: any) =>
      entry?.user?.participantDetails?.id === participantDetails?.id
        ? {
            ...entry,
            user: {
              ...entry.user,
              participantDetails: {
                ...entry.user.participantDetails,
                review: { ...entry.user.participantDetails.review, reviewerId },
              },
            },
          }
        : entry
    ))

  return (
    <div className="space-y-4">
      <PageTabs
        tabs={[
          { id: "application", label: "Application" },
          { id: "participant-details", label: "Participant Details" },
          // Emails tab hidden for now
          // { id: "emails", label: "Emails" },
        ]}
        value={tab}
        onChange={setTab}
      />

      <Card className="relative">
        <CardHeader className="space-y-4">
          <CardTitle>
            Reviewer Panel
          </CardTitle>

          <div className="pt-2">
            {tab === "application" && <>
              <ReviewerRow>
                <ApplicationReviewer
                  applicationId={application?.id}
                  reviewerId={application?.review?.reviewerId ?? null}
                  admins={admins}
                />
              </ReviewerRow>
              <ReviewForm application={application}/>
            </>}

            {tab === "participant-details" && <>
              {participantDetails?.id && (
                <ReviewerRow>
                  <ParticipantDetailsReviewer
                    participantDetailsId={participantDetails.id}
                    reviewerId={participantDetails.review?.reviewerId ?? null}
                    admins={admins}
                    onReviewerChange={onParticipantDetailsReviewerChange}
                  />
                </ReviewerRow>
              )}
              <ParticipantDetailsReviewForm participantDetails={participantDetails} />
            </>}

            {/* Emails tab hidden for now
            {tab === "emails" && (
              <div className="space-y-4">
                <EmailHistory emails={application?.review?.emails} />
                <EmailDialog application={application} />
              </div>
            )}
            */}
          </div>
        </CardHeader>
      </Card>
    </div>
  )
}

const ReviewerRow = ({ children }: { children: ReactNode }) => (
  <div
    className="flex items-center justify-between gap-4 rounded-md border border-l-4 px-4 py-3"
    style={{
      backgroundColor: "var(--theme-elevation-50)",
      borderColor: "var(--theme-elevation-250)",
      borderLeftColor: "#F6A806",
    }}
  >
    <span className="font-medium">Reviewer</span>
    {children}
  </div>
)

const ReviewForm = ({
  application
}: {
  application: any
}) => {
  const [applications, setApplications] = useAtom(applicationsAtom)
  const applicationId = application?.id
  const review = application?.review
  const form = useForm<z.infer<typeof applicationReviewSchema>>({
    resolver: zodResolver(applicationReviewSchema),
    values: review,
    /* Assigning a reviewer updates the review: keep the fields being edited */
    resetOptions: { keepDirtyValues: true },
    mode: "onChange",
  })
  const { isSubmitting } = form.formState
  
  const onSubmit = async (data: z.infer<typeof applicationReviewSchema>) => {
    if (!applicationId) return
    await sleep(800)

    try {
      const response = await putApplicationReview(applicationId, data) as any
      if (response?.statusCode >= 400) throw new Error()

      setApplications(applications.map((application: any) =>
        application.id === applicationId
          ? {
              ...application,
              review: {
                ...application.review,
                ...data
              },
            }
          : application
      ))
      toast({
        title: 'Application Review',
        description: 'Your application review was saved successfully',
      })
    } catch {
      toast({ 
        title: "Could not update reviewer",
        description: 'Your application review was saved successfully',
        variant: "destructive" 
      })
    } 
  }
  
  return (
    <>
      {isSubmitting && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <Form {...form}>
        <form id="form-application-review" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-8">

          <h1 className="px-4 py-2 bg-[#F6A806] rounded-md">Application</h1>
          
          <ReviewRadioGroup form={form} name="identityCheck" label="Identity" options={checklistOptions}/>

          <ReviewRadioGroup form={form} name="levelCheck" label="Education Level" options={checklistOptions} />

          <ReviewRadioGroup form={form} name="pictureCheck" label="Picture" options={checklistOptions} />

          <ReviewRadioGroup form={form} name="cityCheck" label="City" options={cityCheclistOptions} />

          <FormField
            control={form.control}
            name="updatedCity"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Updated City</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {cityOptions.map(option =>
                        <SelectItem key={`value_{${option.value}`} value={option.value}>{option.label}</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              );
            }}
          />

          <h1 className="px-4 py-2 bg-[#F6A806] rounded-md">Qualification Phase</h1>
          
          <ReviewRadioGroup form={form} name="parentalAuthorizationCheck" label="Parental Authorization" options={parentalAuthorizationOptions} />

          <ReviewTextArea
            form={form}
            name="comment"
            label="Comments"
          />

          <div className="flex">
            <Button className="flex-1">
              Submit Review
            </Button>
          </div>
        </form>
      </Form>
    </>
  )
}

const ParticipantDetailsReviewForm = ({
  participantDetails,
}: {
  participantDetails: any
}) => {
  const setApplications = useSetAtom(applicationsAtom)
  const participantDetailsId = participantDetails?.id
  const form = useForm<ParticipantDetailsReview>({
    resolver: zodResolver(participantDetailsReviewSchema),
    values: { ...participantDetailsReviewDefaultValues, ...participantDetails?.review },
    /* Assigning a reviewer updates the review: keep the fields being edited */
    resetOptions: { keepDirtyValues: true },
    mode: "onChange",
  })
  const { isSubmitting } = form.formState
  const isProxy = form.watch("lastDayExit") === "PROXY"

  if (!participantDetailsId) {
    return (
      <p className="mt-8 text-center text-muted-foreground italic">
        This participant has not started the participant form yet.
      </p>
    )
  }

  const onSubmit = async (data: ParticipantDetailsReview) => {
    await sleep(800)

    /* The proxy's details only apply when the participant leaves with a proxy */
    const review = data.lastDayExit === "PROXY"
      ? data
      : { ...data, proxyFullName: null, proxyIdentityNumber: null, proxyPhoneNumber: null }

    try {
      const response = await putParticipantDetailsReview(participantDetailsId, review) as any
      if (!response || response?.statusCode >= 400) throw new Error()

      setApplications((applications: any) => (applications ?? []).map((application: any) =>
        application?.user?.participantDetails?.id === participantDetailsId
          ? {
              ...application,
              user: {
                ...application.user,
                participantDetails: {
                  ...application.user.participantDetails,
                  review: { ...application.user.participantDetails.review, ...review },
                },
              },
            }
          : application
      ))
      toast({
        title: 'Participant Details Review',
        description: 'Your participant details review was saved successfully',
      })
    } catch {
      toast({
        title: 'Could not save the review',
        description: 'The participant details review could not be saved. Please try again.',
        variant: "destructive"
      })
    }
  }

  return (
    <>
      {isSubmitting && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <Form {...form}>
        <form id="form-participant-details-review" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-8">

          <h1 className="px-4 py-2 bg-[#F6A806] rounded-md">Documents</h1>

          <ReviewRadioGroup form={form} name="photoCheck" label="Photo" options={documentCheckOptions} required={false} />

          <ReviewRadioGroup form={form} name="identityDocumentCheck" label="CIN" options={documentCheckOptions} required={false} />

          <ReviewRadioGroup form={form} name="codeOfConductCheck" label="Code de conduite" options={documentCheckOptions} required={false} />

          <h1 className="px-4 py-2 bg-[#F6A806] rounded-md">Autorisation parentale</h1>

          <ReviewRadioGroup form={form} name="parentalAuthorizationLegalizationCheck" label="Légalisation" options={documentCheckOptions} required={false} />

          <ReviewRadioGroup form={form} name="departureShuttle" label="Navette aller" options={yesNoOptions} required={false} />

          <ReviewRadioGroup form={form} name="lastDayExit" label="Sortie dernier jour" options={lastDayExitOptions} required={false} vertical />

          {isProxy && (
            <div className="space-y-3 rounded-md border p-4">
              <div className="text-sm font-medium">Personne qui récupère l&apos;enfant</div>
              <ReviewInput form={form} name="proxyFullName" label="Nom" />
              <ReviewInput form={form} name="proxyIdentityNumber" label="CIN" />
              <ReviewInput form={form} name="proxyPhoneNumber" label="Téléphone" />
            </div>
          )}

          <div className="space-y-3">
            <div className="text-sm font-medium">Contact d&apos;urgence</div>
            <ReviewInput form={form} name="emergencyContactFullName" label="Nom" />
            <ReviewInput form={form} name="emergencyContactPhoneNumber" label="Téléphone" />
          </div>

          <ReviewTextArea
            form={form}
            name="medicalNotes"
            label="Médical"
            rows={3}
          />

          <div className="flex">
            <Button className="flex-1">
              Submit Review
            </Button>
          </div>
        </form>
      </Form>
    </>
  )
}

const ReviewInput = ({
  form,
  name,
  label,
}: {
  form: UseFormReturn<any>,
  name: string,
  label: string,
}) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className="flex items-center space-x-2 space-y-0">
            <FormLabel className="w-[6rem] shrink-0">{label}</FormLabel>
            <FormControl>
              <Input {...field} value={field.value ?? ""} />
            </FormControl>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

const ReviewTextArea = ({
  form,
  name,
  label,
  rows = 8,
}: {
  form: UseFormReturn<any>,
  name: string,
  label: string,
  rows?: number,
}) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-[#724F03] underline">{label}</FormLabel>
          <FormControl>
          <Textarea
            rows={rows}
            placeholder=""
            {...field}
            value={field.value ?? ""}
          />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

const ReviewRadioGroup = ({
  form,
  name,
  label,
  options,
  required = true,
  vertical = false,
}: {
  form: UseFormReturn<any>,
  name: string,
  label: string,
  options: {label: string, value: string}[],
  required?: boolean,
  /* Stack the options under the label, for long option lists */
  vertical?: boolean,
}) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className={vertical ? "space-y-2" : "flex items-center space-x-2 space-y-0"}>
            <FormLabel className="w-[9rem] shrink-0">{label} {required && <RequiredAsterisk />}</FormLabel>

            <FormControl>
              <RadioGroup
                onValueChange={(value: string) => field.onChange(value)}
                value={field.value ?? ""}
                className={vertical ? "flex flex-col space-y-2" : "flex space-x-2"}
              >
                {options.map(option => 
                  <FormItem key={option.value} className="flex items-center space-x-2 space-y-0">
                    <FormControl><RadioGroupItem value={option.value} /></FormControl>
                    <FormLabel className="font-normal">{option.label}</FormLabel>
                  </FormItem>
                )}
              </RadioGroup>
            </FormControl>
          </div>

          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default ReviewerPanel