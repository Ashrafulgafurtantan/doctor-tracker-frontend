"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/text-field";
import { userMessage } from "@/lib/api/errors";
import type { Doctor, DoctorInput } from "@/lib/api/types";
import {
  DOCTOR_FIELDS,
  EMPTY_DOCTOR,
  serverFieldErrors,
  validateDoctor,
  type DoctorField,
  type DoctorFieldErrors,
} from "./doctor-schema";

interface DoctorFormProps {
  initial?: DoctorInput;
  submitLabel: string;
  // Receives only the fields that changed when editing; resolves with the saved doctor.
  onSubmit: (input: Partial<DoctorInput>) => Promise<Doctor>;
  // Where Cancel goes, and where Save goes when nothing changed.
  cancelHref: string;
}

const FIELD_PROPS: Record<
  DoctorField,
  { label: string; type?: string; autoComplete?: string; inputMode?: "tel" | "email" }
> = {
  name: { label: "Name", autoComplete: "name" },
  specialization: { label: "Specialization" },
  hospital: { label: "Hospital", autoComplete: "organization" },
  phone: { label: "Phone", type: "tel", autoComplete: "tel", inputMode: "tel" },
  email: { label: "Email", type: "email", autoComplete: "email", inputMode: "email" },
};

export function DoctorForm({ initial, submitLabel, onSubmit, cancelHref }: DoctorFormProps) {
  const router = useRouter();
  const start = initial ?? EMPTY_DOCTOR;
  const [values, setValues] = useState<DoctorInput>(start);
  const [errors, setErrors] = useState<DoctorFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const refs = useRef<Partial<Record<DoctorField, HTMLInputElement | null>>>({});

  const changed = DOCTOR_FIELDS.filter((field) => values[field].trim() !== start[field].trim());
  const dirty = changed.length > 0;

  const focusFirst = (fieldErrors: DoctorFieldErrors) => {
    const first = DOCTOR_FIELDS.find((field) => fieldErrors[field]);
    if (first) refs.current[first]?.focus();
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const result = validateDoctor(values);
    if (!result.ok) {
      setErrors(result.errors);
      focusFirst(result.errors);
      return;
    }
    setErrors({});

    if (initial && !dirty) {
      router.push(cancelHref);
      return;
    }

    const input: Partial<DoctorInput> = initial
      ? Object.fromEntries(changed.map((field) => [field, result.data[field]]))
      : result.data;

    setSubmitting(true);
    try {
      const doctor = await onSubmit(input);
      router.push(`/doctors/${doctor.id}`);
    } catch (error) {
      const fieldErrors = serverFieldErrors(error);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        focusFirst(fieldErrors);
      } else {
        setFormError(userMessage(error));
      }
      setSubmitting(false);
    }
  }

  const setField = (field: DoctorField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const field = (name: DoctorField) => (
    <TextField
      ref={(element) => {
        refs.current[name] = element;
      }}
      id={`doctor-${name}`}
      name={name}
      required
      spellCheck={name === "email" || name === "phone" ? false : undefined}
      {...FIELD_PROPS[name]}
      value={values[name]}
      error={errors[name]}
      disabled={submitting}
      onChange={(event) => setField(name, event.target.value)}
    />
  );

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex max-w-(--layout-form-max) flex-col gap-5 rounded-lg border border-border bg-surface p-6"
      >
        {formError && <Alert tone="danger">{formError}</Alert>}
        {field("name")}
        <div className="grid gap-5 md:grid-cols-2">
          {field("specialization")}
          {field("hospital")}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {field("phone")}
          {field("email")}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 max-sm:flex-col">
          <Button type="submit" loading={submitting}>
            {submitting ? "Saving…" : submitLabel}
          </Button>
          <Button
            variant="secondary"
            disabled={submitting}
            onClick={() => (dirty ? setConfirmDiscard(true) : router.push(cancelHref))}
          >
            Cancel
          </Button>
        </div>
      </form>

      {confirmDiscard && (
        <ConfirmDialog
          open
          title="Discard changes?"
          description="The changes you made on this form have not been saved."
          confirmLabel="Discard changes"
          tone="danger"
          onConfirm={() => router.push(cancelHref)}
          onCancel={() => setConfirmDiscard(false)}
        />
      )}
    </>
  );
}
