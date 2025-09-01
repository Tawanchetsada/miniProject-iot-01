import * as React from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { Activity, Gauge, Sun, Wind, Waves } from "lucide-react";
import type { MetricKey } from "./HistoryChart";

const OPTIONS: Record<MetricKey, { label: string; icon: React.ReactNode }> = {
  pm25_ugm3: { label: "PM2.5 (µg/m³)", icon: <Wind size={16} /> },
  gas_total: { label: "Gas (MQ-135)", icon: <Activity size={16} /> },
  temp_c: { label: "Temp (°C)", icon: <Gauge size={16} /> },
  humidity: { label: "Humidity (%)", icon: <Waves size={16} /> },
  light_lux: { label: "Light (lux)", icon: <Sun size={16} /> },
};

export default function MetricSelect({
  value,
  onChange,
}: {
  value: MetricKey;
  onChange: (m: MetricKey) => void;
}) {
  return (
    <FormControl
      size="small"
      fullWidth
      sx={{
        maxWidth: 280,
        mt: 1.5,
        "& .MuiOutlinedInput-root": {
          borderRadius: 2,
          backgroundColor: "white",
          boxShadow: "0 1px 0 rgba(0,0,0,0.03)",
          "& fieldset": { borderColor: "#e5e7eb" },           // neutral-200
          "&:hover fieldset": { borderColor: "#cbd5e1" },     // neutral-300
          "&.Mui-focused fieldset": { borderColor: "#22c55e", borderWidth: 2 }, // emerald-500
        },
        "& .MuiInputLabel-root": { color: "#6b7280" },        // neutral-500
        "& .Mui-focused .MuiInputLabel-root": { color: "#22c55e" },
      }}
    >
      <InputLabel id="metric-label">ตัวแปรที่จะแสดง</InputLabel>
      <Select
        labelId="metric-label"
        label="ตัวแปรที่จะแสดง"
        value={value}
        onChange={(e) => onChange(e.target.value as MetricKey)}
        renderValue={(m) => OPTIONS[m as MetricKey]?.label}
      >
        {(Object.keys(OPTIONS) as MetricKey[]).map((k) => (
          <MenuItem key={k} value={k}>
            <ListItemIcon sx={{ minWidth: 28 }}>{OPTIONS[k].icon}</ListItemIcon>
            <ListItemText primary={OPTIONS[k].label} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
