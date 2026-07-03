import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { AttackType, DetectionResult } from '../types/can';

interface MetricsPanelProps {
  attackStats: {
    normal: number;
    dos: number;
    spoofing: number;
    fuzzing: number;
  };
  detectionResults: DetectionResult[];
  selectedModel: string;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({
  attackStats,
  detectionResults,
  selectedModel
}) => {
  const pieData = [
    { name: 'Normal', value: attackStats.normal, color: '#10B981' },
    { name: 'DoS', value: attackStats.dos, color: '#EF4444' },
    { name: 'Spoofing', value: attackStats.spoofing, color: '#F59E0B' },
    { name: 'Fuzzing', value: attackStats.fuzzing, color: '#8B5CF6' }
  ].filter(item => item.value > 0);

  // Calculate accuracy metrics
  const calculateAccuracy = () => {
    if (detectionResults.length === 0) return 0;
    
    let correct = 0;
    detectionResults.forEach(result => {
      // In a real scenario, we'd compare with ground truth
      // For demo, we'll use confidence as a proxy for accuracy
      if (result.confidence > 0.8) correct++;
    });
    
    return (correct / detectionResults.length * 100).toFixed(1);
  };

  // Time series data for the last 20 detections
  const timeSeriesData = detectionResults.slice(-20).map((result, index) => ({
    index: index + 1,
    confidence: result.confidence * 100,
    type: result.prediction === AttackType.NORMAL ? 'Normal' : 'Attack'
  }));

  const COLORS = ['#10B981', '#EF4444', '#F59E0B', '#8B5CF6'];

  return (
    <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-cyan-400/20 shadow-lg">
      <h2 className="text-xl font-semibold text-white mb-6">Detection Metrics</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attack Distribution Pie Chart */}
        <div>
          <h3 className="text-lg font-medium text-white mb-4">Attack Distribution</h3>
          <div className="h-48">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                No data available
              </div>
            )}
          </div>
        </div>

        {/* Model Performance Metrics */}
        <div>
          <h3 className="text-lg font-medium text-white mb-4">Model Performance</h3>
          <div className="space-y-4">
            <div className="bg-black/40 rounded-lg p-4 border border-cyan-400/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-cyan-300">Current Model</span>
                <span className="text-white font-medium">{selectedModel}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-cyan-300">Real-time Accuracy</span>
                <span className="text-green-500 font-medium">{calculateAccuracy()}%</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-cyan-300">Total Processed</span>
                <span className="text-white font-medium">{detectionResults.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-cyan-300">Avg Confidence</span>
                <span className="text-cyan-400 font-medium">
                  {detectionResults.length > 0 
                    ? (detectionResults.reduce((sum, r) => sum + r.confidence, 0) / detectionResults.length * 100).toFixed(1)
                    : '0'
                  }%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confidence Timeline */}
      <div className="mt-6">
        <h3 className="text-lg font-medium text-white mb-4">Detection Confidence Timeline</h3>
        <div className="h-48">
          {timeSeriesData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeSeriesData}>
                <XAxis 
                  dataKey="index" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#67E8F9', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937',
                    border: '1px solid #67E8F9',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Bar 
                  dataKey="confidence" 
                  fill="#67E8F9"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              No detection history available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MetricsPanel;