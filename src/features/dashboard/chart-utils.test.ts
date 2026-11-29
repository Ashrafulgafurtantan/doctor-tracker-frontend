import { describe, expect, test } from "vitest";
import {
  formatBucketLabel,
  formatBucketPeriod,
  labelIndexes,
  niceTicks,
  percentOf,
  presetRange,
  toLocalIsoDate,
} from "./chart-utils";

describe("niceTicks", () => {
  test.each([
    [0, [0, 1, 2]],
    [1, [0, 1, 2]],
    [3, [0, 1, 2, 3]],
    [4, [0, 2, 4]],
    [7, [0, 5, 10]],
    [11, [0, 5, 10, 15]],
    [100, [0, 50, 100]],
    [230, [0, 100, 200, 300]],
  ])("max %i -> %j", (max, expected) => {
    expect(niceTicks(max)).toEqual(expected);
  });

  test("always 3 or 4 ticks starting at 0 and covering the max", () => {
    for (let max = 0; max <= 2000; max += 7) {
      const ticks = niceTicks(max);
      expect(ticks.length).toBeGreaterThanOrEqual(3);
      expect(ticks.length).toBeLessThanOrEqual(4);
      expect(ticks[0]).toBe(0);
      expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(max);
      expect(ticks.every(Number.isInteger)).toBe(true);
    }
  });
});

describe("labelIndexes", () => {
  test("keeps every label when they fit", () => {
    expect(labelIndexes(5, 10)).toEqual([0, 1, 2, 3, 4]);
  });

  test("thins to at most maxLabels, always keeping the latest bucket", () => {
    const indexes = labelIndexes(30, 6);
    expect(indexes.length).toBeLessThanOrEqual(6);
    expect(indexes[indexes.length - 1]).toBe(29);
    expect(indexes).toEqual([4, 9, 14, 19, 24, 29]);
  });

  test("handles empty input and a zero budget", () => {
    expect(labelIndexes(0, 5)).toEqual([]);
    expect(labelIndexes(3, 0)).toEqual([2]);
  });
});

describe("presetRange", () => {
  // Sunday 29 Nov 2026
  const today = new Date(2026, 10, 29, 15, 30);

  test("day = last 30 days including today", () => {
    expect(presetRange("day", today)).toEqual({ start_date: "2026-10-31", end_date: "2026-11-29" });
  });

  test("week = 12 Monday weeks including the current one", () => {
    expect(presetRange("week", today)).toEqual({
      start_date: "2026-09-07",
      end_date: "2026-11-29",
    });
  });

  test("week on a Monday starts that Monday 11 weeks back", () => {
    expect(presetRange("week", new Date(2026, 10, 23))).toEqual({
      start_date: "2026-09-07",
      end_date: "2026-11-23",
    });
  });

  test("month = 12 months from the first of the month, across a year boundary", () => {
    expect(presetRange("month", today)).toEqual({
      start_date: "2025-12-01",
      end_date: "2026-11-29",
    });
  });

  test("toLocalIsoDate pads month and day", () => {
    expect(toLocalIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("bucket labels", () => {
  test("axis labels", () => {
    expect(formatBucketLabel("2026-11-29", "day")).toBe("29 Nov");
    expect(formatBucketLabel("2026-11-23", "week")).toBe("23 Nov");
    expect(formatBucketLabel("2026-11-01", "month")).toBe("Nov 2026");
  });

  test("full period labels", () => {
    expect(formatBucketPeriod("2026-11-29", "day")).toBe("29 Nov 2026");
    expect(formatBucketPeriod("2026-11-23", "week")).toBe("Week of 23 Nov 2026");
    expect(formatBucketPeriod("2026-11-01", "month")).toBe("November 2026");
  });
});

test("percentOf rounds and guards a zero total", () => {
  expect(percentOf(1, 3)).toBe(33);
  expect(percentOf(2, 3)).toBe(67);
  expect(percentOf(0, 0)).toBe(0);
});
