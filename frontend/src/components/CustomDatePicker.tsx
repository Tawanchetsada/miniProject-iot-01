"use client";

import * as React from "react";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/th";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

type Props = { date: string; setDate: (v: string) => void };

export default function CustomDatePicker({ date, setDate }: Props) {
  const value: Dayjs | null = date ? dayjs(date) : null;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="th">
      <DatePicker
        // ไม่มี label เพื่อตัดช่องว่างที่ทำให้ดูเหมือนมีข้อความ
        label={undefined as unknown as string}
        value={value}
        format="YYYY-MM-DD"
        onChange={(v) => setDate(v ? v.format("YYYY-MM-DD") : "")}
        slotProps={{
          textField: {
            placeholder: "YYYY-MM-DD",
            fullWidth: true,
            size: "small",
            sx: {
              mt: 0,
              backgroundColor: "white",
              borderRadius: 1.5,
              "& .MuiOutlinedInput-input": { py: 1.25 },
            },
            InputLabelProps: { shrink: false },
          },
        }}
      />
    </LocalizationProvider>
  );
}
