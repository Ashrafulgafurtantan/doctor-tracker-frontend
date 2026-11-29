import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Patient } from "@/lib/api/types";
import { PatientsList } from "./patients-list";

const replace = vi.fn();
let search = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => "/patients",
  useSearchParams: () => search,
}));

interface ListResult {
  data?: {
    data: Patient[];
    meta: { page: number; limit: number; total: number; total_pages: number };
  };
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  error: unknown;
  refetch: () => void;
}
let patientsResult: ListResult;
const usePatients = vi.fn<(query: unknown) => ListResult>(() => patientsResult);
const mutate = vi.fn();
vi.mock("@/features/patients/api", () => ({
  usePatients: (query: unknown) => usePatients(query),
  useDeletePatient: () => ({
    mutate,
    reset: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  }),
}));
vi.mock("@/features/doctors/api", () => ({
  useDoctors: () => ({
    data: { data: [{ id: "d1", name: "Dr. Karim", specialization: "Cardiology" }] },
    isError: false,
  }),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

const patient = (overrides: Partial<Patient>): Patient => ({
  id: "p1",
  name: "Amina Rahman",
  gender: "female",
  date_of_birth: "1990-04-12",
  phone: "+880 1711 000000",
  email: "amina@example.com",
  condition: "stable",
  doctors: [],
  create_time: "2026-11-01T10:00:00.000Z",
  created_by: null,
  last_modified_time: "2026-11-01T10:00:00.000Z",
  last_modified_by: null,
  is_deleted: false,
  ...overrides,
});

const loaded = (rows: Patient[]): ListResult => ({
  data: {
    data: rows,
    meta: { page: 1, limit: 10, total: rows.length, total_pages: rows.length ? 1 : 0 },
  },
  isPending: false,
  isError: false,
  isFetching: false,
  isPlaceholderData: false,
  error: null,
  refetch: vi.fn(),
});

beforeEach(() => {
  replace.mockReset();
  mutate.mockReset();
  usePatients.mockClear();
  search = new URLSearchParams();
});
afterEach(cleanup);

describe("PatientsList", () => {
  test("renders rows with doctors, Unassigned, condition text and edit links", () => {
    patientsResult = loaded([
      patient({
        id: "p1",
        doctors: [
          { id: "d1", name: "Dr. Karim", specialization: "Cardiology" },
          { id: "d2", name: "Dr. Lee", specialization: "Neurology" },
        ],
      }),
      patient({ id: "p2", name: "Bilal Hossain", condition: "critical", doctors: [] }),
    ]);
    render(<PatientsList />);

    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByText("Dr. Karim, Dr. Lee")).toBeDefined();
    expect(within(rows[0]!).getByText("Stable")).toBeDefined();
    expect(within(rows[1]!).getByText("Unassigned")).toBeDefined();
    expect(within(rows[1]!).getByText("Critical")).toBeDefined();
    expect(within(rows[1]!).getByRole("link", { name: "Bilal Hossain" }).getAttribute("href")).toBe(
      "/patients/p2/edit",
    );
    // Sensitive fields stay out of the list.
    expect(screen.queryByText("amina@example.com")).toBeNull();
    expect(screen.queryByRole("button", { name: /add patient/i })).toBeNull();
  });

  test("empty state without filters points to the Doctors page", () => {
    patientsResult = loaded([]);
    render(<PatientsList />);

    expect(screen.getByText("No patients yet")).toBeDefined();
    expect(screen.getByRole("link", { name: "Go to doctors" }).getAttribute("href")).toBe(
      "/doctors",
    );
  });

  test("no results with filters offers Clear filters, which resets the URL", () => {
    search = new URLSearchParams({ condition: "critical", search: "zz", sort_by: "name" });
    patientsResult = loaded([]);
    render(<PatientsList />);

    expect(screen.getByText("No patients match these filters")).toBeDefined();
    fireEvent.click(screen.getAllByRole("button", { name: "Clear filters" })[0]!);
    expect(replace).toHaveBeenCalledWith("/patients?sort_by=name", { scroll: false });
  });

  test("passes URL filters to the API, with local day bounds for dates", () => {
    search = new URLSearchParams({
      condition: "recovered",
      gender: "male",
      doctor_id: "d1",
      start_date: "2026-11-01",
      end_date: "2026-11-02",
      sort_by: "name",
      sort_order: "asc",
      page: "2",
    });
    patientsResult = loaded([patient({})]);
    render(<PatientsList />);

    expect(usePatients).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 2,
        condition: "recovered",
        gender: "male",
        doctor_id: "d1",
        start_date: new Date("2026-11-01T00:00:00").toISOString(),
        end_date: new Date("2026-11-03T00:00:00").toISOString(),
        sort_by: "name",
        sort_order: "asc",
      }),
    );
  });

  test("delete asks for confirmation naming the patient before calling the API", () => {
    patientsResult = loaded([patient({})]);
    render(<PatientsList />);

    fireEvent.click(screen.getByRole("button", { name: "Delete Amina Rahman" }));
    expect(screen.getByText("Delete Amina Rahman?")).toBeDefined();
    expect(mutate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete patient" }));
    expect(mutate).toHaveBeenCalledWith("p1", expect.anything());
  });

  test("shows an error panel with retry", () => {
    const refetch = vi.fn();
    patientsResult = {
      ...loaded([]),
      data: undefined,
      isError: true,
      error: new Error("x"),
      refetch,
    };
    render(<PatientsList />);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });
});
