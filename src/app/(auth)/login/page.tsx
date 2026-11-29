import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

// Contract §4.1: canvas background, centred white panel (440px max, 40px padding, 18px radius,
// standard border, card shadow), Manrope 30px product title, 14px supporting text.
export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4 py-12">
      <div className="w-full max-w-(--layout-login-max) rounded-xl border border-border bg-surface p-10 shadow-card">
        <p className="text-xs font-semibold tracking-overline text-primary uppercase">
          Admin portal
        </p>
        <h1 className="mt-2 font-heading text-3xl text-text">Doctor Tracker</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Sign in to manage doctors, their patients and the assignments between them.
        </p>
        <div className="mt-8">
          {/* LoginForm reads ?next= and ?reason= with useSearchParams, which needs a Suspense
              boundary under Cache Components; the fallback keeps the panel's height stable. */}
          <Suspense fallback={<div className="h-64" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
