import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import type { Doctor } from "@/lib/api/types";
import { DoctorForm } from "./doctor-form";
import { serverFieldErrors, validateDoctor } from "./doctor-schema";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }) }));

beforeAll(() => {
  // jsdom has no modal dialog support.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});
beforeEach(() => push.mockReset());
afterEach(cleanup);

const valid = {
  name: "Dr. Amina Rahman",
  specialization: "Cardiology",
  hospital: "City General",
  phone: "+880 1711-000000",
  email: "amina@example.com",
};

const saved = { id: "d1", ...valid } as Doctor;
const input = (label: string) => screen.getByLabelText(new RegExp(`^${label}`)) as HTMLInputElement;
const fill = (values: Partial<typeof valid>) => {
  const labels = {
    name: "Name",
    specialization: "Specialization",
    hospital: "Hospital",
    phone: "Phone",
    email: "Email",
  } as const;
  for (const [key, value] of Object.entries(values)) {
    fireEvent.change(input(labels[key as keyof typeof labels]), { target: { value } });
  }
};
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save doctor" }));

describe("validateDoctor", () => {
  test("mirrors the backend rules", () => {
    expect(validateDoctor(valid).ok).toBe(true);
    const bad = validateDoctor({
      name: " A ",
      specialization: "x".repeat(101),
      hospital: "",
      phone: "12-34",
      email: "nope",
    });
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.errors).toEqual({
      name: "Name must be at least 2 characters",
      specialization: "Specialization must be 100 characters or fewer",
      hospital: "Enter the hospital",
      phone: "Use digits, spaces, + - ( ) only (6–30 characters)",
      email: "Enter a valid email address",
    });
    const fewDigits = validateDoctor({ ...valid, phone: "(12) -- 34" });
    expect(!fewDigits.ok && fewDigits.errors.phone).toBe("Include at least 6 digits");
  });

  test("trims values before sending", () => {
    const result = validateDoctor({ ...valid, name: "  Dr. Amina Rahman  " });
    expect(result.ok && result.data.name).toBe("Dr. Amina Rahman");
  });

  test("maps server 400 details and 409 to fields", () => {
    expect(
      serverFieldErrors(
        new ApiError(400, "VALIDATION_ERROR", "Invalid", [
          { path: "body.phone", message: "must contain at least 6 digits" },
          { path: "query.page", message: "ignored" },
        ]),
      ),
    ).toEqual({ phone: "Must contain at least 6 digits" });
    expect(serverFieldErrors(new ApiError(409, "CONFLICT", "dup"))).toEqual({
      email: "A doctor with this email already exists",
    });
  });
});

describe("DoctorForm", () => {
  test("empty submit shows a message under every field and focuses the first", () => {
    const onSubmit = vi.fn();
    render(<DoctorForm submitLabel="Save doctor" cancelHref="/doctors" onSubmit={onSubmit} />);
    save();

    expect(screen.getByText("Enter the name")).toBeDefined();
    expect(screen.getByText("Enter the specialization")).toBeDefined();
    expect(screen.getByText("Enter the hospital")).toBeDefined();
    expect(screen.getByText("Enter the phone number")).toBeDefined();
    expect(screen.getByText("Enter the email address")).toBeDefined();
    expect(input("Name").getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(input("Name"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("creates with trimmed values and opens the new doctor", async () => {
    const onSubmit = vi.fn().mockResolvedValue(saved);
    render(<DoctorForm submitLabel="Save doctor" cancelHref="/doctors" onSubmit={onSubmit} />);
    fill({ ...valid, email: " amina@example.com " });
    save();

    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/doctors/d1"));
    expect(onSubmit).toHaveBeenCalledWith(valid);
  });

  test("409 shows the duplicate-email error on the email field and keeps the inputs", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(new ApiError(409, "CONFLICT", "A doctor with this email already exists"));
    render(<DoctorForm submitLabel="Save doctor" cancelHref="/doctors" onSubmit={onSubmit} />);
    fill(valid);
    save();

    expect(await screen.findByText("A doctor with this email already exists")).toBeDefined();
    expect(input("Email").getAttribute("aria-invalid")).toBe("true");
    expect(input("Email").value).toBe(valid.email);
    expect(input("Name").value).toBe(valid.name);
    expect(input("Name").disabled).toBe(false);
    expect(push).not.toHaveBeenCalled();
  });

  test("a server failure without field details shows one form-level message", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new ApiError(0, "NETWORK_ERROR", "offline"));
    render(<DoctorForm submitLabel="Save doctor" cancelHref="/doctors" onSubmit={onSubmit} />);
    fill(valid);
    save();
    expect((await screen.findByRole("alert")).textContent).toContain("Can't reach the server");
    expect(input("Phone").value).toBe(valid.phone);
  });

  test("edit sends only the changed fields", async () => {
    const onSubmit = vi.fn().mockResolvedValue(saved);
    render(
      <DoctorForm
        initial={valid}
        submitLabel="Save doctor"
        cancelHref="/doctors/d1"
        onSubmit={onSubmit}
      />,
    );
    fill({ hospital: "North Clinic" });
    save();
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ hospital: "North Clinic" }));
  });

  test("cancel leaves straight away when clean, and asks first when dirty", () => {
    render(<DoctorForm submitLabel="Save doctor" cancelHref="/doctors" onSubmit={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(push).toHaveBeenCalledWith("/doctors");

    push.mockReset();
    fill({ name: "Dr. New" });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText("Discard changes?")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(push).toHaveBeenCalledWith("/doctors");
  });
});
