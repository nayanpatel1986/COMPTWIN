import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Plus, X } from 'lucide-react';
import { api } from '../../services/api';

interface TrendParameter {
  id: string;
  label: string;
  color: string;
}

export default function Trends() {
  const [trendData, setTrendData] = useState([]);
  const [selectedParams, setSelectedParams] = useState<TrendParameter[]>([
    { id: 'rpm', label: 'RPM', color: '#0ea5e9' },
    { id: 'power', label: 'Power Output', color: '#f59e0b' },
    { id: 'discharge_pressure', label: 'Discharge Pressure', color: '#10b981' }
  ]);
  const [availableParams, setAvailableParams] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState('1h');

  useEffect(() => {
    fetchTrendData();
    const interval = setInterval(fetchTrendData, 5000);
    return () => clearInterval(interval);
  }, [timeRange, selectedParams]);

  const fetchTrendData = async () => {
    try {
      const paramIds = selectedParams.map(p => p.id).join(',');
      const response = await api.get(`/api/trends?time_range=${timeRange}&parameters=${paramIds}`);
      setTrendData(response.data);
    } catch (error) {
      console.error('Failed to fetch trend data:', error);
    }
  };

  const handleAddParameter = (paramId: string) => {
    if (!selectedParams.find(p => p.id === paramId)) {
      const colors = ['#8b5cf6', '#ec4899', '#14b8a6'];
      setSelectedParams([...selectedParams, {
        id: paramId,
        label: paramId.replace(/_/g, ' ').toUpperCase(),
        color: colors[selectedParams.length % colors.length]
      }]);
    }
  };

  const handleRemoveParameter = (paramId: string) => {
    setSelectedParams(selectedParams.filter(p => p.id !== paramId));
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/api/trends/export', {
        params: { parameters: selectedParams.map(p => p.id).join(','), time_range: timeRange },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `trends_export_${new Date().toISOString()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
    } catch (error) {
      console.error('Failed to export data:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Live Trends</h1>
          <p className="text-slate-600 mt-2">Real-time parameter trending and multi-parameter comparison</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="w-5 h-5" />
          Export
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Time Range</label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 hover:border-cyan-500 transition-colors"
            >
              <option value="1h">Last 1 Hour</option>
              <option value="4h">Last 4 Hours</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* Selected Parameters */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Selected Parameters</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedParams.map(param => (
              <div
                key={param.id}
                className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg"
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: param.color }}
                />
                <span className="text-sm text-slate-900">{param.label}</span>
                <button
                  onClick={() => handleRemoveParameter(param.id)}
                  className="ml-2 text-slate-600 hover:text-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trend Chart */}
      {trendData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Parameter Trends</h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="timestamp" />
              <YAxis />
              <Tooltip />
              <Legend />
              {selectedParams.map(param => (
                <Line
                  key={param.id}
                  type="monotone"
                  dataKey={param.id}
                  stroke={param.color}
                  dot={false}
                  isAnimationActive={true}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
