import React, { useEffect, useState } from 'react';
import { Download, Upload, Filter } from 'lucide-react';
import { api } from '../../services/api';
import * as XLSX from 'xlsx';

interface HistoricalRecord {
  timestamp: string;
  [key: string]: any;
}

export default function HistoricalData() {
  const [data, setData] = useState<HistoricalRecord[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>(['timestamp', 'rpm', 'power', 'discharge_pressure']);

  useEffect(() => {
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    setStartDate(yesterday.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
  }, []);

  const fetchHistoricalData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/historical', {
        params: { start_date: startDate, end_date: endDate }
      });
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch historical data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    if (data.length === 0) return;

    const ws = XLSX.utils.json_to_sheet(
      data.map(record => {
        const filtered: any = {};
        selectedColumns.forEach(col => {
          filtered[col] = record[col];
        });
        return filtered;
      })
    );

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Historical Data');
    XLSX.writeFile(wb, `historical_data_${startDate}_to_${endDate}.xlsx`);
  };

  const handleExportModbus = async () => {
    try {
      const response = await api.get('/api/modbus/registers/export', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'modbus_registers.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
    } catch (error) {
      console.error('Failed to export Modbus registers:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Historical Data</h1>
        <p className="text-slate-600 mt-2">Retrieve, filter, and export historical data for analysis</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Data Retrieval Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchHistoricalData}
              disabled={loading}
              className="w-full px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:bg-slate-400 transition-colors"
            >
              {loading ? 'Loading...' : 'Query Data'}
            </button>
          </div>
        </div>
      </div>

      {/* Export Options */}
      {data.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Export Options</h2>
            <span className="text-sm text-slate-600">{data.length} records found</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={handleExportExcel}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-5 h-5" />
              Export to Excel
            </button>
            <button
              onClick={handleExportModbus}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Upload className="w-5 h-5" />
              Export Modbus Registers
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Filter className="w-5 h-5" />
              Print Report
            </button>
          </div>
        </div>
      )}

      {/* Data Table */}
      {data.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 overflow-x-auto">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Historical Records</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-300">
                {selectedColumns.map(col => (
                  <th key={col} className="px-4 py-2 text-left font-semibold text-slate-900">
                    {col.replace(/_/g, ' ').toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 100).map((record, index) => (
                <tr key={index} className="border-b border-slate-200 hover:bg-slate-50">
                  {selectedColumns.map(col => (
                    <td key={col} className="px-4 py-2 text-slate-700">
                      {typeof record[col] === 'number' ? record[col].toFixed(2) : record[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {data.length > 100 && (
            <p className="text-sm text-slate-600 mt-4">Showing first 100 records of {data.length}</p>
          )}
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
        </div>
      )}
    </div>
  );
}
