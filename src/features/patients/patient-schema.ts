import { z } from "zod";
import { ApiError } from "@/lib/api/errors";
import {
  GENDERS,
  PATIENT_CONDITIONS,
  type Gender,
  type Patient,
  type PatientCondition,
  type PatientInput,
} from "@/lib/api/types";

export const PATIENT_FIELDS = [
  "name",
  "gender",
  "date_of_birth",
  "phone",
  "email",
  "condition",
] as const;
export type PatientField = (typeof PATIENT_FIELDS)[number];

// Form state keeps every value as a string so a select can sit on "" before a choice is made.
export type PatientFormValues = Record<PatientField, string>;

export const EMPTY_PATIENT_VALUES: PatientFormValues = {
  name: "",
  gender: "",
  date_of_birth: "",
  phone: "",
  email: "",
  condition: "",
};

export function valuesFromPatient(patient: Patient): PatientFormValues {
  return {
    name: patient.name,
    gender: patient.gender,
    date_of_birth: patient.date_of_birth,
    phone: patient.phone,
    email: patient.email ?? "",
    condition: patient.condition,
  };
}

// Today's calendar date in the admin's time zone, YYYY-MM-DD.
export function todayIso(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export const MIN_BIRTH_DATE = "1900-01-01";

// Mirrors backend/src/modules/patients/patient.schemas.ts with readable messages.
export function patientSchema(today = todayIso()) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, "Enter the patient's name")
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be 100 characters or fewer"),
    gender: z.enum(GENDERS, "Select the patient's gender"),
    date_of_birth: z
      .string()
      .min(1, "Enter the date of birth")
      .pipe(
        z.iso
          .date("Enter a valid date")
          .refine((v) => v >= MIN_BIRTH_DATE, "Date of birth must be 1 Jan 1900 or later")
          .refine((v) => v <= today, "Date of birth can't be in the future"),
      ),
    phone: z
      .string()
      .trim()
      .min(1, "Enter a phone number")
      .regex(/^\+?[\d\s\-()]{6,30}$/, "Use digits, spaces, + - ( ) only (6–30 characters)")
      .refine((v) => v.replace(/\D/g, "").length >= 6, "Phone number needs at least 6 digits"),
    email: z.union([
      z.literal(""),
      z.string().trim().pipe(z.email("Enter a valid email address").max(254, "Email is too long")),
    ]),
    condition: z.enum(PATIENT_CONDITIONS, "Select the patient's condition"),
  });
}

export interface ParsedPatient {
  name: string;
  gender: Gender;
  date_of_birth: string;
  phone: string;
  email: string;
  condition: PatientCondition;
}

export type PatientFieldErrors = Partial<Record<PatientField, string>>;

export function validatePatient(
  values: PatientFormValues,
  today = todayIso(),
): { data: ParsedPatient; errors?: undefined } | { data?: undefined; errors: PatientFieldErrors } {
  const parsed = patientSchema(today).safeParse(values);
  if (parsed.success) return { data: parsed.data };
  const errors: PatientFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as PatientField;
    errors[field] ??= issue.message;
  }
  return { errors };
}

// Create omits an empty email; edit sends null so the stored email is cleared.
export function toPatientInput(data: ParsedPatient, mode: "create" | "edit"): PatientInput {
  const { email, ...rest } = data;
  if (email) return { ...rest, email };
  return mode === "edit" ? { ...rest, email: null } : rest;
}

// API 400 details look like { path: "body.date_of_birth", message }. Returns them keyed by field.
export function serverFieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (!(error instanceof ApiError)) return result;
  for (const detail of error.details) {
    const field = detail.path.replace(/^body\./, "").split(".")[0];
    if (field && !result[field]) result[field] = sentenceCase(detail.message);
  }
  return result;
}

const sentenceCase = (message: string) => message.charAt(0).toUpperCase() + message.slice(1);
