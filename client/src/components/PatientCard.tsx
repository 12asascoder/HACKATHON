import React from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Patient, Vital } from '../types';

interface PatientCardProps {
  patient: Patient;
  vitals: Vital[];
  latestVital?: Vital;
}

const PatientCard: React.FC<PatientCardProps> = ({ patient, vitals, latestVital }) => {
  const getVitalStatus = (type: string, value: number) => {
    switch (type) {
      case 'heart_rate':
        if (value > 120) return 'danger';
        if (value < 60) return 'warning';
        return 'success';
      case 'spo2':
        if (value < 92) return 'danger';
        if (value < 95) return 'warning';
        return 'success';
      case 'temperature':
        if (value > 38.5) return 'danger';
        if (value < 35) return 'warning';
        return 'success';
      default:
        return 'success';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'danger': return 'text-red-600 bg-red-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'success': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatChartData = () => {
    return vitals.slice(0, 10).reverse().map((vital, index) => ({
      time: index,
      heartRate: vital.heart_rate,
      spo2: vital.spo2,
      temperature: vital.temperature
    }));
  };

  if (!latestVital) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{patient.name}</h3>
          <span className="text-sm text-gray-500">{patient.village}</span>
        </div>
        <div className="text-center text-gray-500 py-8">
          <div className="text-4xl mb-2">📊</div>
          <p>Waiting for vital signs...</p>
        </div>
      </div>
    );
  }

  const chartData = formatChartData();

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{patient.name}</h3>
        <span className="text-sm text-gray-500">{patient.village}</span>
      </div>

      {/* Latest Vitals */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className={`p-3 rounded-lg ${getStatusColor(getVitalStatus('heart_rate', latestVital.heart_rate))}`}>
          <div className="text-sm font-medium">Heart Rate</div>
          <div className="text-xl font-bold">{latestVital.heart_rate} bpm</div>
        </div>
        <div className={`p-3 rounded-lg ${getStatusColor(getVitalStatus('spo2', latestVital.spo2))}`}>
          <div className="text-sm font-medium">SpO₂</div>
          <div className="text-xl font-bold">{latestVital.spo2}%</div>
        </div>
        <div className={`p-3 rounded-lg ${getStatusColor(getVitalStatus('temperature', latestVital.temperature))}`}>
          <div className="text-sm font-medium">Temperature</div>
          <div className="text-xl font-bold">{latestVital.temperature}°C</div>
        </div>
        <div className="p-3 rounded-lg bg-gray-50">
          <div className="text-sm font-medium">Blood Pressure</div>
          <div className="text-xl font-bold">{latestVital.systolic}/{latestVital.diastolic}</div>
        </div>
      </div>

      {/* Mini Chart */}
      {chartData.length > 1 && (
        <div className="h-24">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="time" hide />
              <YAxis hide />
              <Line 
                type="monotone" 
                dataKey="heartRate" 
                stroke="#ef4444" 
                strokeWidth={2}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="spo2" 
                stroke="#22c55e" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Last Updated */}
      <div className="text-xs text-gray-500 mt-2">
        Last updated: {new Date(latestVital.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
};

export default PatientCard;
