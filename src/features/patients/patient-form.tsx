"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { userMessage } from "@/lib/api/errors";
import { CONDITION_LABELS, GENDER_LABELS, GENDERS, PATIENT_CONDITIONS } from "@/lib/api/types";
import {
  MIN_BIRTH_DATE,
  PATIENT_FIELDS,
  serverFieldErrors,
  todayIso,
  validatePatient,
  type ParsedPatient,
  type PatientField,
  type PatientFormValues,
} from "./patient-schema";

const GENDER_OPTIONS = GENDERS.map((value) => ({ value, label: GENDER_LABELS[value] }));
const CONDITION_OPTIONS = PATIENT_CONDITIONS.map((value) => ({
  value,
  label: CONDITION_LABELS[value],
}));

interface PatientFormProps {
  initialValues: PatientFormValues;
  submitLabel: string;
  cancelHref: string;
  // Throws on failure (usually an ApiError); the form maps field details and keeps the inputs.
  onSubmit: (data: ParsedPatient) => Promise<void>;
  // Extra section between the fields and the actions (e.g. assigned doctors on edit). It gets
  // server errors for paths the form itself does not own, such as doctor_ids.
  extra?: (serverErrors: Record<string, string>) => ReactNode;
  extraFields?: string[];
  extraDirty?: boolean;
}

const isPatientField = (key: string): key is PatientField =>
  (PATIENT_FIELDS as readonly string[]).includes(key);

export function PatientForm({
  initialValues,
  submitLabel,
  cancelHref,
  onSubmit,
  extra,
  extraFields = [],
  extraDirty = false,
}: PatientFormProps) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Partial<Record<PatientField, string>>>({});
  const [extraErrors, setExtraErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const today = todayIso();

  const dirty =
    extraDirty || PATIENT_FIELDS.some((field) => values[field] !== initialValues[field]);

  // Closing the tab or reloading with unsaved changes asks the browser to confirm.
  useEffect(() => {
    if (!dirty || submitting) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, submitting]);

  const focusFirst = (fieldErrors: Partial<Record<PatientField, string>>) => {
    const first = PATIENT_FIELDS.find((field) => fieldErrors[field]);
    if (first) document.getElementById(`patient-${first}`)?.focus();
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);
    setExtraErrors({});

    const result = validatePatient(values, today);
    if (result.errors) {
      setErrors(result.errors);
      focusFirst(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit(result.data);
    } catch (error) {
      const fromServer = serverFieldErrors(error);
      const fieldErrors: Partial<Record<PatientField, string>> = {};
      const other: Record<string, string> = {};
      const unplaced: string[] = [];
      for (const [key, message] of Object.entries(fromServer)) {
        if (isPatientField(key)) fieldErrors[key] = message;
        else if (extraFields.includes(key)) other[key] = message;
        else unplaced.push(message);
      }
      setErrors(fieldErrors);
      setExtraErrors(other);
      const hasPlaced = Object.keys(fieldErrors).length + Object.keys(other).length > 0;
      setFormError(
        hasPlaced && unplaced.length === 0
          ? "Some details need attention. Check the highlighted fields."
          : [userMessage(error), ...unplaced].join(" "),
      );
      focusFirst(fieldErrors);
      setSubmitting(false);
    }
  }

  const setField = (field: PatientField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const text = (field: PatientField) => ({
    id: `patient-${field}`,
    value: values[field],
    error: errors[field],
    disabled: submitting,
    onChange: (event: { target: { value: string } }) => setField(field, event.target.value),
  });

  const cancel = () => (dirty ? setConfirmDiscard(true) : router.push(cancelHref));

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex max-w-(--layout-form-max) flex-col gap-8 rounded-lg border border-border bg-surface p-6"
    >
      {formError && <Alert tone="danger">{formError}</Alert>}

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-5 text-xl text-text">Personal details</legend>
        <TextField {...text("name")} label="Name" autoComplete="off" maxLength={100} required />
        <div className="grid gap-5 md:grid-cols-2">
          <Select
            {...text("gender")}
            label="Gender"
            placeholder="Choose a gender"
            options={GENDER_OPTIONS}
            required
          />
          <TextField
            {...text("date_of_birth")}
            label="Date of birth"
            type="date"
            min={MIN_BIRTH_DATE}
            max={today}
            required
          />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-5 text-xl text-text">Contact and status</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            {...text("phone")}
            label="Phone"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            required
          />
          <TextField
            {...text("email")}
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="off"
            spellCheck={false}
            hint="Optional"
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Select
            {...text("condition")}
            label="Condition"
            placeholder="Choose a condition"
            options={CONDITION_OPTIONS}
            required
          />
        </div>
      </fieldset>

      {extra?.(extraErrors)}

      <div className="flex flex-wrap gap-3 max-sm:flex-col-reverse">
        <Button type="submit" loading={submitting} className="max-sm:w-full">
          {submitting ? "Saving…" : submitLabel}
        </Button>
        <Button
          variant="secondary"
          disabled={submitting}
          onClick={cancel}
          className="max-sm:w-full"
        >
          Cancel
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard changes?"
        description="The changes you made on this form will be lost."
        confirmLabel="Discard changes"
        tone="danger"
        onConfirm={() => {
          setConfirmDiscard(false);
          router.push(cancelHref);
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
    </form>
  );
}
