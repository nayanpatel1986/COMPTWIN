# Architecture & Features Overview

## System Architecture

```
┌─────────────────────┐
│  React Frontend     │
│  (Vite/Tailwind)    │
└──────────┬──────────┘
           │ HTTP/WebSocket
           ▼
┌──────────────────────────┐     ┌──────────────┐
│  FastAPI Backend         │────▶│  InfluxDB    │
│  - REST API              │     │  (Time Series)
│  - WebSocket Streaming   │     └──────────────┘
│  - Digital Twin Calc.    │
│  - Data Management       │
└──────────────────────────┘
           ▲
           │ HTTP
┌──────────┴──────────┐
│  Telegraf Agent     │
│  (Data Collector)   │
└─────────────────────┘
```

## Key Components

### Frontend (`frontend/`)
- **Dashboard**: Real-time parameter monitoring with status indicators and gauges
- **Live Trends**: Multi-parameter trending with time-range filtering
- **Historical Data**: Query and export historical records
- **Configuration**: Parameter management, Telegraf/PLC setup, and system settings
- **Unit Conversion**: Temperature (°C/°F), Pressure (Bar/PSI), Speed (RPM/rad·s)

### Backend (`backend/`)
- **Main App** (`app/main.py`): FastAPI application with REST API and WebSocket streaming
- **Digital Twin Calculator** (`app/digital_twin/calculator.py`): Performance calculations for engine and compressor
- **Data Store** (`app/models/data_store.py`): In-memory parameter and trend storage
- **Export Services** (`app/services/exporter.py`): Excel export for historical data and Modbus registers
- **Configuration** (`app/config.py`): Settings management via environment variables

### Docker (`docker/`)
- **docker-compose.yml**: Orchestrates backend, InfluxDB, and Telegraf services
- **telegraf/telegraf.conf**: Configuration for Telegraf data collection

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/parameters/current` | GET | Current parameter values and trends |
| `/api/trends` | GET | Trend data with time range filtering |
| `/api/trends/export` | GET | Export trends to Excel |
| `/api/historical` | GET | Query historical records by date range |
| `/api/historical/export` | GET | Export historical data to Excel |
| `/api/configuration` | GET | Get system configuration |
| `/api/configuration/parameters` | POST | Add/update parameters |
| `/api/configuration/telegraf` | POST | Configure Telegraf integration |
| `/api/configuration/plc` | POST | Configure PLC connection |
| `/api/modbus/registers/export` | GET | Export Modbus register mapping |
| `/ws` | WebSocket | Live parameter streaming |

## Digital Twin Parameters

### Waukesha Engine VHP5904 LTD
- **Engine RPM** (0–2000 RPM)
- **Power Output** (0–600 kW)
- **Engine Temperature** (20–95°C)

### Ajax Compressor DPC-2802
- **Discharge Pressure** (0–10 Bar)
- **Inlet Pressure** (0.5–2 Bar)
- **Flow Rate** (m³/min)

### Environmental
- **Ambient Temperature** (-10–50°C)
- **Humidity** (%)

## Data Export Formats
- **Excel (XLSX)**: Historical data, trends, Modbus registers
- **JSON**: Configuration backup
- **Screenshots**: Dashboard snapshots (UI feature)

## Default Operation Modes
- **Sample Interval**: 10 seconds (configurable)
- **Data Retention**: 30 days
- **Telegraf Poll Interval**: 10 seconds

## Configuration Files
- `.env.example` (Backend): environment variables template
- `.env.example` (Frontend): API endpoint configuration
- `docker-compose.yml`: Container orchestration
- `telegraf.conf`: Data collection configuration
