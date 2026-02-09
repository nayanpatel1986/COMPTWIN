from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # API Configuration
    APP_NAME: str = "Digital Twin Analytics Platform"
    DEBUG: bool = True
    API_PREFIX: str = "/api"
    
    # CORS Configuration
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:5173"]
    
    # InfluxDB Configuration
    INFLUXDB_URL: str = "http://localhost:8086"
    INFLUXDB_TOKEN: str = "default-token"
    INFLUXDB_ORG: str = "my-org"
    INFLUXDB_BUCKET: str = "digital-twin"
    
    # Modbus Configuration
    MODBUS_HOST: str = "192.168.1.100"
    MODBUS_PORT: int = 502
    MODBUS_SLAVE_ID: int = 1
    
    # Data Configuration
    DATA_RETENTION_DAYS: int = 30
    SAMPLE_INTERVAL_SECONDS: int = 10
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
