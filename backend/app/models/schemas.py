from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class ParameterStatus(str, Enum):
    NORMAL = "normal"
    WARNING = "warning"
    CRITICAL = "critical"

class Parameter(BaseModel):
    """Digital Twin Parameter model."""
    id: str
    name: str
    unit: str
    value: float
    min_value: float
    max_value: float
    alarm_threshold: float
    status: ParameterStatus = ParameterStatus.NORMAL
    alarm: bool = False
    modbus_register: int
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        from_attributes = True

class ParameterUpdate(BaseModel):
    """Update existing parameter."""
    name: Optional[str] = None
    unit: Optional[str] = None
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    alarm_threshold: Optional[float] = None
    modbus_register: Optional[int] = None

class DashboardResponse(BaseModel):
    """Dashboard response with current parameters and trends."""
    parameters: List[Parameter]
    trend: List[dict]
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class TrendData(BaseModel):
    """Trend data point."""
    timestamp: str
    parameter_id: str
    value: float

class HistoricalRecord(BaseModel):
    """Historical data record."""
    timestamp: datetime
    parameters: dict

class TelegrafConfig(BaseModel):
    """Telegraf integration configuration."""
    enabled: bool = False
    host: str = "localhost"
    port: int = 8086
    interval: int = 10

class PLCConfig(BaseModel):
    """PLC connection configuration."""
    ip: str
    port: int = 502
    slave_id: int = 1

class SystemConfig(BaseModel):
    """Complete system configuration."""
    telegraf: TelegrafConfig
    plc: PLCConfig
    parameters: List[Parameter]
