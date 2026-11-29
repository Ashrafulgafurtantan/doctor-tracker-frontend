import { describe, expect, test } from "vitest";
import { loginPath, safeNextPath } from "./redirects";

describe("safeNextPath", () => {
  test.each([
    ["/doctors/65a1", "/doctors/65a1"],
    ["/patients?condition=critical", "/patients?condition=critical"],
    [null, "/dashboard"],
    ["", "/dashboard"],
    ["https://evil.example", "/dashboard"],
    ["//evil.example", "/dashboard"],
    ["/\\evil.example", "/dashboard"],
    ["/login", "/dashboard"],
    ["/login?next=/x", "/dashboard"],
  ])("%s -> %s", (input, expected) => {
    expect(safeNextPath(input)).toBe(expected);
  });
});

describe("loginPath", () => {
  test("keeps the current page, and marks an expired session", () => {
    expect(loginPath("/doctors/1", null)).toBe("/login?next=%2Fdoctors%2F1");
    expect(loginPath("/patients", "expired")).toBe("/login?next=%2Fpatients&reason=expired");
  });

  test("a deliberate sign-out goes to a plain login page", () => {
    expect(loginPath("/dashboard", "signed_out")).toBe("/login");
  });
});
