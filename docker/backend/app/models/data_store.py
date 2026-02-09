from typing import Dict, List, Optional
from datetime import datetime, timedelta
from collections import deque
import json

class DataStore:
    """In-memory data store for parameters and trends."""
    
    def __init__(self):
        self.parameters: Dict = {}
        self.trends: deque = deque(maxlen=1000)  # Store last 1000 data points
        self.historical: List[Dict] = []
        self.telegraf_config: Dict = {
            "enabled": False,
            "host": "localhost",
            "port": 8086,
            "interval": 10
        }
        self.plc_config: Dict = {
            "ip": "192.168.1.100",
            "port": 502,
            "slave_id": 1
        }
        self._initialize_default_parameters()

    def _initialize_default_parameters(self):
        """Initialize default parameters for Waukesha Engine and Ajax Compressor."""
        default_params = [
            {
                "id": "engine_rpm",
                "name": "Engine RPM",
                "unit": "RPM",
                "value": 1500.0,
                "min_value": 0,
                "max_value": 2000,
                "alarm_threshold": 1900,
                "status": "normal",
                "alarm": False,
                "modbus_register": 100
            },
            {
                "id": "engine_power",
                "name": "Engine Power Output",
                "unit": "kW",
                "value": 450.0,
                "min_value": 0,
                "max_value": 600,
                "alarm_threshold": 550,
                "status": "normal",
                "alarm": False,
                "modbus_register": 101
            },
            {
                "id": "compressor_discharge_pressure",
                "name": "Compressor Discharge Pressure",
                "unit": "Bar",
                "value": 8.5,
                "min_value": 0,
                "max_value": 10,
                "alarm_threshold": 9.5,
                "status": "normal",
                "alarm": False,
                "modbus_register": 102
            },
            {
                "id": "compressor_inlet_pressure",
                "name": "Compressor Inlet Pressure",
                "unit": "Bar",
                "value": 1.0,
                "min_value": 0.5,
                "max_value": 2,
                "alarm_threshold": 1.8,
                "status": "normal",
                "alarm": False,
                "modbus_register": 103
            },
            {
                "id": "engine_temperature",
                "name": "Engine Temperature",
                "unit": "°C",
                "value": 75.0,
                "min_value": 20,
                "max_value": 95,
                "alarm_threshold": 90,
                "status": "normal",
                "alarm": False,
                "modbus_register": 104
            },
            {
                "id": "ambient_temperature",
                "name": "Ambient Temperature",
                "unit": "°C",
                "value": 25.0,
                "min_value": -10,
                "max_value": 50,
                "alarm_threshold": 45,
                "status": "normal",
                "alarm": False,
                "modbus_register": 105
            },
        ]
        
        for param in default_params:
            self.parameters[param["id"]] = param

    def get_parameter(self, param_id: str) -> Optional[Dict]:
        """Get parameter by ID."""
        return self.parameters.get(param_id)

    def get_all_parameters(self) -> List[Dict]:
        """Get all parameters."""
        return list(self.parameters.values())

    def update_parameter(self, param_id: str, value: float, status: str = "normal"):
        """Update parameter value and status."""
        if param_id in self.parameters:
            param = self.parameters[param_id]
            param["value"] = value
            param["status"] = status
            param["alarm"] = status == "critical"
            param["timestamp"] = datetime.utcnow().isoformat()
            
            # Add to trends
            self.trends.append({
                "timestamp": param["timestamp"],
                "parameter_id": param_id,
                "value": value
            })

    def add_parameter(self, param: Dict) -> bool:
        """Add new parameter."""
        if param.get("id") not in self.parameters:
            self.parameters[param["id"]] = param
            return True
        return False

    def delete_parameter(self, param_id: str) -> bool:
        """Delete parameter."""
        if param_id in self.parameters:
            del self.parameters[param_id]
            return True
        return False

    def get_trends(self, limit: int = 100) -> List[Dict]:
        """Get recent trends."""
        return list(self.trends)[-limit:]

    def get_historical(self, start_date: datetime, end_date: datetime) -> List[Dict]:
        """Get historical data for date range."""
        return [
            h for h in self.historical
            if start_date <= datetime.fromisoformat(h.get("timestamp", "")) <= end_date
        ]

    def save_telegraf_config(self, config: Dict):
        """Save Telegraf configuration."""
        self.telegraf_config = config

    def save_plc_config(self, config: Dict):
        """Save PLC configuration."""
        self.plc_config = config

    def export_config(self) -> Dict:
        """Export complete configuration."""
        return {
            "parameters": self.parameters,
            "telegraf": self.telegraf_config,
            "plc": self.plc_config,
            "exported_at": datetime.utcnow().isoformat()
        }

# Global data store instance
data_store = DataStore()
