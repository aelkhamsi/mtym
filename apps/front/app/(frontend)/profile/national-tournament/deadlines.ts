import { NationalReportKind } from "@/app/api/TeamApi";

export const canUpload: Record<NationalReportKind, boolean> = {
  'final-work': false,
  'synthesis-notes': true,
  'presentations': true,
}