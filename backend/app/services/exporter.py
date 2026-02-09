import io
from datetime import datetime
import pandas as pd


def export_historical_to_excel(records):
    # records: list of dicts
    if not records:
        df = pd.DataFrame()
    else:
        df = pd.DataFrame(records)
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name='Historical')
    output.seek(0)
    return output


def export_modbus_registers(parameters):
    # parameters: dict of parameter definitions
    rows = []
    for pid, p in parameters.items():
        rows.append({
            'id': pid,
            'name': p.get('name'),
            'modbus_register': p.get('modbus_register'),
            'unit': p.get('unit')
        })
    df = pd.DataFrame(rows)
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name='ModbusRegisters')
    output.seek(0)
    return output
