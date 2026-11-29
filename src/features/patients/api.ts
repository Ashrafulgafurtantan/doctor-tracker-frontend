"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import type { Gender, Patient, PatientCondition, PatientInput } from "@/lib/api/types";

// Endpoints: backend/src/modules/patients/patient.openapi.ts (all require the access token).

export interface PatientListQuery {
  page: number;
  limit?: number;
  search?: string;
  condition?: PatientCondition;
  gender?: Gender;
  doctor_id?: string; // /patients only; the doctor-scoped list uses the path instead
  start_date?: string;
  end_date?: string;
  sort_by?: "create_time" | "name";
  sort_order?: "asc" | "desc";
}

export const patientKeys = {
  all: ["patients"] as const,
  list: (query: PatientListQuery) => ["patients", "list", query] as const,
  forDoctor: (doctorId: string, query: PatientListQuery) =>
    ["patients", "doctor", doctorId, query] as const,
  detail: (id: string) => ["patients", "detail", id] as const,
};

export function usePatients(query: PatientListQuery) {
  return useQuery({
    queryKey: patientKeys.list(query),
    queryFn: ({ signal }) =>
      apiRequest<Patient[]>("/patients", { query: { limit: 10, ...query }, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useDoctorPatients(doctorId: string, query: PatientListQuery) {
  return useQuery({
    queryKey: patientKeys.forDoctor(doctorId, query),
    queryFn: ({ signal }) =>
      apiRequest<Patient[]>(`/doctors/${doctorId}/patients`, {
        query: { limit: 10, ...query },
        signal,
      }),
    placeholderData: keepPreviousData,
  });
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: patientKeys.detail(id),
    queryFn: async ({ signal }) => (await apiRequest<Patient>(`/patients/${id}`, { signal })).data,
  });
}

// Patient changes move doctor patient_count values and dashboard numbers too.
function useInvalidatePatientData() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: patientKeys.all }),
      client.invalidateQueries({ queryKey: ["doctors"] }),
      client.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
}

export function useCreatePatientForDoctor(doctorId: string) {
  const invalidate = useInvalidatePatientData();
  return useMutation({
    mutationFn: async (input: PatientInput) =>
      (
        await apiRequest<Patient>(`/doctors/${doctorId}/patients`, {
          method: "POST",
          body: input,
        })
      ).data,
    onSuccess: invalidate,
  });
}

// doctor_ids replaces the whole set of assigned doctors; email: null clears it.
export function useUpdatePatient(id: string) {
  const invalidate = useInvalidatePatientData();
  return useMutation({
    mutationFn: async (input: Partial<PatientInput> & { doctor_ids?: string[] }) =>
      (await apiRequest<Patient>(`/patients/${id}`, { method: "PATCH", body: input })).data,
    onSuccess: invalidate,
  });
}

export function useDeletePatient() {
  const invalidate = useInvalidatePatientData();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiRequest<null>(`/patients/${id}`, { method: "DELETE" });
    },
    onSuccess: invalidate,
  });
}

// Adds an existing patient to a doctor's list (idempotent).
export function useAssignPatient(doctorId: string) {
  const invalidate = useInvalidatePatientData();
  return useMutation({
    mutationFn: async (patientId: string) =>
      (
        await apiRequest<Patient>(`/doctors/${doctorId}/patients/${patientId}`, {
          method: "PUT",
        })
      ).data,
    onSuccess: invalidate,
  });
}

// Removes the patient from this doctor's list only; the patient record stays.
export function useUnassignPatient(doctorId: string) {
  const invalidate = useInvalidatePatientData();
  return useMutation({
    mutationFn: async (patientId: string) =>
      (
        await apiRequest<Patient>(`/doctors/${doctorId}/patients/${patientId}`, {
          method: "DELETE",
        })
      ).data,
    onSuccess: invalidate,
  });
}
