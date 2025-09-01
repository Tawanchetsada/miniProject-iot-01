# main.py
import os, datetime as dt
from typing import List, Optional
from fastapi import FastAPI, Depends, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from firebase_config import firestore_db
from models import LiveIn, LiveOut, HistBulkIn
import datetime as dt


load_dotenv()

API_KEY = os.getenv("API_KEY", "devkey")
ROOM_ID = os.getenv("ROOM_ID", "room-1")
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
BANGKOK = dt.timezone(dt.timedelta(hours=7))  # UTC+7
DISABLE_AUTH = os.getenv("DISABLE_AUTH", "false").lower() == "true" 

app = FastAPI(title="Air Quality Backend (Firestore)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def require_api_key(x_api_key: str = Header(None)):
    if DISABLE_AUTH:
        return True
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return True

def judge_quality(pm25: float | None, gas: float | None):
    if pm25 is None and gas is None:
        return ("unknown", "yellow")
    if (pm25 is not None and pm25 > 50) or (gas is not None and gas > 600):
        return ("bad", "red")
    if (pm25 is not None and pm25 > 25):
        return ("moderate", "yellow")
    return ("good", "green")

@app.get("/ping")
def ping():
    return {"ok": True}

@app.post("/api/v2/ingest-live")
def ingest_live(payload: LiveIn, _=Depends(require_api_key)):
    db = firestore_db
    now_utc = dt.datetime.now(dt.timezone.utc)
    quality, led = judge_quality(payload.pm25_ugm3, payload.gas_total)
    data = {
        "timestamp": now_utc,
        "room": ROOM_ID,
        "temp_c": payload.temp_c,
        "humidity": payload.humidity,
        "gas_total": payload.gas_total,
        "pm25_ugm3": payload.pm25_ugm3,
        "light_lux": payload.light_lux,
        "motion": payload.motion,
        "quality": quality,
        "led_color": led,
    }
    db.collection("live").document(ROOM_ID).set(data)
    return {"ok": True, "quality": quality, "led_color": led, "ts": now_utc.isoformat()}

@app.get("/api/v2/live", response_model=LiveOut)
def get_live():
    db = firestore_db
    snap = db.collection("live").document(ROOM_ID).get()
    if not snap.exists:
        now_utc = dt.datetime.now(dt.timezone.utc).isoformat()
        return {"timestamp": now_utc, "quality": "unknown", "led_color": "yellow"}
    doc = snap.to_dict()
    ts = doc.get("timestamp")
    if isinstance(ts, dt.datetime):
        doc["timestamp"] = ts.isoformat()
    return doc

@app.post("/api/v2/readings/bulk")
def save_hist_bulk(payload: HistBulkIn, _=Depends(require_api_key)):
    db = firestore_db
    batch = db.batch()
    count = 0
    for r in payload.records:
        ts = r.timestamp
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=BANGKOK)
        ts_utc = ts.astimezone(dt.timezone.utc)

        ref = db.collection("readings").document()
        batch.set(ref, {
            "room": ROOM_ID,
            "timestamp": ts_utc,
            "temp_c": r.temp_c,
            "humidity": r.humidity,
            "gas_total": r.gas_total,
            "pm25_ugm3": r.pm25_ugm3,
            "light_lux": r.light_lux
        })
        count += 1
    batch.commit()
    return {"ok": True, "inserted": count}

@app.get("/api/v2/readings")
def get_readings(date: str = Query(..., description="YYYY-MM-DD (เวลาไทย)"),
                 limit: int = Query(2000, ge=1, le=5000)):
    db = firestore_db
    day = dt.datetime.strptime(date, "%Y-%m-%d").date()
    start_local = dt.datetime.combine(day, dt.time.min, tzinfo=BANGKOK)
    end_local   = dt.datetime.combine(day, dt.time.max, tzinfo=BANGKOK)
    start_utc, end_utc = start_local.astimezone(dt.timezone.utc), end_local.astimezone(dt.timezone.utc)

    q = (db.collection("readings")
           .where("timestamp", ">=", start_utc)
           .where("timestamp", "<=", end_utc)
           .order_by("timestamp"))
    docs = list(q.stream())
    data: List[dict] = []
    for d in docs[:limit]:
        item = d.to_dict()
        ts = item.get("timestamp")
        if isinstance(ts, dt.datetime):
            item["timestamp"] = ts.isoformat()
        data.append(item)
    return {"date": date, "timezone": "UTC+7", "count": len(data), "data": data}

@app.post("/api/v2/button-event")
async def log_button_event(request: Request):
    data = await request.json()
    ts = data.get("timestamp") or dt.datetime.utcnow().isoformat()
    event = data.get("event", "pressed")

    doc = {
        "timestamp": dt.datetime.fromisoformat(ts.replace("Z", "")),
        "event": event
    }
    firestore_db.collection("button_events").add(doc)

    return {"ok": True, "saved": doc}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
