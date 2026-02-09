from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from app.services.exporter import export_historical_to_excel, export_modbus_registers
import asyncio
import json
from typing import List
from datetime import datetime, timedelta

from app.config import settings
from app.models.data_store import data_store
from app.models.schemas import DashboardResponse, Parameter, TelegrafConfig, PLCConfig
from app.digital_twin.calculator import DigitalTwinCalculator

app = FastAPI(title=settings.APP_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_PREFIX = settings.API_PREFIX

# Simple in-memory client manager for WebSocket connections
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                pass

manager = ConnectionManager()


@app.get(API_PREFIX + "/parameters/current")
async def get_current_parameters():
    params = data_store.get_all_parameters()
    # also provide some trend sample
    trend = data_store.get_trends(100)
    return JSONResponse(content={"parameters": params, "trend": trend})


@app.get(API_PREFIX + "/trends")
async def get_trends(time_range: str = "1h", parameters: str = ""):
    # Return fake trend data aggregated from data_store
    trends = data_store.get_trends(200)
    # transform trend deque into time-series per timestamp
    # simple example: return list of dicts grouped by timestamp
    timestamps = sorted({t["timestamp"] for t in trends})
    result = []
    for ts in timestamps:
        point = {"timestamp": ts}
        for t in trends:
            if t["timestamp"] == ts:
                point[t["parameter_id"]] = t["value"]
        result.append(point)
    return JSONResponse(content=result)


@app.get(API_PREFIX + "/historical")
async def get_historical(start_date: str, end_date: str):
    try:
        start = datetime.fromisoformat(start_date)
        end = datetime.fromisoformat(end_date)
    except Exception:
        return JSONResponse(status_code=400, content={"error": "Invalid date format, use ISO format."})
    records = data_store.get_historical(start, end)
    return JSONResponse(content=records)


@app.get(API_PREFIX + "/configuration")
async def get_configuration():
    config = data_store.export_config()
    return JSONResponse(content=config)


@app.post(API_PREFIX + "/configuration/parameters")
async def add_parameter(param: dict):
    success = data_store.add_parameter(param)
    return JSONResponse(content={"success": success})


@app.delete(API_PREFIX + "/configuration/parameters/{param_id}")
async def delete_parameter(param_id: str):
    success = data_store.delete_parameter(param_id)
    return JSONResponse(content={"success": success})


@app.post(API_PREFIX + "/configuration/telegraf")
async def save_telegraf(config: TelegrafConfig):
    data_store.save_telegraf_config(config.dict())
    return JSONResponse(content={"success": True})


@app.post(API_PREFIX + "/configuration/plc")
async def save_plc(config: PLCConfig):
    data_store.save_plc_config(config.dict())
    return JSONResponse(content={"success": True})


@app.get(API_PREFIX + "/configuration/export")
async def export_configuration():
    config = data_store.export_config()
    data = json.dumps(config, default=str).encode("utf-8")
    return StreamingResponse(iter([data]), media_type="application/json", headers={"Content-Disposition": "attachment; filename=configuration_backup.json"})


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # send current parameters every second
            params = data_store.get_all_parameters()
            await manager.broadcast({"type": "update", "parameters": params, "timestamp": datetime.utcnow().isoformat()})
            await asyncio.sleep(1)
    except WebSocketDisconnect:
        manager.disconnect(websocket)


@app.get(API_PREFIX + "/trends/export")
async def export_trends(parameters: str = "", time_range: str = "1h"):
    """Export trend data to Excel. Parameters is comma-separated ids."""
    now = datetime.utcnow()
    # parse simple time_range values like '1h', '24h', '7d'
    try:
        if time_range.endswith('h'):
            hours = int(time_range[:-1])
            start = now - timedelta(hours=hours)
        elif time_range.endswith('d'):
            days = int(time_range[:-1])
            start = now - timedelta(days=days)
        else:
            start = now - timedelta(hours=1)
    except Exception:
        start = now - timedelta(hours=1)

    end = now
    records = data_store.get_historical(start, end)
    # if parameters provided, filter columns
    if parameters:
        cols = [c.strip() for c in parameters.split(',') if c.strip()]
        filtered = []
        for r in records:
            row = {"timestamp": r.get('timestamp')}
            for c in cols:
                if c in r:
                    row[c] = r[c]
            filtered.append(row)
        records = filtered

    output = export_historical_to_excel(records)
    return StreamingResponse(output, media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', headers={"Content-Disposition": f"attachment; filename=trends_{time_range}.xlsx"})


@app.get(API_PREFIX + "/historical/export")
async def export_historical(start_date: str, end_date: str):
    try:
        start = datetime.fromisoformat(start_date)
        end = datetime.fromisoformat(end_date)
    except Exception:
        return JSONResponse(status_code=400, content={"error": "Invalid date format, use ISO format."})
    records = data_store.get_historical(start, end)
    output = export_historical_to_excel(records)
    return StreamingResponse(output, media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', headers={"Content-Disposition": f"attachment; filename=historical_{start_date}_to_{end_date}.xlsx"})


@app.get(API_PREFIX + "/modbus/registers/export")
async def export_modbus_registers_endpoint():
    output = export_modbus_registers(data_store.parameters)
    return StreamingResponse(output, media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', headers={"Content-Disposition": "attachment; filename=modbus_registers.xlsx"})


# Background task: simulate parameter updates
async def simulate_updates():
    while True:
        # simulate some parameter changes
        for param in data_store.get_all_parameters():
            pid = param["id"]
            new_val = DigitalTwinCalculator.simulate_parameter_variation(param["value"], variation_percent=1.0)
            status = DigitalTwinCalculator.determine_status(new_val, param["min_value"], param["max_value"], param["alarm_threshold"])
            data_store.update_parameter(pid, new_val, status)
        # also append to historical occasionally
        now = datetime.utcnow().isoformat()
        snapshot = {"timestamp": now}
        for p in data_store.get_all_parameters():
            snapshot[p["id"]] = p["value"]
        data_store.historical.append(snapshot)
        await asyncio.sleep(settings.SAMPLE_INTERVAL_SECONDS)


@app.on_event("startup")
async def startup_event():
    loop = asyncio.get_event_loop()
    loop.create_task(simulate_updates())
