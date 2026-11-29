"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { DashboardTrends } from "@/lib/api/types";
import {
  formatBucketLabel,
  formatBucketPeriod,
  formatCount,
  labelIndexes,
  niceTicks,
} from "./chart-utils";

const HEIGHT = 240;
const MARGIN = { top: 12, right: 16, bottom: 28, left: 40 };
const DEFAULT_WIDTH = 640;
// Widest x label ("Nov 2026") plus breathing room, in px.
const LABEL_SLOT = 64;
const TOOLTIP_HALF = 120;

// The viewBox follows the container's pixel width, so text stays at its real size (12px) at
// every viewport instead of shrinking with a scaled drawing.
function useContainerWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

export const patientsLabel = (n: number) =>
  `${formatCount(n)} new ${n === 1 ? "patient" : "patients"}`;
export const doctorsLabel = (n: number) =>
  `${formatCount(n)} new ${n === 1 ? "doctor" : "doctors"}`;

export function TrendsChart({ trends, label }: { trends: DashboardTrends; label: string }) {
  const { ref, width } = useContainerWidth();
  const tooltipId = useId();
  const buckets = trends.buckets;
  const n = buckets.length;

  const [focusIndex, setFocusIndex] = useState(n - 1);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const groupRefs = useRef<(SVGGElement | null)[]>([]);
  const rovingIndex = Math.min(focusIndex, n - 1);
  const activeIndex = hoverIndex ?? (focused ? rovingIndex : null);

  const plotW = Math.max(1, width - MARGIN.left - MARGIN.right);
  const plotH = HEIGHT - MARGIN.top - MARGIN.bottom;
  const ticks = niceTicks(Math.max(0, ...buckets.map((b) => Math.max(b.patients, b.doctors))));
  const yMax = ticks[ticks.length - 1] ?? 1;
  const band = plotW / Math.max(1, n);
  const barW = Math.max(2, Math.min(32, band * 0.6));
  const xCenter = (i: number) => MARGIN.left + band * (i + 0.5);
  const y = (value: number) => MARGIN.top + plotH - (value / yMax) * plotH;
  const labelled = new Set(labelIndexes(n, Math.floor(plotW / LABEL_SLOT)));
  const doctorPoints = buckets.map((b, i) => `${xCenter(i)},${y(b.doctors)}`).join(" ");

  function moveFocus(event: KeyboardEvent<SVGGElement>, index: number) {
    const keys: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: n - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const clamped = Math.max(0, Math.min(n - 1, next));
    setFocusIndex(clamped);
    groupRefs.current[clamped]?.focus();
  }

  const active = activeIndex === null ? null : buckets[activeIndex];
  const tooltipLeft =
    activeIndex === null
      ? 0
      : width > TOOLTIP_HALF * 2
        ? Math.min(Math.max(xCenter(activeIndex), TOOLTIP_HALF), width - TOOLTIP_HALF)
        : width / 2;

  return (
    <div ref={ref} className="relative">
      <svg
        role="img"
        aria-label={label}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        className="block h-60 w-full overflow-visible"
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              x2={width - MARGIN.right}
              y1={y(tick)}
              y2={y(tick)}
              className={tick === 0 ? "stroke-border-strong" : "stroke-border"}
              strokeWidth={1}
            />
            <text
              x={MARGIN.left - 8}
              y={y(tick)}
              dy="0.32em"
              textAnchor="end"
              className="fill-text-secondary text-xs tabular-nums"
            >
              {formatCount(tick)}
            </text>
          </g>
        ))}

        {buckets.map((b, i) => (
          <g
            key={b.period_start}
            ref={(el) => {
              groupRefs.current[i] = el;
            }}
            tabIndex={i === rovingIndex ? 0 : -1}
            aria-label={`${formatBucketPeriod(b.period_start, trends.interval)}: ${patientsLabel(b.patients)}, ${doctorsLabel(b.doctors)}`}
            aria-describedby={activeIndex === i ? tooltipId : undefined}
            onMouseEnter={() => setHoverIndex(i)}
            onMouseLeave={() => setHoverIndex(null)}
            onFocus={() => {
              setFocusIndex(i);
              setFocused(true);
            }}
            onBlur={() => setFocused(false)}
            onKeyDown={(event) => moveFocus(event, i)}
            className="outline-none"
          >
            <rect
              x={xCenter(i) - band / 2}
              y={MARGIN.top}
              width={band}
              height={plotH}
              fill="transparent"
              className={
                activeIndex === i
                  ? `fill-primary-soft ${focused && rovingIndex === i ? "stroke-primary" : ""}`
                  : ""
              }
              strokeWidth={2}
            />
            {b.patients > 0 && (
              <rect
                x={xCenter(i) - barW / 2}
                y={y(b.patients)}
                width={barW}
                height={y(0) - y(b.patients)}
                rx={2}
                className="fill-primary"
              />
            )}
          </g>
        ))}

        <polyline
          points={doctorPoints}
          fill="none"
          className="pointer-events-none stroke-info"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {buckets.map((b, i) => (
          <circle
            key={b.period_start}
            cx={xCenter(i)}
            cy={y(b.doctors)}
            r={n > 60 ? 0 : 3}
            className="pointer-events-none fill-info stroke-surface"
            strokeWidth={1}
          />
        ))}

        {buckets.map((b, i) =>
          labelled.has(i) ? (
            <text
              key={b.period_start}
              x={i === n - 1 && n > 1 ? xCenter(i) + barW / 2 : xCenter(i)}
              y={HEIGHT - 8}
              textAnchor={i === n - 1 && n > 1 ? "end" : "middle"}
              className="fill-text-secondary text-xs"
            >
              {formatBucketLabel(b.period_start, trends.interval)}
            </text>
          ) : null,
        )}
      </svg>

      {active && (
        <div
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none absolute top-0 max-w-60 -translate-x-1/2 rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-dropdown"
          style={{ left: tooltipLeft }}
        >
          <p className="font-semibold text-text">
            {formatBucketPeriod(active.period_start, trends.interval)}
          </p>
          <p className="text-text-secondary tabular-nums">{patientsLabel(active.patients)}</p>
          <p className="text-text-secondary tabular-nums">{doctorsLabel(active.doctors)}</p>
        </div>
      )}
    </div>
  );
}
