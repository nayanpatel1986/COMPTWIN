# Digital Twin Analytics Platform - Backend

This is the FastAPI backend for the Digital Twin Analytics Platform for Waukesha Engine VHP5904 LTD and Ajax Compressor DPC-2802.

## Features

- Real-time parameter calculation and monitoring
- Telegraf/InfluxDB integration for data acquisition
- Modbus communication for PLC data
- WebSocket support for live data streaming
- Historical data retrieval and export
- Parameter configuration management
- Unit conversion utilities

## Setup

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

## API Endpoints

- `GET /api/parameters/current` - Get current parameters
- `GET /api/trends` - Get parameter trends
- `GET /api/historical` - Get historical data
- `GET /api/configuration` - Get current configuration
- `POST /api/configuration/parameters` - Add/update parameter
- `POST /api/configuration/telegraf` - Configure Telegraf
- `POST /api/configuration/plc` - Configure PLC connection
- `WS /ws` - WebSocket for live parameter streaming
