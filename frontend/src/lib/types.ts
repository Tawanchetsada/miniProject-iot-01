export type Quality = "good" | "moderate" | "bad" | "unknown";
export type LedColor = "green" | "yellow" | "red";

export interface LiveOut {
  timestamp: string;
  temp_c?: number | null;
  humidity?: number | null;
  gas_total?: number | null;
  pm25_ugm3?: number | null;
  light_lux?: number | null;
  motion?: boolean | null;
  quality: Quality;
  led_color: LedColor;
}

export interface HistRow {
  timestamp: string;
  temp_c?: number | null;
  humidity?: number | null;
  gas_total?: number | null;
  pm25_ugm3?: number | null;
  light_lux?: number | null;
  room?: string;
}
