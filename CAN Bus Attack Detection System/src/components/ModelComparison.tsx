import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DeepLearningDetector } from '../utils/mlModels';

interface ModelComparisonProps {
  detector: DeepLearningDetector;
}

const ModelComparison: React.FC<ModelComparisonProps> = ({ detector }) => {
  const models = detector.getAllModels();
  
  const performanceData = models.map(model => ({
    name: model.name.split(' ')[0], // Shortened names for chart
    accuracy: (model.performance.accuracy * 100).toFixed(1),
    precision: (model.performance.precision * 100).toFixed(1),
    recall: (model.performance.recall * 100).toFixed(1),
    f1Score: (model.performance.f1Score * 100).toFixed(1)
  }));

  const getModelTypeColor = (type: string) => {
    switch (type) {
      case 'CNN': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'LSTM': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Hybrid': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Traditional': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-cyan-400/20 shadow-lg">
      <h2 className="text-xl font-semibold text-white mb-6">Model Performance Comparison</h2>
      
      {/* Performance Chart */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-white mb-4">Accuracy Metrics</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={performanceData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#67E8F9" opacity={0.2} />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#67E8F9', fontSize: 12 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#67E8F9', fontSize: 12 }}
                domain={[70, 100]}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #67E8F9',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
              />
              <Legend />
              <Bar dataKey="accuracy" fill="#67E8F9" name="Accuracy %" />
              <Bar dataKey="precision" fill="#10B981" name="Precision %" />
              <Bar dataKey="recall" fill="#F59E0B" name="Recall %" />
              <Bar dataKey="f1Score" fill="#8B5CF6" name="F1-Score %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-white mb-4">Model Details</h3>
        {models.map((model, index) => (
          <div key={index} className="bg-black/20 rounded-lg p-4 border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <span className="text-white font-medium">{model.name}</span>
                <span className={`px-2 py-1 rounded-md text-xs border ${getModelTypeColor(model.type)}`}>
                  {model.type}
                </span>
              </div>
              <div className="text-sm text-cyan-400">
                Accuracy: {(model.performance.accuracy * 100).toFixed(1)}%
              </div>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-cyan-300">Precision:</span>
                <span className="text-white ml-2">{(model.performance.precision * 100).toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-cyan-300">Recall:</span>
                <span className="text-white ml-2">{(model.performance.recall * 100).toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-cyan-300">F1-Score:</span>
                <span className="text-white ml-2">{(model.performance.f1Score * 100).toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-cyan-300">Status:</span>
                <span className={`ml-2 ${model.isActive ? 'text-green-500' : 'text-red-500'}`}>
                  {model.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Best Model Recommendation */}
      <div className="mt-6 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-lg p-4 border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
        <h4 className="text-lg font-medium text-white mb-2">Recommendation</h4>
        <p className="text-cyan-200">
          The <strong>Hybrid CNN-LSTM</strong> model shows the best overall performance with 98.1% accuracy, 
          combining spatial pattern recognition (CNN) with temporal sequence analysis (LSTM) for optimal 
          CAN bus attack detection.
        </p>
      </div>
    </div>
  );
};

export default ModelComparison;