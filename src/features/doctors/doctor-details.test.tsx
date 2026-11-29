import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import type { Doctor, Patient } from "@/lib/api/types";
import { DoctorDetails } from "./doctor-details";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }) }));
vi.mock("@/components/layout/breadcrumbs", () => ({ useBreadcrumbs: vi.fn() }));

const doctor: Doctor = {
  id: "d1",
  name: "Dr. Amina Rahman",
  specialization: "Cardiology",
  hospital: "City General",
  phone: "+880 1711-000000",
  email: "amina@example.com",
  patient_count: 2,
  create_time: "2026-11-01T10:00:00.000Z",
  created_by: null,
  last_modified_time: "2026-11-01T10:00:00.000Z",
  last_modified_by: null,
  is_deleted: false,
};

const patient = (id: string, name: string, doctorIds: string[]): Patient => ({
  id,
  name,
  gender: "female",
  date_of_birth: "1990-01-01",
  phone: "01700000000",
  email: null,
  condition: "stable",
  doctors: doctorIds.map((doctorId) => ({ id: doctorId, name: "x", specialization: "y" })),
  create_time: "2026-11-02T10:00:00.000Z",
  created_by: null,
  last_modified_time: "2026-11-02T10:00:00.000Z",
  last_modified_by: null,
  is_deleted: false,
});

let doctorResult: { data?: Doctor; isError: boolean; error: unknown; refetch: () => void };
const deleteMutate = vi.fn();
let deleteState: { isPending: boolean; error: unknown };
const assignMutate = vi.fn();
const unassignMutate = vi.fn();

const page = (rows: Patient[]) => ({
  isPending: false,
  isError: false,
  isPlaceholderData: false,
  error: null,
  data: { data: rows, meta: { page: 1, limit: 10, total: rows.length, total_pages: 1 } },
  refetch: vi.fn(),
});
let doctorPatients = page([]);
let allPatients = page([]);

vi.mock("@/features/doctors/api", () => ({
  useDoctor: () => doctorResult,
  useDeleteDoctor: () => ({ ...deleteState, mutate: deleteMutate, reset: vi.fn() }),
}));
vi.mock("@/features/patients/api", () => ({
  useDoctorPatients: () => doctorPatients,
  usePatients: () => allPatients,
  useAssignPatient: () => ({ mutate: assignMutate }),
  useUnassignPatient: () => ({
    mutate: unassignMutate,
    isPending: false,
    error: null,
    reset: vi.fn(),
  }),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});
beforeEach(() => {
  doctorResult = { data: doctor, isError: false, error: null, refetch: vi.fn() };
  deleteState = { isPending: false, error: null };
  doctorPatients = page([]);
  allPatients = page([]);
  [replace, deleteMutate, assignMutate, unassignMutate].forEach((fn) => fn.mockReset());
});
afterEach(cleanup);

describe("DoctorDetails", () => {
  test("shows the heading, contact links and record", () => {
    render(<DoctorDetails doctorId="d1" />);
    expect(screen.getByRole("heading", { level: 1, name: "Dr. Amina Rahman" })).toBeDefined();
    expect(screen.getByText("Cardiology · City General")).toBeDefined();
    expect(screen.getByRole("link", { name: "amina@example.com" }).getAttribute("href")).toBe(
      "mailto:amina@example.com",
    );
    expect(screen.getByRole("link", { name: "+880 1711-000000" }).getAttribute("href")).toBe(
      "tel:+8801711000000",
    );
    expect(screen.getByRole("link", { name: "Edit" }).getAttribute("href")).toBe(
      "/doctors/d1/edit",
    );
    expect(screen.getByRole("link", { name: "Add patient" }).getAttribute("href")).toBe(
      "/doctors/d1/patients/new",
    );
    expect(screen.getByText("No patients assigned yet")).toBeDefined();
  });

  test("404 shows Doctor not found with a way back", () => {
    doctorResult = {
      isError: true,
      error: new ApiError(404, "NOT_FOUND", "Doctor not found"),
      refetch: vi.fn(),
    };
    render(<DoctorDetails doctorId="missing" />);
    expect(screen.getByText("Doctor not found")).toBeDefined();
    expect(screen.getByRole("link", { name: "Back to doctors" }).getAttribute("href")).toBe(
      "/doctors",
    );
  });

  test("delete confirms first and shows the 409 server message in the dialog", () => {
    deleteState = {
      isPending: false,
      error: new ApiError(409, "CONFLICT", "Unassign the doctor's 2 active patients first"),
    };
    render(<DoctorDetails doctorId="d1" />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Delete Dr. Amina Rahman?")).toBeDefined();
    expect(screen.getByRole("alert").textContent).toContain("2 active patients");

    fireEvent.click(screen.getByRole("button", { name: "Delete doctor" }));
    expect(deleteMutate).toHaveBeenCalledWith("d1", expect.any(Object));
    deleteMutate.mock.calls[0]![1].onSuccess();
    expect(replace).toHaveBeenCalledWith("/doctors");
  });

  test("patient rows link to the patient and Remove confirms before unassigning", () => {
    doctorPatients = page([patient("p1", "Rina Akter", ["d1"])]);
    render(<DoctorDetails doctorId="d1" />);
    expect(screen.getByRole("link", { name: "Rina Akter" }).getAttribute("href")).toBe(
      "/patients/p1/edit",
    );
    fireEvent.click(screen.getByRole("button", { name: "Remove Rina Akter from this doctor" }));
    expect(unassignMutate).not.toHaveBeenCalled();
    expect(screen.getByText(/The patient record stays/)).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Remove patient" }));
    expect(unassignMutate).toHaveBeenCalledWith("p1", expect.any(Object));
  });

  test("assign dialog marks patients already on this doctor's list", () => {
    allPatients = page([patient("p1", "Rina Akter", ["d1"]), patient("p2", "Karim Uddin", [])]);
    render(<DoctorDetails doctorId="d1" />);
    fireEvent.click(screen.getByRole("button", { name: "Assign existing patient" }));

    expect(screen.getByText("Already assigned")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Assign Karim Uddin" }));
    expect(assignMutate).toHaveBeenCalledWith("p2", expect.any(Object));
  });
});
