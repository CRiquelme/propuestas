import { z } from "zod";
import { messages } from "@/i18n/es";
import {
  PROPOSAL_APPLICANT_MAX,
  PROPOSAL_DESCRIPTION_MAX,
  PROPOSAL_EMAIL_MAX,
  PROPOSAL_WORK_MAX,
} from "@/features/proposals/lib/editor/proposal-limits";

export {
  PROPOSAL_TITLE_MAX,
  PROPOSAL_APPLICANT_MAX,
  PROPOSAL_EMAIL_MAX,
  PROPOSAL_DESCRIPTION_MAX,
  PROPOSAL_WORK_MAX,
} from "@/features/proposals/lib/editor/proposal-limits";

const v = messages.validation;

const emptyToNull = (value: string) => (value.trim() === "" ? null : value);

export const proposalApplicantSchema = z
  .string()
  .max(PROPOSAL_APPLICANT_MAX, v.applicantMax)
  .transform(emptyToNull);

export const proposalEmailSchema = z
  .string()
  .trim()
  .max(PROPOSAL_EMAIL_MAX, v.emailMax)
  .transform((value) => (value === "" ? null : value.toLowerCase()))
  .pipe(z.union([z.null(), z.email(v.emailInvalid)]));

export const proposalDescriptionSchema = z
  .string()
  .max(PROPOSAL_DESCRIPTION_MAX, v.descriptionMax)
  .transform(emptyToNull);

export const proposalDataFieldsSchema = z.object({
  applicant: proposalApplicantSchema,
  email: proposalEmailSchema,
  description: proposalDescriptionSchema,
});

export const proposalItemWorkSchema = z
  .string()
  .max(PROPOSAL_WORK_MAX, v.workMax)
  .transform(emptyToNull);

export const proposalItemHoursSchema = z.number().int(v.hoursMin).min(1, v.hoursMin);

export const proposalItemHourlyRateSchema = z.number().int(v.hourlyRateMin).min(1, v.hourlyRateMin);
