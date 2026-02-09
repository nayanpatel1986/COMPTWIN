import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Eye } from 'lucide-react';
import { api } from '../../services/api';

interface Parameter {
  id: string;
  name: string;
  unit: string;
  modbusRegister: number;
  minValue: number;
  maxValue: number;
  alarmThreshold: number;
}

interface TelegrafConfig {
  enabled: boolean;
  host: string;
  port: number;
  interval: number;
}

export default function Configuration() {
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [telegrafConfig, setTelegrafConfig] = useState<TelegrafConfig>({
    enabled: false,
    host: 'localhost',
    port: 8086,
    interval: 10
  });
  const [selectedUnit, setSelectedUnit] = useState('metric');
  const [showAddParameter, setShowAddParameter] = useState(false);
  const [newParameter, setNewParameter] = useState<Partial<Parameter>>({});
  const [loading, setLoading] = useState(true);
  const [plcConfig, setPlcConfig] = useState({ ip: '', port: 502 });
  const [showPLCImage, setShowPLCImage] = useState(false);

  useEffect(() => {
    fetchConfiguration();
  }, []);

  const fetchConfiguration = async () => {
    try {
      const response = await api.get('/api/configuration');
      setParameters(response.data.parameters);
      setTelegrafConfig(response.data.telegraf);
      setPlcConfig(response.data.plc);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch configuration:', error);
      setLoading(false);
    }
  };

  const handleSaveParameter = async () => {
    if (!newParameter.name || !newParameter.unit) return;

    try {
      await api.post('/api/configuration/parameters', newParameter);
      fetchConfiguration();
      setNewParameter({});
      setShowAddParameter(false);
    } catch (error) {
      console.error('Failed to save parameter:', error);
    }
  };

  const handleDeleteParameter = async (id: string) => {
    try {
      await api.delete(`/api/configuration/parameters/${id}`);
      fetchConfiguration();
    } catch (error) {
      console.error('Failed to delete parameter:', error);
    }
  };

  const handleSaveTelegrafConfig = async () => {
    try {
      await api.post('/api/configuration/telegraf', telegrafConfig);
      setLoading(false);
    } catch (error) {
      console.error('Failed to save Telegraf configuration:', error);
    }
  };

  const handleSavePLCConfig = async () => {
    try {
      await api.post('/api/configuration/plc', plcConfig);
      setLoading(false);
    } catch (error) {
      console.error('Failed to save PLC configuration:', error);
    }
  };

  const handleExportConfiguration = async () => {
    try {
      const response = await api.get('/api/configuration/export', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'configuration_backup.json');
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
    } catch (error) {
      console.error('Failed to export configuration:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Configuration</h1>
          <p className="text-slate-600 mt-2">Manage parameters, Telegraf integration, and system settings</p>
        </div>
        <button
          onClick={handleExportConfiguration}
          className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
        >
          Backup Config
        </button>
      </div>

      {/* PLC Configuration */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">PLC Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">PLC IP Address</label>
            <input
              type="text"
              value={plcConfig.ip}
              onChange={(e) => setPlcConfig({ ...plcConfig, ip: e.target.value })}
              placeholder="192.168.1.100"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Port</label>
            <input
              type="number"
              value={plcConfig.port}
              onChange={(e) => setPlcConfig({ ...plcConfig, port: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSavePLCConfig}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
          >
            <Save className="w-5 h-5" />
            Save PLC Config
          </button>
          <button
            onClick={() => setShowPLCImage(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Eye className="w-5 h-5" />
            View Setup Guide
          </button>
        </div>
      </section>

      {/* Telegraf Configuration */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Telegraf & InfluxDB Integration</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={telegrafConfig.enabled}
              onChange={(e) => setTelegrafConfig({ ...telegrafConfig, enabled: e.target.checked })}
              className="w-4 h-4"
            />
            <label className="text-sm font-semibold text-slate-900">Enable Telegraf Integration</label>
          </div>

          {telegrafConfig.enabled && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">InfluxDB Host</label>
                <input
                  type="text"
                  value={telegrafConfig.host}
                  onChange={(e) => setTelegrafConfig({ ...telegrafConfig, host: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Port</label>
                <input
                  type="number"
                  value={telegrafConfig.port}
                  onChange={(e) => setTelegrafConfig({ ...telegrafConfig, port: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Collection Interval (s)</label>
                <input
                  type="number"
                  value={telegrafConfig.interval}
                  onChange={(e) => setTelegrafConfig({ ...telegrafConfig, interval: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          )}

          <button
            onClick={handleSaveTelegrafConfig}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
          >
            <Save className="w-5 h-5" />
            Save Telegraf Config
          </button>
        </div>
      </section>

      {/* Parameter Management */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-slate-900">Parameter Management</h2>
          <button
            onClick={() => setShowAddParameter(!showAddParameter)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Parameter
          </button>
        </div>

        {showAddParameter && (
          <div className="bg-slate-50 rounded-lg p-4 mb-4 border-2 border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-3">New Parameter</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input
                type="text"
                placeholder="Parameter Name"
                value={newParameter.name || ''}
                onChange={(e) => setNewParameter({ ...newParameter, name: e.target.value })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Unit (e.g., RPM, Bar)"
                value={newParameter.unit || ''}
                onChange={(e) => setNewParameter({ ...newParameter, unit: e.target.value })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Modbus Register"
                value={newParameter.modbusRegister || ''}
                onChange={(e) => setNewParameter({ ...newParameter, modbusRegister: parseInt(e.target.value) })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input
                type="number"
                placeholder="Min Value"
                value={newParameter.minValue || ''}
                onChange={(e) => setNewParameter({ ...newParameter, minValue: parseFloat(e.target.value) })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Max Value"
                value={newParameter.maxValue || ''}
                onChange={(e) => setNewParameter({ ...newParameter, maxValue: parseFloat(e.target.value) })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Alarm Threshold"
                value={newParameter.alarmThreshold || ''}
                onChange={(e) => setNewParameter({ ...newParameter, alarmThreshold: parseFloat(e.target.value) })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSaveParameter}
                className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 text-sm transition-colors"
              >
                Save Parameter
              </button>
              <button
                onClick={() => setShowAddParameter(false)}
                className="px-4 py-2 bg-slate-400 text-white rounded-lg hover:bg-slate-500 text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Parameters Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="px-4 py-2 text-left font-semibold text-slate-900">Name</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-900">Unit</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-900">Modbus Reg</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-900">Min-Max</th>
                <th className="px-4 py-2 text-left font-semibold text-slate-900">Alarm</th>
                <th className="px-4 py-2 text-center font-semibold text-slate-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {parameters.map(param => (
                <tr key={param.id} className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-4 py-2 text-slate-700">{param.name}</td>
                  <td className="px-4 py-2 text-slate-700">{param.unit}</td>
                  <td className="px-4 py-2 text-slate-700">{param.modbusRegister}</td>
                  <td className="px-4 py-2 text-slate-700">
                    {param.minValue.toFixed(1)} - {param.maxValue.toFixed(1)}
                  </td>
                  <td className="px-4 py-2 text-slate-700">{param.alarmThreshold.toFixed(1)}</td>
                  <td className="px-4 py-2 text-center">
                    <button
                      onClick={() => handleDeleteParameter(param.id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modbus Registers Export */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Data Sharing</h2>
        <p className="text-slate-600 mb-4">Export documentation and configuration files for sharing and backup</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Share Dashboard Screenshot
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            Export Parameter List (PDF)
          </button>
        </div>
      </section>
    </div>
  );
}
