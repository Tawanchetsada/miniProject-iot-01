"use client";

import { useEffect, useState } from "react";
import { getLive, getReadings, formatTodayThai } from "@/lib/api";
import type { LiveOut, HistRow } from "@/lib/types";
import HistoryChart, { type MetricKey } from "@/components/HistoryChart";
import { Activity, Gauge, Sun, Wind, Waves, PersonStanding, Circle } from "lucide-react";
import CustomDatePicker from "@/components/CustomDatePicker";
import { TextField, MenuItem } from "@mui/material";
import MetricSelect from "@/components/MetricSelect"; 

const CARD =
  "rounded-2xl border border-neutral-200 bg-gradient-to-br from-white to-neutral-50 p-4 shadow-sm";

export default function Page() {
  const [live, setLive] = useState<LiveOut | null>(null);
  const [date, setDate] = useState<string>(formatTodayThai());
  const [hist, setHist] = useState<HistRow[]>([]);
  const [loadingHist, setLoadingHist] = useState(false);
  const [metric, setMetric] = useState<MetricKey>("pm25_ugm3");

  // live: refresh ทุก 60 วิ
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const d = await getLive();
        if (mounted) setLive(d);
      } catch {}
    };
    load();
    const t = setInterval(load, 10_000);
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, []);

  // history: โหลดเมื่อเปลี่ยนวัน
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingHist(true);
      try {
        const rows = await getReadings(date);
        if (mounted) setHist(rows);
      } finally {
        setLoadingHist(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [date]);

  return (
    <main className="min-h-screen bg-white px-5 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">
              Air Quality Monitor
            </h1>
            <p className="text-sm text-neutral-500">
              อัปเดตทุก 1 นาที • ย้อนหลังแสดงเป็นรายวัน
            </p>
          </div>

          <div className="w-full sm:w-[240px] sm:translate-y-[4px]">
            <span className="mb-1 block text-xs font-medium text-neutral-500">เลือกวันที่</span>
            <CustomDatePicker date={date} setDate={setDate} />
          </div>
        </header>

        {/* metric cards */}
        <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-7">
          <MetricCard icon={<Gauge size={16} />} label="Temp (°C)" value={live?.temp_c} />
          <MetricCard icon={<Waves size={16} />} label="Humidity (%)" value={live?.humidity} />
          <MetricCard icon={<Wind size={16} />} label="PM2.5 (µg/m³)" value={live?.pm25_ugm3} />
          <MetricCard icon={<Activity size={16} />} label="Gas (MQ-135)" value={live?.gas_total} />
          <MetricCard icon={<Sun size={16} />} label="Light (lux)" value={live?.light_lux} />
          <PresenceCard motion={live?.motion} />
          <StatusCard quality={live?.quality ?? "unknown"} led={live?.led_color ?? "yellow"} ts={live?.timestamp} />
        </section>

        {/* history (select metric + chart เดียว) */}
        <section className={CARD}>
          <h2 className="text-lg font-semibold text-neutral-800 mb-1">กราฟย้อนหลัง (ทั้งวัน)</h2>
          <div className="mt-1 w-full sm:w-[280px]">
            <MetricSelect value={metric} onChange={setMetric} />
          </div>

          {loadingHist ? (
            <div className="py-10 text-center text-neutral-500">กำลังดึงข้อมูล…</div>
          ) : (
            <HistoryChart data={hist} metric={metric} />
          )}
        </section>
      </div>
    </main>
  );
}

/* ---------- Cards ---------- */
function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value?: number | null;
  icon?: React.ReactNode;
}) {
  const text = value == null ? "—" : Number(value).toFixed(1);
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
        {icon} <span>{label}</span>
      </div>
      <div className="mt-1 text-[28px] leading-none font-semibold text-neutral-900">{text}</div>
    </div>
  );
}

function PresenceCard({ motion }: { motion?: boolean | null }) {
  const on = !!motion;
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
        <PersonStanding size={16} /> <span>Presence</span>
      </div>
      <div className={`mt-1 flex items-center gap-2 text-lg font-semibold ${on ? "text-emerald-600" : "text-neutral-400"}`}>
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${on ? "bg-emerald-500" : "bg-neutral-300"}`} />
        {on ? "มีคนอยู่" : "ไม่มีคน"}
      </div>
    </div>
  );
}

function StatusCard({ quality, led, ts }: { quality: string; led: string; ts?: string }) {
  const colorMap: Record<string, string> = { green: "bg-green-500", yellow: "bg-yellow-400", red: "bg-red-500" };
  const textMap: Record<string, string> = { good: "good", moderate: "moderate", bad: "bad", unknown: "unknown" };
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
        <Circle size={14} /> <span>สถานะ</span>
      </div>
      <div className="mt-1 flex items-center gap-2 text-lg font-semibold text-neutral-800">
        <span className={`inline-block h-3 w-3 rounded-full ${colorMap[led] ?? "bg-yellow-400"}`} />
        {textMap[quality] ?? "unknown"}
      </div>
      <div className="mt-1 text-xs text-neutral-500">
        อัปเดตล่าสุด:{" "}
        {ts
          ? new Date(ts).toLocaleString("th-TH", { timeZone: "Asia/Bangkok", hour12: false })
          : "—"}
      </div>
    </div>
  );
}
