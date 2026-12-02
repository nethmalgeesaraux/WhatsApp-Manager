"use client";

import React, { useState } from "react";
import type { DailyActivityPoint } from "@/types/saas";

interface MessageActivityChartProps {
  data: DailyActivityPoint[];
}

export function MessageActivityChart({ data }: MessageActivityChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#dce6e0] bg-[#fafdfb] p-8 text-center text-xs text-slate-500">
        No message activity recorded yet. Launch a campaign to populate daily
        charts.
      </div>
    );
  }

  const width = 760;
  const height = 250;
  const padLeft = 44;
  const padRight = 22;
  const padTop = 26;
  const padBottom = 38;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(
    10,
    ...data.map((d) => Math.ceil(d.sent * 1.15)),
  );

  const getX = (index: number) =>
    data.length <= 1
      ? padLeft + plotW / 2
      : padLeft + (index / (data.length - 1)) * plotW;

  const getY = (val: number) => padTop + plotH - (val / maxVal) * plotH;

  const linePoints = data
    .map((d, i) => `${getX(i).toFixed(1)},${getY(d.sent).toFixed(1)}`)
    .join(" ");

  const areaPoints = [
    `${getX(0).toFixed(1)},${(padTop + plotH).toFixed(1)}`,
    linePoints,
    `${getX(data.length - 1).toFixed(1)},${(padTop + plotH).toFixed(1)}`,
  ].join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(maxVal * r));

  const activePoint =
    hoverIdx !== null && data[hoverIdx]
      ? data[hoverIdx]
      : data[data.length - 1];

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-[15px] font-bold text-slate-900">
            Message Activity
          </h3>
          <p className="text-xs text-slate-500">
            Daily bulk WhatsApp volume from PostgreSQL
          </p>
        </div>

        {activePoint && (
          <div className="flex flex-wrap items-center gap-3 text-xs bg-[#f6faf7] border border-[#e3ece6] px-3 py-1.5 rounded-xl">
            <span className="font-semibold text-slate-800">
              {activePoint.dateLabel}
            </span>
            <span className="text-emerald-700 font-semibold">
              Sent: {activePoint.sent.toLocaleString()}
            </span>
            <span className="text-sky-700 font-semibold">
              Read: {activePoint.read.toLocaleString()}
            </span>
            <span className="text-rose-600 font-semibold">
              Failed: {activePoint.failed.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[540px] h-[240px]"
          role="img"
          aria-label="Daily WhatsApp message activity chart"
        >
          <defs>
            <linearGradient id="waAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, idx) => {
            const y = getY(tick);
            return (
              <g key={`${tick}-${idx}`}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e8efea"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-medium"
                >
                  {tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick}
                </text>
              </g>
            );
          })}

          <polygon points={areaPoints} fill="url(#waAreaGrad)" />

          <polyline
            fill="none"
            stroke="#16a34a"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={linePoints}
          />

          {data.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d.sent);
            const isActive = hoverIdx === i;
            return (
              <g
                key={`${d.dateLabel}-${i}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(i)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 5.5 : 4}
                  fill="#ffffff"
                  stroke="#16a34a"
                  strokeWidth={isActive ? 3 : 2.2}
                />
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  className={`text-[10px] font-semibold ${
                    isActive ? "fill-emerald-700" : "fill-slate-600"
                  }`}
                >
                  {d.sent >= 1000
                    ? `${(d.sent / 1000).toFixed(1)}k`
                    : d.sent}
                </text>
                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  className={`text-[10.5px] font-medium ${
                    isActive ? "fill-emerald-700 font-bold" : "fill-slate-500"
                  }`}
                >
                  {d.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
