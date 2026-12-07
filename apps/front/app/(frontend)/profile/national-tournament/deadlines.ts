import { NationalReportKind } from "@/app/api/TeamApi";

export const canUpload: Record<NationalReportKind, boolean> = {
  'final-work': true,
  'synthesis-notes': true,
  'presentations': true,
}