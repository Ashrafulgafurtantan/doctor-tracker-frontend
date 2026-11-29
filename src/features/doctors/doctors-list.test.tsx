import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { Doctor } from "@/lib/api/types";
import type { DoctorListQuery } from "./api";
import { DoctorsList } from "./doctors-list";

const replace = vi.fn();
const push = vi.fn();
let search = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push }),
  useSearchParams: () => search,
  usePathname: () => "/doctors",
}));

type ListResult = {
  isPending: boolean;
  isError: boolean;
  isPlaceholderData: boolean;
  error: unknown;
  data?: {
    data: Doctor[];
    meta?: { page: number; limit: number; total: number; total_pages: number };
  };
  refetch: () => void;
};
let listResult: ListResult;
const useDoctors = vi.fn((query: DoctorListQuery) => {
  void query;
  return listResult;
});
vi.mock("@/features/doctors/api", () => ({
  useDoctors: (query: DoctorListQuery) => useDoctors(query),
  useDoctorFilterOptions: () => ({
    data: { specializations: ["Cardiology", "Neurology"], hospitals: ["City General"] },
  }),
}));

const doctor = (id: string, name: string, patients = 0): Doctor => ({
  id,
  name,
  specialization: "Cardiology",
  hospital: "City General",
  phone: "+880 1711-000000",
  email: `${id}@example.com`,
  patient_count: patients,
  create_time: "2026-11-01T10:00:00.000Z",
  created_by: null,
  last_modified_time: "2026-11-01T10:00:00.000Z",
  last_modified_by: null,
  is_deleted: false,
});

const loaded = (rows: Doctor[], total = rows.length): ListResult => ({
  isPending: false,
  isError: false,
  isPlaceholderData: false,
  error: null,
  data: { data: rows, meta: { page: 1, limit: 10, total, total_pages: Math.ceil(total / 10) } },
  refetch: vi.fn(),
});

beforeEach(() => {
  search = new URLSearchParams();
  replace.mockReset();
  useDoctors.mockClear();
  listResult = loaded([]);
});
afterEach(cleanup);

describe("DoctorsList", () => {
  test("renders a row per doctor with links and visible actions", () => {
    listResult = loaded([doctor("d1", "Dr. Amina Rahman", 3), doctor("d2", "Dr. Ben Okafor")], 12);
    render(<DoctorsList />);

    const link = screen.getByRole("link", { name: "Dr. Amina Rahman" });
    expect(link.getAttribute("href")).toBe("/doctors/d1");
    expect(screen.getByRole("link", { name: "View Dr. Ben Okafor" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Edit Dr. Ben Okafor" })).toBeDefined();
    expect(screen.getByText("3")).toBeDefined();
    expect(screen.getByText("Showing 1–10 of 12 doctors")).toBeDefined();
    expect(screen.getAllByText("01 Nov 2026")).toHaveLength(2);
  });

  test("shows skeleton rows on first load", () => {
    listResult = { ...loaded([]), isPending: true, data: undefined };
    render(<DoctorsList />);
    expect(screen.getByText("Doctors (loading)")).toBeDefined();
    expect(screen.queryByText("No doctors yet")).toBeNull();
  });

  test("empty database: 'No doctors yet' with an Add doctor action", () => {
    render(<DoctorsList />);
    expect(screen.getByText("No doctors yet")).toBeDefined();
    expect(screen.getAllByRole("link", { name: "Add doctor" })).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
  });

  test("no results for filters: offers Clear filters, which keeps the sort", () => {
    search = new URLSearchParams({ search: "zzz", sort_by: "name", sort_order: "asc" });
    render(<DoctorsList />);
    expect(screen.getByText("No doctors match these filters")).toBeDefined();

    fireEvent.click(screen.getAllByRole("button", { name: "Clear filters" })[0]!);
    expect(replace).toHaveBeenCalledWith("/doctors?sort_by=name&sort_order=asc", { scroll: false });
  });

  test("sends URL filters to the API, with dates as local day bounds", () => {
    search = new URLSearchParams({
      search: "card",
      specialization: "Cardiology",
      from: "2026-11-01",
      to: "2026-11-30",
      sort_by: "name",
      sort_order: "desc",
      page: "2",
    });
    render(<DoctorsList />);
    expect(useDoctors).toHaveBeenLastCalledWith({
      page: 2,
      search: "card",
      specialization: "Cardiology",
      hospital: undefined,
      start_date: new Date("2026-11-01T00:00:00").toISOString(),
      end_date: new Date("2026-12-01T00:00:00").toISOString(),
      sort_by: "name",
      sort_order: "desc",
    });
    expect((screen.getByLabelText("Sort doctors") as HTMLSelectElement).value).toBe("name:desc");
  });

  test("a reversed date range is flagged and the end date is not sent", () => {
    search = new URLSearchParams({ from: "2026-11-30", to: "2026-11-01" });
    render(<DoctorsList />);
    expect(screen.getByRole("alert").textContent).toContain("must be on or before");
    expect(useDoctors.mock.lastCall?.[0].end_date).toBeUndefined();
  });

  test("changing a select writes the URL and resets the page", () => {
    search = new URLSearchParams({ page: "3" });
    listResult = loaded([doctor("d1", "Dr. Amina Rahman")]);
    render(<DoctorsList />);
    fireEvent.change(screen.getByLabelText("Specialization"), { target: { value: "Neurology" } });
    expect(replace).toHaveBeenCalledWith("/doctors?specialization=Neurology", { scroll: false });
  });

  test("error state offers a retry", () => {
    const refetch = vi.fn();
    listResult = { ...loaded([]), isError: true, data: undefined, error: new Error("x"), refetch };
    render(<DoctorsList />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });
});
