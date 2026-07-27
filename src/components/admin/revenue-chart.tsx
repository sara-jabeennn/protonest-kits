"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatPKR } from "@/lib/utils";

type Point = { date: string; revenue: number };

function formatShortDate(value: string) {
  const d = new Date(value);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border-strong bg-background-elevated px-3 py-2 text-sm shadow-[var(--shadow-card)]">
      <p className="text-muted">{label ? formatShortDate(label) : ""}</p>
      <p className="font-semibold text-foreground">{formatPKR(payload[0].value)}</p>
    </div>
  );
}

const AXIS_COLOR = "#6b7385";
const GRID_COLOR = "#232a38";
const ACCENT_COLOR = "#2f7de8";

export function RevenueChart({ data }: { data: Point[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT_COLOR} stopOpacity={0.45} />
            <stop offset="100%" stopColor={ACCENT_COLOR} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID_COLOR} />
        <XAxis
          dataKey="date"
          tickFormatter={formatShortDate}
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          axisLine={{ stroke: GRID_COLOR }}
          tickLine={false}
          interval={4}
        />
        <YAxis
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
          width={40}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: GRID_COLOR }} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke={ACCENT_COLOR}
          strokeWidth={2}
          fill="url(#revenueFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
