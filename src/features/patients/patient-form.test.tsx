import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { PatientForm } from "./patient-form";
import {
  EMPTY_PATIENT_VALUES,
  serverFieldErrors,
  toPatientInput,
  validatePatient,
  type PatientFormValues,
} from "./patient-schema";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
}));

// jsdom has no modal dialog support.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
beforeEach(() => push.mockReset());
afterEach(cleanup);

const VALID: PatientFormValues = {
  name: "Amina Rahman",
  gender: "female",
  date_of_birth: "1990-04-12",
  phone: "+880 1711-000000",
  email: "",
  condition: "stable",
};

const field = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

function renderForm(
  onSubmit = vi.fn().mockResolvedValue(undefined),
  initial = EMPTY_PATIENT_VALUES,
) {
  render(
    <PatientForm
      initialValues={initial}
      submitLabel="Save"
      cancelHref="/doctors/d1"
      onSubmit={onSubmit}
    />,
  );
  return onSubmit;
}

function fill(values: Partial<PatientFormValues>) {
  const labels: Record<keyof PatientFormValues, RegExp> = {
    name: /^Name/,
    gender: /^Gender/,
    date_of_birth: /^Date of birth/,
    phone: /^Phone/,
    email: /^Email/,
    condition: /^Condition/,
  };
  for (const [key, value] of Object.entries(values)) {
    fireEvent.change(field(labels[key as keyof PatientFormValues]), { target: { value } });
  }
}

describe("PatientForm", () => {
  test("empty submit shows every required-field error and does not call the API", () => {
    const onSubmit = renderForm();
    save();

    expect(screen.getByText("Enter the patient's name")).toBeDefined();
    expect(screen.getByText("Select the patient's gender")).toBeDefined();
    expect(screen.getByText("Enter the date of birth")).toBeDefined();
    expect(screen.getByText("Enter a phone number")).toBeDefined();
    expect(screen.getByText("Select the patient's condition")).toBeDefined();
    expect(field(/^Name/).getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(field(/^Name/));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("rejects a future date of birth", () => {
    const onSubmit = renderForm();
    fill({ ...VALID, date_of_birth: "2999-01-01" });
    save();

    expect(screen.getByText("Date of birth can't be in the future")).toBeDefined();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("sends trimmed values and omits an empty email", async () => {
    const onSubmit = renderForm();
    fill({ ...VALID, name: "  Amina Rahman  " });
    save();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0]).toEqual({ ...VALID, name: "Amina Rahman" });
  });

  test("maps a server 400 detail to its field and keeps every input", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError(400, "VALIDATION_ERROR", "Validation failed", [
          { path: "body.phone", message: "must contain at least 6 digits" },
        ]),
      );
    renderForm(onSubmit);
    fill({ ...VALID, email: "amina@example.com" });
    save();

    expect(await screen.findByText("Must contain at least 6 digits")).toBeDefined();
    expect(field(/^Phone/).getAttribute("aria-invalid")).toBe("true");
    expect(field(/^Name/).value).toBe("Amina Rahman");
    expect(field(/^Email/).value).toBe("amina@example.com");
    expect(field(/^Date of birth/).value).toBe("1990-04-12");
    expect(screen.getByRole("button", { name: "Save" })).toHaveProperty("disabled", false);
  });

  test("shows a non-field server error in the form alert", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(new ApiError(0, "NETWORK_ERROR", "Could not reach the server"));
    renderForm(onSubmit);
    fill(VALID);
    save();

    expect((await screen.findByRole("alert")).textContent).toContain("Can't reach the server");
  });

  test("Cancel on a clean form leaves at once; on a dirty form it asks first", () => {
    renderForm(undefined, VALID);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(push).toHaveBeenCalledWith("/doctors/d1");

    push.mockReset();
    fill({ name: "Changed name" });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(push).toHaveBeenCalledWith("/doctors/d1");
  });
});

describe("patient schema helpers", () => {
  test("validates phone digits, dates before 1900 and email format", () => {
    const result = validatePatient(
      { ...VALID, phone: "(--) +", date_of_birth: "1899-12-31", email: "nope" },
      "2026-11-29",
    );
    expect(result.errors?.phone).toBeDefined();
    expect(result.errors?.date_of_birth).toBe("Date of birth must be 1 Jan 1900 or later");
    expect(result.errors?.email).toBe("Enter a valid email address");
  });

  test("empty email is omitted on create and null on edit", () => {
    const data = validatePatient(VALID, "2026-11-29").data!;
    expect("email" in toPatientInput(data, "create")).toBe(false);
    expect(toPatientInput(data, "edit").email).toBeNull();
  });

  test("serverFieldErrors strips the body. prefix", () => {
    const error = new ApiError(400, "VALIDATION_ERROR", "Validation failed", [
      { path: "body.doctor_ids", message: "unknown doctor" },
    ]);
    expect(serverFieldErrors(error)).toEqual({ doctor_ids: "Unknown doctor" });
  });
});
