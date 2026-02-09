import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';

interface GaugeProps {
  parameter: {
    name: string;
    value: number;
    unit: string;
    min: number;
    max: number;
  };
}

export default function GaugeChart({ parameter }: GaugeProps) {
  const percentage = Math.min(100, Math.max(0, ((parameter.value - parameter.min) / (parameter.max - parameter.min)) * 100));
  
  // Determine color based on percentage
  let gaugeColor = '#10b981'; // green
  if (percentage > 80) gaugeColor = '#ef4444'; // red
  else if (percentage > 60) gaugeColor = '#f59e0b'; // amber

  const data = [
    { name: 'Current', value: percentage },
    { name: 'Remaining', value: 100 - percentage }
  ];

  const COLORS = [gaugeColor, '#e5e7eb'];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">{parameter.name}</h3>
      
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            startAngle={180}
            endAngle={0}
            innerRadius={60}
            outerRadius={90}
            paddingAngle={0}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="text-center mt-4">
        <p className="text-3xl font-bold text-slate-900">{parameter.value.toFixed(1)}</p>
        <p className="text-sm text-slate-600">{parameter.unit}</p>
        <p className="text-xs text-slate-500 mt-2">
          Range: {parameter.min} - {parameter.max}
        </p>
      </div>
    </div>
  );
}
