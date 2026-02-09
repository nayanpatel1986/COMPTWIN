# Digital Twin Analytics Platform

This workspace contains a Digital Twin Analytics Platform for the Waukesha Engine (VHP5904 LTD) and Ajax Compressor (DPC-2802). The project includes a React frontend, FastAPI backend, and Docker compose configuration with InfluxDB and Telegraf for data collection.

## Quick Start (local development)

- Start services using Docker Compose (backend, InfluxDB, Telegraf):

```powershell
cd docker
docker-compose up --build
```

- Backend will be available at `http://localhost:8000`.
- Frontend: open `frontend` and run `npm install` then `npm start` (or use `yarn`).

## Backend run (without Docker)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

## Notes
- The backend simulates parameter updates and stores historical snapshots in-memory. For production, connect to InfluxDB or a persistent database and configure Telegraf accordingly.
- Use the `docker/telegraf/telegraf.conf` to customize Telegraf polling and output.
