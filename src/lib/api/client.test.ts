import { describe, expect, test } from "vitest";
import { buildUrl } from "./client";

describe("buildUrl", () => {
  test("keeps an absolute API base and drops empty query values", () => {
    expect(
      buildUrl("/doctors", { page: 2, search: "", hospital: undefined }, "http://api.test/api/v1"),
    ).toBe("http://api.test/api/v1/doctors?page=2");
  });

  test("resolves a relative API base against the page origin (same-domain deployment)", () => {
    expect(buildUrl("/patients", { condition: "critical" }, "/api/v1")).toBe(
      `${window.location.origin}/api/v1/patients?condition=critical`,
    );
  });
});
