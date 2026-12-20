"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

export type Datum = { label: string; value: number; detail?: string };

const axisTick = { fill: "var(--ink-2)", fontSize: 12 };

function ChartTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as Datum;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-sm">
      <div className="font-medium">{d.label}</div>
      <div className="tnum text-ink-2">{d.detail ?? d.value}</div>
    </div>
  );
}

/** Single-series horizontal bars, for comparing categories. */
export function HBarChart({ data, ariaLabel }: { data: Datum[]; ariaLabel: string }) {
  const height = Math.max(120, data.length * 36 + 24);
  return (
    <div style={{ height }} role="img" aria-label={ariaLabel}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 32, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke="var(--grid)" />
          <XAxis type="number" allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={170}
            tick={axisTick}
            axisLine={{ stroke: "var(--axis)" }}
            tickLine={false}
          />
          <Tooltip content={ChartTooltip} cursor={{ fill: "var(--series-1-wash)" }} />
          <Bar
            dataKey="value"
            fill="var(--series-1)"
            radius={[0, 4, 4, 0]}
            maxBarSize={24}
            label={{ position: "right", fill: "var(--ink-2)", fontSize: 12 }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Single-series columns over time. */
export function ColumnChart({ data, ariaLabel }: { data: Datum[]; ariaLabel: string }) {
  return (
    <div style={{ height: 240 }} role="img" aria-label={ariaLabel}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke="var(--grid)" />
          <XAxis
            dataKey="label"
            tick={axisTick}
            axisLine={{ stroke: "var(--axis)" }}
            tickLine={false}
            interval="preserveStartEnd"
            minTickGap={16}
          />
          <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip content={ChartTooltip} cursor={{ fill: "var(--series-1-wash)" }} />
          <Bar dataKey="value" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
