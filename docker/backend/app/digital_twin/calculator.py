from datetime import datetime, timedelta
from typing import Dict, List, Optional
import random

class DigitalTwinCalculator:
    """
    Digital Twin calculator for Waukesha Engine VHP5904 LTD
    and Ajax Compressor DPC-2802.
    """

    @staticmethod
    def calculate_engine_parameters(rpm: float, load: float) -> Dict:
        """
        Calculate engine parameters based on RPM and load.
        
        Args:
            rpm: Engine RPM
            load: Load percentage (0-100)
        
        Returns:
            Dictionary of calculated parameters
        """
        # Based on Waukesha Engine VHP5904 LTD specifications
        max_power = 600  # kW
        
        # Power calculation
        power = (rpm / 2000) * (load / 100) * max_power
        
        # Temperature estimation (simplified)
        base_temp = 60 + (rpm / 2000) * 20 + (load / 100) * 15
        temp = base_temp + random.uniform(-2, 2)  # Add slight variation
        
        # Efficiency
        efficiency = 85 + (rpm / 2000) * 10
        
        # Fuel consumption (L/h)
        fuel_consumption = (power / 200) * (1 + 0.3 * (1 - efficiency / 100))
        
        return {
            "power": power,
            "temperature": temp,
            "efficiency": min(efficiency, 95),
            "fuel_consumption": fuel_consumption,
            "vibration": 3.5 + (rpm / 2000) * 2  # mm/s
        }

    @staticmethod
    def calculate_compressor_parameters(rpm: float, inlet_pressure: float) -> Dict:
        """
        Calculate compressor parameters based on RPM and inlet pressure.
        
        Args:
            rpm: Compressor RPM
            inlet_pressure: Inlet pressure in Bar
        
        Returns:
            Dictionary of calculated parameters
        """
        # Based on Ajax DPC-2802 specifications
        displacement = 2.8  # m³/min
        compression_ratio = 8.5
        
        # volumetric flow at inlet
        flow_inlet = (rpm / 1000) * displacement * (inlet_pressure / 1.0)
        
        # Discharge pressure estimation
        discharge_pressure = inlet_pressure * compression_ratio
        discharge_pressure = min(discharge_pressure, 10)  # Cap at max
        
        # Temperature rise
        temp_rise = 30 * ((discharge_pressure - inlet_pressure) / inlet_pressure)
        
        # Power requirement
        power = (flow_inlet * (discharge_pressure - inlet_pressure)) / 3600 / 0.75
        
        return {
            "discharge_pressure": discharge_pressure,
            "inlet_pressure": inlet_pressure,
            "flow_rate": flow_inlet,
            "temperature_rise": temp_rise,
            "power_requirement": power,
            "efficiency": 75 + random.uniform(-3, 3)
        }

    @staticmethod
    def determine_status(value: float, min_val: float, max_val: float, alarm_threshold: float) -> str:
        """
        Determine parameter status based on value and thresholds.
        
        Args:
            value: Current value
            min_val: Minimum operating value
            max_val: Maximum operating value
            alarm_threshold: Alarm threshold
        
        Returns:
            Status string: 'normal', 'warning', or 'critical'
        """
        if value > alarm_threshold or value < min_val:
            return "critical"
        
        warning_threshold = min_val + (max_val - min_val) * 0.7
        if value > warning_threshold:
            return "warning"
        
        return "normal"

    @staticmethod
    def simulate_parameter_variation(current_value: float, variation_percent: float = 2.0) -> float:
        """
        Simulate natural parameter variation over time.
        
        Args:
            current_value: Current parameter value
            variation_percent: Variation as percentage of current value
        
        Returns:
            New parameter value with simulated variation
        """
        variation = current_value * (variation_percent / 100)
        return current_value + random.uniform(-variation, variation)
