import { z } from "zod";
import type { DoctorInput } from "@/lib/api/types";
import { ApiError } from "@/lib/api/errors";

// Mirrors backend/src/modules/doctors/doctor.schemas.ts and lib/contact-schemas.ts.
const text = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Enter the ${label}`)
    .min(2, `${capitalize(label)} must be at least 2 characters`)
    .max(max, `${capitalize(label)} must be ${max} characters or fewer`);

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export const doctorSchema = z.object({
  name: text("name", 100),
  specialization: text("specialization", 100),
  hospital: text("hospital", 150),
  phone: z
    .string()
    .trim()
    .min(1, "Enter the phone number")
    .regex(/^\+?[\d\s\-()]{6,30}$/, "Use digits, spaces, + - ( ) only (6–30 characters)")
    .refine((value) => value.replace(/\D/g, "").length >= 6, "Include at least 6 digits"),
  email: z
    .string()
    .trim()
    .min(1, "Enter the email address")
    .pipe(z.email("Enter a valid email address").max(254, "Email is too long")),
});

export const DOCTOR_FIELDS = ["name", "specialization", "hospital", "phone", "email"] as const;
export type DoctorField = (typeof DOCTOR_FIELDS)[number];
export type DoctorFieldErrors = Partial<Record<DoctorField, string>>;

export const EMPTY_DOCTOR: DoctorInput = {
  name: "",
  specialization: "",
  hospital: "",
  phone: "",
  email: "",
};

export function validateDoctor(
  values: DoctorInput,
): { ok: true; data: DoctorInput } | { ok: false; errors: DoctorFieldErrors } {
  const parsed = doctorSchema.safeParse(values);
  if (parsed.success) return { ok: true, data: parsed.data };
  const errors: DoctorFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as DoctorField;
    errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}

const isDoctorField = (value: string): value is DoctorField =>
  (DOCTOR_FIELDS as readonly string[]).includes(value);

// Server 400 details use "body.<field>"; 409 on create/update is the unique email index.
export function serverFieldErrors(error: unknown): DoctorFieldErrors {
  if (!(error instanceof ApiError)) return {};
  if (error.status === 409) return { email: "A doctor with this email already exists" };
  const errors: DoctorFieldErrors = {};
  if (error.status === 400) {
    for (const detail of error.details) {
      const field = detail.path.replace(/^body\./, "");
      if (isDoctorField(field)) errors[field] ??= capitalize(detail.message);
    }
  }
  return errors;
}
