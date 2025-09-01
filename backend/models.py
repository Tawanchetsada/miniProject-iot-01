from typing import Optional, List
import datetime as dt
from pydantic import BaseModel, Field

class LiveIn(BaseModel):
    temp_c: Optional[float] = None
    humidity: Optional[float] = None
    gas_total: Optional[float] = None
    pm25_ugm3: Optional[float] = None
    light_lux: Optional[float] = None
    motion: Optional[bool] = None

class LiveOut(LiveIn):
    timestamp: str
    quality: str
    led_color: str

class HistRecord(BaseModel):
    timestamp: dt.datetime = Field(..., description="ISO datetime (มี timezone)")
    temp_c: Optional[float] = None
    humidity: Optional[float] = None
    gas_total: Optional[float] = None
    pm25_ugm3: Optional[float] = None
    light_lux: Optional[float] = None

class HistBulkIn(BaseModel):
    records: List[HistRecord]
