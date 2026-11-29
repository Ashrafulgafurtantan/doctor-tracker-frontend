import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import type { Patient } from "@/lib/api/types";
import { EditPatientView } from "./edit-patient-view";
import { NewPatientView } from "./new-patient-view";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
}));

const PATIENT: Patient = {
  id: "p1",
  name: "Amina Rahman",
  gender: "female",
  date_of_birth: "1990-04-12",
  phone: "+880 1711 000000",
  email: "amina@example.com",
  condition: "under_observation",
  doctors: [{ id: "d1", name: "Dr. Karim", specialization: "Cardiology" }],
  create_time: "2026-11-01T10:00:00.000Z",
  created_by: null,
  last_modified_time: "2026-11-01T10:00:00.000Z",
  last_modified_by: null,
  is_deleted: false,
};

interface QueryState<T> {
  data?: T;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
}
const ok = <T,>(data: T): QueryState<T> => ({
  data,
  isPending: false,
  isError: false,
  error: null,
  refetch: vi.fn(),
});
const failed = <T,>(error: unknown): QueryState<T> => ({
  isPending: false,
  isError: true,
  error,
  refetch: vi.fn(),
});

let patientState: QueryState<Patient>;
let doctorState: QueryState<{ id: string; name: string; specialization: string }>;
const updatePatient = vi.fn();
const createPatient = vi.fn();
const mutation = (mutateAsync = vi.fn()) => ({
  mutate: vi.fn(),
  mutateAsync,
  reset: vi.fn(),
  isPending: false,
  isError: false,
  error: null,
});

vi.mock("@/features/patients/api", () => ({
  usePatient: () => patientState,
  useUpdatePatient: () => mutation(updatePatient),
  useCreatePatientForDoctor: () => mutation(createPatient),
  useDeletePatient: () => mutation(),
}));
vi.mock("@/features/doctors/api", () => ({
  useDoctor: () => doctorState,
  useDoctors: () => ({
    isPending: false,
    isError: false,
    data: {
      data: [
        { id: "d1", name: "Dr. Karim", specialization: "Cardiology" },
        { id: "d2", name: "Dr. Lee", specialization: "Neurology" },
      ],
    },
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
beforeEach(() => {
  push.mockReset();
  updatePatient.mockReset().mockResolvedValue(PATIENT);
  createPatient.mockReset().mockResolvedValue(PATIENT);
  patientState = ok(PATIENT);
  doctorState = ok({ id: "d9", name: "Dr. Nadia", specialization: "Pediatrics" });
});
afterEach(cleanup);

const save = () => fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

describe("EditPatientView", () => {
  test("prefills the form and lists current doctors", () => {
    render(<EditPatientView patientId="p1" />);

    expect((screen.getByLabelText(/^Name/) as HTMLInputElement).value).toBe("Amina Rahman");
    expect((screen.getByLabelText(/^Email/) as HTMLInputElement).value).toBe("amina@example.com");
    expect((screen.getByLabelText(/^Condition/) as HTMLSelectElement).value).toBe(
      "under_observation",
    );
    const chips = screen.getByRole("list", { name: "Assigned doctors" });
    expect(within(chips).getByText("Dr. Karim")).toBeDefined();
  });

  test("removing and adding doctors sends the new doctor_ids set; empty email sends null", async () => {
    render(<EditPatientView patientId="p1" />);

    fireEvent.click(screen.getByRole("button", { name: "Remove Dr. Karim" }));
    expect(screen.getByText(/No doctors assigned/)).toBeDefined();
    fireEvent.change(screen.getByLabelText("Doctor to add"), { target: { value: "d2" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: "" } });
    save();

    await waitFor(() => expect(updatePatient).toHaveBeenCalledTimes(1));
    expect(updatePatient.mock.calls[0]![0]).toMatchObject({ doctor_ids: ["d2"], email: null });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/patients"));
  });

  test("a patient can be saved with no doctors", async () => {
    render(<EditPatientView patientId="p1" />);
    fireEvent.click(screen.getByRole("button", { name: "Remove Dr. Karim" }));
    save();
    await waitFor(() => expect(updatePatient.mock.calls[0]![0]).toMatchObject({ doctor_ids: [] }));
  });

  test("shows a body.doctor_ids error in the doctors section", async () => {
    updatePatient.mockRejectedValue(
      new ApiError(400, "VALIDATION_ERROR", "Validation failed", [
        { path: "body.doctor_ids", message: "one or more doctors do not exist" },
      ]),
    );
    render(<EditPatientView patientId="p1" />);
    save();

    expect(await screen.findByText("One or more doctors do not exist")).toBeDefined();
    expect(push).not.toHaveBeenCalled();
  });

  test("404 shows a not-found panel linking back to patients", () => {
    patientState = failed(new ApiError(404, "NOT_FOUND", "Patient not found"));
    render(<EditPatientView patientId="missing" />);

    expect(screen.getByText("Patient not found")).toBeDefined();
    expect(screen.getByRole("link", { name: "Back to patients" }).getAttribute("href")).toBe(
      "/patients",
    );
  });

  test("delete confirms with the patient's name", () => {
    render(<EditPatientView patientId="p1" />);
    fireEvent.click(screen.getByRole("button", { name: "Delete patient" }));
    expect(screen.getByText("Delete Amina Rahman?")).toBeDefined();
  });
});

describe("NewPatientView", () => {
  test("names the doctor the patient will be assigned to and returns to the doctor on save", async () => {
    render(<NewPatientView doctorId="d9" />);
    expect(screen.getByText(/assigned to Dr\. Nadia \(Pediatrics\)/)).toBeDefined();

    fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: "Rafi Ahmed" } });
    fireEvent.change(screen.getByLabelText(/^Gender/), { target: { value: "male" } });
    fireEvent.change(screen.getByLabelText(/^Date of birth/), { target: { value: "2001-02-03" } });
    fireEvent.change(screen.getByLabelText(/^Phone/), { target: { value: "01711000000" } });
    fireEvent.change(screen.getByLabelText(/^Condition/), { target: { value: "stable" } });
    fireEvent.click(screen.getByRole("button", { name: "Add patient" }));

    await waitFor(() => expect(createPatient).toHaveBeenCalledTimes(1));
    expect(createPatient.mock.calls[0]![0]).toEqual({
      name: "Rafi Ahmed",
      gender: "male",
      date_of_birth: "2001-02-03",
      phone: "01711000000",
      condition: "stable",
    });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/doctors/d9"));
  });

  test("unknown doctor shows a not-found panel linking to Doctors", () => {
    doctorState = failed(new ApiError(404, "NOT_FOUND", "Doctor not found"));
    render(<NewPatientView doctorId="missing" />);

    expect(screen.getByText("Doctor not found")).toBeDefined();
    expect(screen.getByRole("link", { name: "Go to doctors" }).getAttribute("href")).toBe(
      "/doctors",
    );
  });
});
