import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { DashboardSummary, DashboardTrends } from "@/lib/api/types";
import { useDashboardSummary, useDashboardTrends } from "@/features/dashboard/api";
import { DashboardView } from "./dashboard-view";

vi.mock("@/features/dashboard/api", () => ({
  useDashboardSummary: vi.fn(),
  useDashboardTrends: vi.fn(),
}));

const summaryMock = vi.mocked(useDashboardSummary);
const trendsMock = vi.mocked(useDashboardTrends);

const SUMMARY: DashboardSummary = {
  total_doctors: 12,
  total_patients: 1234,
  unassigned_patients: 7,
  average_patients_per_doctor: 2.46,
  patients_by_condition: [
    { condition: "stable", count: 600 },
    { condition: "under_observation", count: 300 },
    { condition: "critical", count: 34 },
    { condition: "recovered", count: 300 },
  ],
  patients_by_gender: [
    { gender: "male", count: 600 },
    { gender: "female", count: 600 },
    { gender: "other", count: 34 },
  ],
  patients_per_doctor: [
    { doctor_id: "d1", name: "Amina Rahman", specialization: "Cardiology", patient_count: 40 },
    { doctor_id: "d2", name: "Karim Hasan", specialization: "Neurology", patient_count: 10 },
  ],
};

function trends(buckets: DashboardTrends["buckets"]): DashboardTrends {
  return {
    interval: "day",
    timezone: "UTC",
    start_date: buckets[0]?.period_start ?? "2026-11-27",
    end_date: buckets[buckets.length - 1]?.period_start ?? "2026-11-29",
    totals: {
      patients: buckets.reduce((s, b) => s + b.patients, 0),
      doctors: buckets.reduce((s, b) => s + b.doctors, 0),
    },
    buckets,
  };
}

const BUCKETS = [
  { period_start: "2026-11-27", patients: 3, doctors: 1 },
  { period_start: "2026-11-28", patients: 0, doctors: 0 },
  { period_start: "2026-11-29", patients: 5, doctors: 2 },
];

// Only the fields the components read; the hooks are mocked.
function querySummary(overrides: Record<string, unknown>) {
  summaryMock.mockReturnValue({
    data: undefined,
    error: null,
    refetch: vi.fn(),
    ...overrides,
  } as unknown as ReturnType<typeof useDashboardSummary>);
}

function queryTrends(overrides: Record<string, unknown>) {
  trendsMock.mockReturnValue({
    data: undefined,
    error: null,
    isPending: false,
    isPlaceholderData: false,
    refetch: vi.fn(),
    ...overrides,
  } as unknown as ReturnType<typeof useDashboardTrends>);
}

beforeEach(() => {
  querySummary({ data: SUMMARY });
  queryTrends({ data: trends(BUCKETS) });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("summary", () => {
  test("renders the three metrics with Total patients as the key figure", () => {
    render(<DashboardView />);
    const summary = screen.getByRole("region", { name: "Summary" });
    expect(within(summary).getByText("1,234")).toBeDefined();
    expect(within(summary).getByText("12")).toBeDefined();
    expect(within(summary).getByText("7")).toBeDefined();
    expect(within(summary).getByText("Average 2.5 patients per doctor")).toBeDefined();
    expect(within(summary).getByText("1,234").className).toContain("text-4xl");
    expect(summaryMock).toHaveBeenCalledWith(8);
  });

  test("shows a skeleton, not zeros, while loading", () => {
    querySummary({ data: undefined });
    render(<DashboardView />);
    expect(screen.queryByRole("region", { name: "Summary" })).toBeNull();
    expect(screen.getByText("Loading summary")).toBeDefined();
  });

  test("shows an error with a working retry", () => {
    const refetch = vi.fn();
    querySummary({ error: new Error("boom"), refetch });
    render(<DashboardView />);
    expect(screen.getByRole("alert")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });
});

describe("distribution", () => {
  test("condition legend lists all four conditions with counts and percentages", () => {
    render(<DashboardView />);
    const legend = screen.getByRole("list", { name: "Condition breakdown" });
    const items = within(legend).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "Stable60049%",
      "Under observation30024%",
      "Critical343%",
      "Recovered30024%",
    ]);
  });

  test("patients per doctor links each doctor to its page", () => {
    render(<DashboardView />);
    const link = screen.getByRole("link", { name: "Amina Rahman" });
    expect(link.getAttribute("href")).toBe("/doctors/d1");
    expect(screen.getByText("Cardiology")).toBeDefined();
  });

  test("patients per doctor shows an empty message when nobody has patients", () => {
    querySummary({ data: { ...SUMMARY, patients_per_doctor: [] } });
    render(<DashboardView />);
    expect(screen.getByText(/No doctor has patients yet/)).toBeDefined();
  });
});

describe("trends", () => {
  test("starts on Day and the interval buttons change the query", () => {
    render(<DashboardView />);
    expect(trendsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ interval: "day", timezone: expect.any(String) }),
    );
    const day = screen.getByRole("button", { name: "Day" });
    expect(day.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Week" }));
    expect(trendsMock).toHaveBeenLastCalledWith(expect.objectContaining({ interval: "week" }));
    expect(screen.getByRole("button", { name: "Week" }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    const last = trendsMock.mock.lastCall?.[0];
    expect(last?.interval).toBe("month");
    expect(last?.start_date).toMatch(/^\d{4}-\d{2}-01$/);
    expect(last?.end_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("shows the period totals and a labelled chart", () => {
    render(<DashboardView />);
    const chart = screen.getByRole("img");
    expect(chart.getAttribute("aria-label")).toContain("8 new patients and 3 new doctors");
    expect(screen.getByText("New patients", { selector: "dt" }).nextSibling?.textContent).toBe("8");
  });

  test("focusing a column shows its values in a tooltip", () => {
    render(<DashboardView />);
    const column = screen.getByLabelText("29 Nov 2026: 5 new patients, 2 new doctors");
    fireEvent.focus(column);
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("5 new patients");
    expect(column.getAttribute("aria-describedby")).toBe(tooltip.id);
  });

  test("zero data shows an honest empty message instead of a chart", () => {
    queryTrends({
      data: trends(BUCKETS.map((b) => ({ ...b, patients: 0, doctors: 0 }))),
    });
    render(<DashboardView />);
    expect(screen.getByText(/No patients or doctors were added/)).toBeDefined();
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.queryByRole("button", { name: "Show as table" })).toBeNull();
  });

  test("Show as table renders the bucket values in a table", () => {
    render(<DashboardView />);
    fireEvent.click(screen.getByRole("button", { name: "Show as table" }));
    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(4);
    expect(rows[1]?.textContent).toBe("27 Nov 202631");
    expect(rows[3]?.textContent).toBe("29 Nov 202652");
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("button", { name: "Show as chart" })).toBeDefined();
  });

  test("shows an error with retry when trends fail", () => {
    const refetch = vi.fn();
    queryTrends({ error: new Error("down"), refetch });
    render(<DashboardView />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });
});
