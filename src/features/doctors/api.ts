"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import type { Doctor, DoctorFilterOptions, DoctorInput } from "@/lib/api/types";

// Endpoints: backend/src/modules/doctors/doctor.openapi.ts (all require the access token).

export interface DoctorListQuery {
  page: number;
  limit?: number;
  search?: string;
  specialization?: string;
  hospital?: string;
  start_date?: string; // ISO date-time with offset (local day start)
  end_date?: string; // ISO date-time with offset (exclusive)
  sort_by?: "create_time" | "name";
  sort_order?: "asc" | "desc";
}

export const doctorKeys = {
  all: ["doctors"] as const,
  list: (query: DoctorListQuery) => ["doctors", "list", query] as const,
  detail: (id: string) => ["doctors", "detail", id] as const,
  filterOptions: ["doctors", "filter-options"] as const,
};

export function useDoctors(query: DoctorListQuery) {
  return useQuery({
    queryKey: doctorKeys.list(query),
    queryFn: ({ signal }) =>
      apiRequest<Doctor[]>("/doctors", { query: { limit: 10, ...query }, signal }),
    // Keep the current page visible while the next one loads (no table flash on paging).
    placeholderData: keepPreviousData,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: doctorKeys.detail(id),
    queryFn: async ({ signal }) => (await apiRequest<Doctor>(`/doctors/${id}`, { signal })).data,
  });
}

export function useDoctorFilterOptions() {
  return useQuery({
    queryKey: doctorKeys.filterOptions,
    queryFn: async ({ signal }) =>
      (await apiRequest<DoctorFilterOptions>("/doctors/filter-options", { signal })).data,
    staleTime: 5 * 60_000,
  });
}

// Any doctor change can affect lists, filter options, patient doctor names and dashboard counts.
function useInvalidateDoctorData() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: doctorKeys.all }),
      client.invalidateQueries({ queryKey: ["patients"] }),
      client.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
}

export function useCreateDoctor() {
  const invalidate = useInvalidateDoctorData();
  return useMutation({
    mutationFn: async (input: DoctorInput) =>
      (await apiRequest<Doctor>("/doctors", { method: "POST", body: input })).data,
    onSuccess: invalidate,
  });
}

export function useUpdateDoctor(id: string) {
  const invalidate = useInvalidateDoctorData();
  return useMutation({
    mutationFn: async (input: Partial<DoctorInput>) =>
      (await apiRequest<Doctor>(`/doctors/${id}`, { method: "PATCH", body: input })).data,
    onSuccess: invalidate,
  });
}

// 409 CONFLICT while the doctor still has active patients (ADR-008); the message says how many.
export function useDeleteDoctor() {
  const invalidate = useInvalidateDoctorData();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiRequest<null>(`/doctors/${id}`, { method: "DELETE" });
    },
    onSuccess: invalidate,
  });
}
