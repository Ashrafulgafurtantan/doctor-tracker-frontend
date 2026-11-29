"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { TextField } from "@/components/ui/text-field";
import { ApiError, userMessage } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth/auth-provider";
import { safeNextPath } from "@/lib/auth/redirects";

// Mirrors the backend login schema (email ≤ 254, password 1–200) with readable messages.
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address")
    .pipe(z.email("Enter a valid email address").max(254, "Email is too long")),
  password: z.string().min(1, "Enter your password").max(200, "Password is too long"),
});

type FieldErrors = Partial<Record<"email" | "password", string>>;

function messageFor(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return "Email or password is incorrect.";
  }
  return userMessage(error); // 429 uses the server's "Too many login attempts" text
}

export function LoginForm() {
  const { status, login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const expired = searchParams.get("reason") === "expired";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Already signed in (valid refresh cookie, or just logged in): go to the requested page.
  useEffect(() => {
    if (status === "authenticated") router.replace(next);
  }, [status, next, router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        errors[field] ??= issue.message;
      }
      setFieldErrors(errors);
      (errors.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      // Redirect happens in the effect above once the session state updates.
    } catch (error) {
      // Both fields keep their values so the admin can correct and resubmit.
      setFormError(messageFor(error));
      setSubmitting(false);
    }
  }

  const clearError = (field: keyof FieldErrors) =>
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {expired && !formError && (
        <Alert tone="info">Your session expired. Sign in again to continue.</Alert>
      )}
      {formError && <Alert tone="danger">{formError}</Alert>}

      <TextField
        ref={emailRef}
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        inputMode="email"
        spellCheck={false}
        required
        value={email}
        error={fieldErrors.email}
        disabled={submitting}
        onChange={(event) => {
          setEmail(event.target.value);
          clearError("email");
        }}
      />

      <TextField
        ref={passwordRef}
        id="password"
        label="Password"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        required
        value={password}
        error={fieldErrors.password}
        disabled={submitting}
        onChange={(event) => {
          setPassword(event.target.value);
          clearError("password");
        }}
        trailing={
          <IconButton
            label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((shown) => !shown)}
          >
            {showPassword ? (
              <EyeOff aria-hidden size={18} strokeWidth={1.75} />
            ) : (
              <Eye aria-hidden size={18} strokeWidth={1.75} />
            )}
          </IconButton>
        }
      />

      <Button type="submit" loading={submitting} className="mt-3 w-full">
        {submitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
