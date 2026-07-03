import React, { useState } from 'react';
import { Play, Download, Settings, Target } from 'lucide-react';
import { CANBusSimulator } from '../utils/canSimulator';
import { DeepLearningDetector } from '../utils/mlModels';
import { AttackType } from '../types/can';

interface TrafficGeneratorProps {
  simulator: CANBusSimulator;
  detector: DeepLearningDetector;
  selectedModel: string;
}

const TrafficGenerator: React.FC<TrafficGeneratorProps> = ({
  simulator,
  detector,
  selectedModel
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [duration, setDuration] = useState(10);
  const [attackRatio, setAttackRatio] = useState(0.1);
  const [generatedData, setGeneratedData] = useState<any[]>([]);

  const generateDataset = async () => {
    setIsGenerating(true);
    
    try {
      // Generate traffic pattern
      const messages = simulator.generateTrafficPattern(duration, attackRatio);
      
      // Run detection on all messages
      const results = messages.map(message => {
        const detection = detector.detectAttack(message, selectedModel);
        return {
          timestamp: message.timestamp,
          canId: message.canId,
          data: message.data,
          actualLabel: message.label,
          predictedLabel: detection.prediction,
          confidence: detection.confidence,
          features: message.features
        };
      });
      
      setGeneratedData(results);
    } catch (error) {
      console.error('Error generating dataset:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadDataset = () => {
    if (generatedData.length === 0) return;
    
    const csv = [
      'Timestamp,CAN_ID,Data,Actual_Label,Predicted_Label,Confidence,Message_Frequency,Payload_Entropy,Time_Interval,ID_Sequence_Anomaly,Data_Pattern_Score',
      ...generatedData.map(row => 
        `${row.timestamp},${row.canId},"${row.data}",${row.actualLabel},${row.predictedLabel},${row.confidence},${row.features?.messageFrequency || 0},${row.features?.payloadEntropy || 0},${row.features?.timeInterval || 0},${row.features?.idSequenceAnomaly || 0},${row.features?.dataPatternScore || 0}`
      )
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `can_attack_dataset_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const calculateAccuracy = () => {
    if (generatedData.length === 0) return 0;
    
    const correct = generatedData.filter(row => 
      row.actualLabel === row.predictedLabel
    ).length;
    
    return (correct / generatedData.length * 100).toFixed(1);
  };

  const getAttackTypeStats = () => {
    const stats = {
      [AttackType.NORMAL]: 0,
      [AttackType.DOS]: 0,
      [AttackType.SPOOFING]: 0,
      [AttackType.FUZZING]: 0
    };
    
    generatedData.forEach(row => {
      stats[row.actualLabel]++;
    });
    
    return stats;
  };

  const stats = getAttackTypeStats();

  return (
    <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-cyan-400/20 shadow-lg">
      <div className="flex items-center space-x-3 mb-6">
        <Settings className="h-6 w-6 text-cyan-400" />
        <h2 className="text-xl font-semibold text-white">Dataset Generator</h2>
      </div>

      {/* Configuration */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Duration (seconds)
          </label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full bg-black/50 border border-cyan-400/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
            min="1"
            max="300"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Attack Ratio ({(attackRatio * 100).toFixed(0)}%)
          </label>
          <input
            type="range"
            value={attackRatio}
            onChange={(e) => setAttackRatio(parseFloat(e.target.value))}
            className="w-full accent-cyan-400"
            min="0.05"
            max="0.5"
            step="0.05"
          />
          <div className="flex justify-between text-xs text-cyan-400 mt-1">
            <span>5%</span>
            <span>50%</span>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={generateDataset}
        disabled={isGenerating}
        className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-medium py-3 px-4 rounded-lg transition-all mb-6 shadow-lg shadow-cyan-500/25"
      >
        <Play className="h-4 w-4" />
        <span>{isGenerating ? 'Generating...' : 'Generate Dataset'}</span>
      </button>

      {/* Results */}
      {generatedData.length > 0 && (
        <div className="space-y-4">
          <div className="bg-black/50 rounded-lg p-4 border border-cyan-400/20">
            <h3 className="text-lg font-medium text-white mb-3">Generation Results</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-cyan-300">Total Messages:</span>
                <span className="text-white ml-2">{generatedData.length.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-cyan-300">Model Accuracy:</span>
                <span className="text-green-500 ml-2">{calculateAccuracy()}%</span>
              </div>
              <div>
                <span className="text-cyan-300">Normal:</span>
                <span className="text-green-500 ml-2">{stats[AttackType.NORMAL]}</span>
              </div>
              <div>
                <span className="text-cyan-300">DoS:</span>
                <span className="text-red-500 ml-2">{stats[AttackType.DOS]}</span>
              </div>
              <div>
                <span className="text-cyan-300">Spoofing:</span>
                <span className="text-orange-500 ml-2">{stats[AttackType.SPOOFING]}</span>
              </div>
              <div>
                <span className="text-cyan-300">Fuzzing:</span>
                <span className="text-purple-500 ml-2">{stats[AttackType.FUZZING]}</span>
              </div>
            </div>
          </div>

          <button
            onClick={downloadDataset}
            className="w-full flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors shadow-lg shadow-green-600/25"
          >
            <Download className="h-4 w-4" />
            <span>Download CSV Dataset</span>
          </button>
        </div>
      )}

      {/* Attack Simulation */}
      <div className="mt-6 p-4 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-lg border border-red-500/30 shadow-lg shadow-red-500/10">
        <div className="flex items-center space-x-2 mb-2">
          <Target className="h-5 w-5 text-red-500" />
          <h4 className="font-medium text-white">Attack Simulation</h4>
        </div>
        <p className="text-sm text-red-300">
          This tool generates synthetic CAN bus attacks including DoS floods, 
          spoofed sensor data, and fuzzing attacks for training and testing purposes.
        </p>
      </div>
    </div>
  );
};

export default TrafficGenerator;