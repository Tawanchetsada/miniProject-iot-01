"use client";

import React, { useMemo, useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import type { ChartData, ChartDataset, ChartOptions } from "chart.js";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Tooltip,
  Legend,
} from "chart.js";
import "chartjs-adapter-date-fns";
import type { HistRow } from "@/lib/types";

ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Tooltip, Legend);

export type MetricKey = "pm25_ugm3" | "gas_total" | "temp_c" | "humidity" | "light_lux";

const META: Record<MetricKey, { label: string; unit: string }> = {
  pm25_ugm3: { label: "PM2.5", unit: "µg/m³" },
  gas_total: { label: "Gas (MQ-135)", unit: "" },
  temp_c: { label: "Temp", unit: "°C" },
  humidity: { label: "Humidity", unit: "%" },
  light_lux: { label: "Light", unit: "lux" },
};

const COLORS: Record<MetricKey, string> = {
  pm25_ugm3: "#2563eb",
  gas_total: "#16a34a",
  temp_c: "#ef4444",
  humidity: "#0ea5e9",
  light_lux: "#f59e0b",
};

type Props = { data: HistRow[]; metric?: MetricKey };

export default function HistoryChart({ data, metric: metricProp }: Props) {
  const [metricState, setMetricState] = useState<MetricKey>("pm25_ugm3");
  useEffect(() => { if (metricProp) setMetricState(metricProp); }, [metricProp]);
  const metric = metricProp ?? metricState;
  const showSelector = metricProp === undefined;

  // --- เตรียมจุด (x เป็น epoch เพื่อความชัวร์), sort ตามเวลา ---
  const points = useMemo(() => {
    return [...(data ?? [])]
      .filter((r) => r && r.timestamp)
      .sort((a, b) => +new Date(a.timestamp) - +new Date(b.timestamp))
      .map((r) => ({
        x: new Date(r.timestamp).getTime(),                 // epoch(ms)
        y: (r as unknown as Record<string, number | null | undefined>)[metric] ?? null,
      }));
  }, [data, metric]);

  if (!points.length) {
    return (
      <div className="mt-4 flex h-[300px] items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-400">
        ไม่มีข้อมูลในวันนี้
      </div>
    );
  }

  const dataset: ChartDataset<"line", { x: number; y: number | null }[]> = {
    label: `${META[metric].label} (${META[metric].unit})`.trim(),
    data: points,
    borderColor: COLORS[metric],
    backgroundColor: COLORS[metric],
    parsing: false,           // ใช้ {x,y} ดิบ
    spanGaps: true,           // ต่อเส้นข้ามค่าว่าง
    tension: 0.25,
    pointRadius: 2,
    pointHoverRadius: 3,
    pointStyle: "circle",
  };

  const chartData: ChartData<"line", { x: number; y: number | null }[]> = { datasets: [dataset] };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    elements: { point: { radius: 2, hoverRadius: 3 } },
    scales: {
      x: {
        type: "time",
        time: {
          unit: "minute",
          displayFormats: { minute: "HH:mm" },
          tooltipFormat: "HH:mm",
        },
        ticks: { source: "data", maxRotation: 0, autoSkip: true },
        title: { display: true, text: "เวลา" },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: META[metric].unit },
      },
    },
    plugins: {
      legend: { position: "top", labels: { boxWidth: 16, boxHeight: 2 } },
      tooltip: {
        intersect: false,
        mode: "index",
        callbacks: {
          label: (ctx) => {
            const v = ctx.parsed.y;
            return `${META[metric].label}: ${v == null ? "–" : v} ${META[metric].unit}`.trim();
          },
        },
      },
    },
  };

  return (
    <div className="space-y-3">
      {showSelector && (
        <div className="flex items-center gap-2">
          <label className="text-sm text-neutral-600">แสดงกราฟ:</label>
          <select
            value={metricState}
            onChange={(e) => setMetricState(e.target.value as MetricKey)}
            className="h-9 rounded-xl border border-neutral-200 bg-white px-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-200"
          >
            <option value="pm25_ugm3">PM2.5</option>
            <option value="gas_total">Gas (MQ-135)</option>
            <option value="temp_c">อุณหภูมิ</option>
            <option value="humidity">ความชื้น</option>
            <option value="light_lux">แสง</option>
          </select>
        </div>
      )}

      <div style={{ height: 300 }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
