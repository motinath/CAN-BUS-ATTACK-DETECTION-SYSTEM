import React, { useState, useEffect, useRef } from 'react';
import { Shield, AlertTriangle, Activity, Zap, Car, Database } from 'lucide-react';
import { CANMessage, AttackType, DetectionResult } from '../types/can';
import { CANBusSimulator } from '../utils/canSimulator';
import { DeepLearningDetector } from '../utils/mlModels';
import MetricsPanel from './MetricsPanel';
import RealTimeMonitor from './RealTimeMonitor';
import ModelComparison from './ModelComparison';
import TrafficGenerator from './TrafficGenerator';

const Dashboard: React.FC = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [currentMessage, setCurrentMessage] = useState<CANMessage | null>(null);
  const [detectionResults, setDetectionResults] = useState<DetectionResult[]>([]);
  const [selectedModel, setSelectedModel] = useState('Hybrid');
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [attackStats, setAttackStats] = useState({
    normal: 0,
    dos: 0,
    spoofing: 0,
    fuzzing: 0
  });

  const simulatorRef = useRef(new CANBusSimulator());
  const detectorRef = useRef(new DeepLearningDetector());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startMonitoring = () => {
    setIsMonitoring(true);
    
    intervalRef.current = setInterval(() => {
      // Generate random message (90% normal, 10% attacks)
      const random = Math.random();
      let message: CANMessage;
      
      if (random < 0.9) {
        message = simulatorRef.current.generateNormalMessage();
      } else if (random < 0.93) {
        message = simulatorRef.current.generateDoSAttack();
      } else if (random < 0.96) {
        message = simulatorRef.current.generateSpoofingAttack();
      } else {
        message = simulatorRef.current.generateFuzzingAttack();
      }
      
      message.features = simulatorRef.current.extractFeatures(message);
      setCurrentMessage(message);
      
      // Detect attack
      const result = detectorRef.current.detectAttack(message, selectedModel);
      setDetectionResults(prev => [...prev.slice(-99), result]);
      
      // Show alert for attacks
      if (result.prediction !== AttackType.NORMAL && result.confidence > 0.8) {
        const attackTypes = {
          [AttackType.DOS]: 'DoS Attack',
          [AttackType.SPOOFING]: 'Spoofing Attack', 
          [AttackType.FUZZING]: 'Fuzzing Attack'
        };
        setAlertMessage(`🚨 ${attackTypes[result.prediction]} Detected! Confidence: ${(result.confidence * 100).toFixed(1)}%`);
        setTimeout(() => setAlertMessage(null), 5000);
      }

      // Update stats
      setAttackStats(prev => {
        const newStats = { ...prev };
        switch (result.prediction) {
          case AttackType.NORMAL:
            newStats.normal++;
            break;
          case AttackType.DOS:
            newStats.dos++;
            break;
          case AttackType.SPOOFING:
            newStats.spoofing++;
            break;
          case AttackType.FUZZING:
            newStats.fuzzing++;
            break;
        }
        return newStats;
      });
    }, 100); // 10 messages per second
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const resetStats = () => {
    setAttackStats({ normal: 0, dos: 0, spoofing: 0, fuzzing: 0 });
    setDetectionResults([]);
    setCurrentMessage(null);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const totalDetections = attackStats.normal + attackStats.dos + attackStats.spoofing + attackStats.fuzzing;
  const attackDetections = attackStats.dos + attackStats.spoofing + attackStats.fuzzing;
  const attackRate = totalDetections > 0 ? (attackDetections / totalDetections * 100).toFixed(1) : '0.0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black">
      {/* Header */}
      <div className="bg-gray-800/90 backdrop-blur-md border-b border-cyan-400/30">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-cyan-400 to-blue-500 p-2 rounded-lg shadow-lg shadow-cyan-400/25">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">EV Cybersecurity Monitor</h1>
                <p className="text-cyan-300">CAN Bus Attack Detection using Deep Learning</p>
              </div>
            </div>
            
            {/* Alert Banner */}
            {alertMessage && (
              <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-pulse">
                <div className="bg-red-500/90 border-2 border-cyan-400 text-white px-6 py-3 rounded-lg shadow-lg backdrop-blur-md">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 animate-bounce" />
                    <span className="font-bold">{alertMessage}</span>
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex items-center space-x-4">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-gray-800/80 border border-cyan-400/30 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                <option value="Hybrid">Hybrid CNN-LSTM</option>
                <option value="CNN">CNN Model</option>
                <option value="LSTM">LSTM Model</option>
                <option value="Traditional">Traditional IDS</option>
              </select>
              <button
                onClick={isMonitoring ? stopMonitoring : startMonitoring}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  isMonitoring
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/25'
                    : 'bg-cyan-400 hover:bg-cyan-500 text-gray-900 shadow-cyan-400/25'
                }`}
              >
                <Activity className="h-4 w-4" />
                <span>{isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}</span>
              </button>
              <button
                onClick={resetStats}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors shadow-lg"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-cyan-400/20 shadow-lg hover:shadow-cyan-400/10 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-cyan-300 text-sm font-medium">Total Messages</p>
                <p className="text-3xl font-bold text-white">{totalDetections.toLocaleString()}</p>
              </div>
              <Database className="h-10 w-10 text-cyan-400" />
            </div>
          </div>

          <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-green-400/20 shadow-lg hover:shadow-green-400/10 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm font-medium">Normal Traffic</p>
                <p className="text-3xl font-bold text-white">{attackStats.normal.toLocaleString()}</p>
              </div>
              <Car className="h-10 w-10 text-green-500" />
            </div>
          </div>

          <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-red-400/20 shadow-lg hover:shadow-red-400/10 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-300 text-sm font-medium">Attacks Detected</p>
                <p className="text-3xl font-bold text-white">{attackDetections.toLocaleString()}</p>
              </div>
              <AlertTriangle className="h-10 w-10 text-red-500" />
            </div>
          </div>

          <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-yellow-400/20 shadow-lg hover:shadow-yellow-400/10 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-300 text-sm font-medium">Attack Rate</p>
                <p className="text-3xl font-bold text-white">{attackRate}%</p>
              </div>
              <Zap className="h-10 w-10 text-yellow-500" />
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Real-time Monitor */}
          <div className="lg:col-span-2">
            <RealTimeMonitor
              currentMessage={currentMessage}
              detectionResults={detectionResults.slice(-20)}
              isMonitoring={isMonitoring}
            />
          </div>

          {/* Traffic Generator */}
          <div>
            <TrafficGenerator
              simulator={simulatorRef.current}
              detector={detectorRef.current}
              selectedModel={selectedModel}
            />
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Metrics Panel */}
          <MetricsPanel
            attackStats={attackStats}
            detectionResults={detectionResults}
            selectedModel={selectedModel}
          />

          {/* Model Comparison */}
          <ModelComparison detector={detectorRef.current} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;