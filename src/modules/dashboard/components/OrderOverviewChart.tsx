"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/shared/components/ui";
import type { OrderOverviewPoint } from "./ui-types";

export interface OrderOverviewChartProps {
  data: OrderOverviewPoint[];
  days: number;
  periodLabel: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    dataKey?: string;
    payload?: OrderOverviewPoint;
  }>;
}

function ChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const fullDate = payload[0]?.payload?.fullDate ?? "";

  return (
    <div className="rounded-control border border-border bg-surface px-3 py-2 shadow-card">
      <p className="mb-1.5 text-xs font-medium text-text">{fullDate}</p>
      <div className="space-y-1">
        {payload.map((entry) => {
          const isOrders = entry.dataKey === "orders";
          return (
            <div
              key={entry.dataKey}
              className="flex items-center justify-between gap-4 text-xs"
            >
              <span className="flex items-center gap-1.5 text-text-muted">
                <span
                  className={
                    isOrders
                      ? "h-2 w-2 rounded-full bg-sage"
                      : "h-2 w-2 rounded-full bg-accent"
                  }
                  aria-hidden="true"
                />
                {isOrders ? "Orders" : "Returned"}
              </span>
              <span className="tnum font-medium text-text">{entry.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OrderOverviewChart({
  data,
  days,
  periodLabel,
}: OrderOverviewChartProps) {
  const gradientId = React.useId().replace(/:/g, "");
  const ordersGradId = `orders-fill-${gradientId}`;
  const returnedGradId = `returned-fill-${gradientId}`;

  const totalOrders = data.reduce((sum, p) => sum + p.orders, 0);
  const totalReturned = data.reduce((sum, p) => sum + p.returned, 0);

  // For 90 days show roughly every 14 days so ticks never overlap
  const xAxisInterval = days >= 90 ? 13 : days >= 30 ? 4 : 0;

  return (
    <Card className="flex h-full flex-col">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-text">Order Overview</h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Daily orders and returns
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-3.5" aria-label="Chart legend">
            <span className="inline-flex items-center gap-1.5 text-text-muted">
              <span
                className="h-2 w-2 rounded-full bg-sage"
                aria-hidden="true"
              />
              Orders
            </span>
            <span className="inline-flex items-center gap-1.5 text-text-muted">
              <span
                className="h-2 w-2 rounded-full bg-accent"
                aria-hidden="true"
              />
              Returned
            </span>
          </div>

          <span className="rounded-control border border-border bg-bg/60 px-2.5 py-1 text-xs font-medium text-text-muted">
            {periodLabel}
          </span>
        </div>
      </div>

      <div
        className="h-[220px] w-full md:h-[280px]"
        role="img"
        aria-label={`Order overview for ${periodLabel.toLowerCase()}: ${totalOrders} total orders and ${totalReturned} returned.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id={ordersGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--sage)" stopOpacity={0.38} />
                <stop offset="100%" stopColor="var(--sage)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id={returnedGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />

            <XAxis
              dataKey="label"
              interval={xAxisInterval}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--text-faint)", fontSize: 11 }}
              dy={8}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--text-faint)", fontSize: 11 }}
              allowDecimals={false}
              domain={[0, "auto"]}
            />

            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            />

            <Area
              type="monotone"
              dataKey="orders"
              name="Orders"
              stroke="var(--sage)"
              strokeWidth={2}
              fill={`url(#${ordersGradId})`}
              activeDot={{
                r: 4,
                fill: "var(--primary)",
                stroke: "var(--surface)",
                strokeWidth: 2,
              }}
            />

            <Area
              type="monotone"
              dataKey="returned"
              name="Returned"
              stroke="var(--accent)"
              strokeWidth={2}
              fill={`url(#${returnedGradId})`}
              activeDot={{
                r: 4,
                fill: "var(--accent)",
                stroke: "var(--surface)",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Screen-reader accessible daily data table */}
      <table className="sr-only">
        <caption>Daily orders and returns for {periodLabel}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Orders</th>
            <th scope="col">Returned</th>
          </tr>
        </thead>
        <tbody>
          {data.map((point) => (
            <tr key={point.day}>
              <td>{point.fullDate}</td>
              <td>{point.orders}</td>
              <td>{point.returned}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
