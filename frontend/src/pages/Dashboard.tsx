import React, { useEffect, useState } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import GaugeChart from './GaugeChart';
import { api } from '../../services/api';

interface Parameter {
  name: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  alarm: boolean;
  status: 'normal' | 'warning' | 'critical';
}

export default function Dashboard() {
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUnit, setSelectedUnit] = useState('metric');

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/api/parameters/current');
      setParameters(response.data.parameters);
      setTrendData(response.data.trend);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  // Group parameters by category
  const groupedParameters = {
    engine: parameters.filter(p => p.name.includes('engine') || p.name.includes('rpm') || p.name.includes('power')),
    compressor: parameters.filter(p => p.name.includes('compressor') || p.name.includes('discharge') || p.name.includes('inlet')),
    environmental: parameters.filter(p => p.name.includes('temp') || p.name.includes('pressure') || p.name.includes('humidity'))
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-2">Real-time monitoring and parameter display</p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 hover:border-cyan-500 transition-colors"
          >
            <option value="metric">Metric (°C, Bar)</option>
            <option value="imperial">Imperial (°F, PSI)</option>
          </select>
          <button className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors">
            Refresh
          </button>
        </div>
      </div>

      {/* Engine Parameters */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Waukesha Engine VHP5904 LTD</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {groupedParameters.engine.map((param) => (
            <ParameterCard key={param.name} parameter={param} />
          ))}
        </div>
      </section>

      {/* Compressor Parameters */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Ajax Compressor DPC-2802</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {groupedParameters.compressor.map((param) => (
            <ParameterCard key={param.name} parameter={param} />
          ))}
        </div>
      </section>

      {/* Environmental Parameters */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Environmental Conditions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {groupedParameters.environmental.map((param) => (
            <ParameterCard key={param.name} parameter={param} />
          ))}
        </div>
      </section>

      {/* Gauges */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Parameter Gauges</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parameters.slice(0, 6).map((param) => (
            <GaugeChart key={param.name} parameter={param} />
          ))}
        </div>
      </section>

      {/* Trend Chart */}
      {trendData.length > 0 && (
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Parameter Trends</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="timestamp" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="rpm" stroke="#0ea5e9" />
              <Line type="monotone" dataKey="power" stroke="#f59e0b" />
              <Line type="monotone" dataKey="discharge_pressure" stroke="#10b981" />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}
    </div>
  );
}

function ParameterCard({ parameter }: { parameter: Parameter }) {
  const statusColors = {
    normal: 'border-green-500 bg-green-50',
    warning: 'border-yellow-500 bg-yellow-50',
    critical: 'border-red-500 bg-red-50'
  };

  const statusTextColors = {
    normal: 'text-green-700',
    warning: 'text-yellow-700',
    critical: 'text-red-700'
  };

  return (
    <div className={`border-2 ${statusColors[parameter.status]} rounded-lg p-4`}>
      <p className="text-sm font-semibold text-slate-600">{parameter.name}</p>
      <p className="text-3xl font-bold text-slate-900 mt-2">
        {parameter.value.toFixed(2)}
      </p>
      <p className="text-sm text-slate-600 mt-1">{parameter.unit}</p>
      <p className={`text-xs font-semibold mt-2 ${statusTextColors[parameter.status]}`}>
        {parameter.status.toUpperCase()}
      </p>
      {parameter.alarm && (
        <p className="text-xs text-red-600 font-bold mt-2">⚠ ALARM</p>
      )}
    </div>
  );
}
