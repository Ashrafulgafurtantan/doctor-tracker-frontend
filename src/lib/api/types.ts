// Types mirror the backend responses (backend/src/modules/*/*.openapi.ts). Field names stay
// snake_case as the API sends them (ADR-007).

export const PATIENT_CONDITIONS = ["stable", "under_observation", "critical", "recovered"] as const;
export type PatientCondition = (typeof PATIENT_CONDITIONS)[number];

export const GENDERS = ["male", "female", "other"] as const;
export type Gender = (typeof GENDERS)[number];

export const CONDITION_LABELS: Record<PatientCondition, string> = {
  stable: "Stable",
  under_observation: "Under observation",
  critical: "Critical",
  recovered: "Recovered",
};

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
};

interface AuditFields {
  create_time: string;
  created_by: string | null;
  last_modified_time: string;
  last_modified_by: string | null;
  is_deleted: boolean;
}

export interface Doctor extends AuditFields {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patient_count: number;
}

export interface DoctorInput {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
}

export interface DoctorSummary {
  id: string;
  name: string;
  specialization: string;
}

export interface Patient extends AuditFields {
  id: string;
  name: string;
  gender: Gender;
  date_of_birth: string; // YYYY-MM-DD
  phone: string;
  email: string | null;
  condition: PatientCondition;
  doctors: DoctorSummary[];
}

export interface PatientInput {
  name: string;
  gender: Gender;
  date_of_birth: string;
  phone: string;
  email?: string | null;
  condition: PatientCondition;
}

export interface DoctorFilterOptions {
  specializations: string[];
  hospitals: string[];
}

export interface DashboardSummary {
  total_doctors: number;
  total_patients: number;
  unassigned_patients: number;
  average_patients_per_doctor: number;
  patients_by_condition: { condition: PatientCondition; count: number }[];
  patients_by_gender: { gender: Gender; count: number }[];
  patients_per_doctor: {
    doctor_id: string;
    name: string;
    specialization: string;
    patient_count: number;
  }[];
}

export type TrendInterval = "day" | "week" | "month";

export interface DashboardTrends {
  interval: TrendInterval;
  timezone: string;
  start_date: string;
  end_date: string;
  totals: { patients: number; doctors: number };
  buckets: { period_start: string; patients: number; doctors: number }[];
}
