import React from 'react';
import { Shield, AlertTriangle, Activity, Wifi } from 'lucide-react';
import { CANMessage, AttackType, DetectionResult } from '../types/can';

interface RealTimeMonitorProps {
  currentMessage: CANMessage | null;
  detectionResults: DetectionResult[];
  isMonitoring: boolean;
}

const RealTimeMonitor: React.FC<RealTimeMonitorProps> = ({
  currentMessage,
  detectionResults,
  isMonitoring
}) => {
  const getAttackTypeInfo = (type: AttackType) => {
    switch (type) {
      case AttackType.NORMAL:
        return { label: 'Normal', color: 'text-green-400 bg-green-500/20', icon: Shield };
      case AttackType.DOS:
        return { label: 'DoS Attack', color: 'text-red-400 bg-red-500/20', icon: AlertTriangle };
      case AttackType.SPOOFING:
        return { label: 'Spoofing', color: 'text-orange-400 bg-orange-500/20', icon: AlertTriangle };
      case AttackType.FUZZING:
        return { label: 'Fuzzing', color: 'text-purple-400 bg-purple-500/20', icon: AlertTriangle };
      default:
        return { label: 'Unknown', color: 'text-gray-400 bg-gray-500/20', icon: Activity };
    }
  };

  return (
    <div className="bg-gray-800/80 backdrop-blur-md rounded-xl p-6 border border-cyan-400/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Real-Time CAN Bus Monitor</h2>
        <div className="flex items-center space-x-2">
          <div className={`h-3 w-3 rounded-full ${isMonitoring ? 'bg-cyan-400 animate-pulse shadow-lg shadow-cyan-400/50' : 'bg-gray-500'}`}></div>
          <span className="text-sm text-cyan-300">
            {isMonitoring ? 'Live Monitoring' : 'Stopped'}
          </span>
        </div>
      </div>

      {/* Current Message Display */}
      {currentMessage && (
        <div className="bg-black/50 rounded-lg p-4 mb-6 border border-cyan-400/30 shadow-inner">
          <h3 className="text-lg font-medium text-white mb-3">Current CAN Message</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-cyan-300">CAN ID:</span>
              <span className="text-cyan-400 ml-2 font-mono font-bold">{currentMessage.canId}</span>
            </div>
            <div>
              <span className="text-cyan-300">DLC:</span>
              <span className="text-white ml-2">{currentMessage.dlc}</span>
            </div>
            <div className="col-span-2">
              <span className="text-cyan-300">Data:</span>
              <span className="text-white ml-2 font-mono bg-gray-900/50 px-2 py-1 rounded">{currentMessage.data}</span>
            </div>
            <div>
              <span className="text-cyan-300">Timestamp:</span>
              <span className="text-white ml-2">{currentMessage.timestamp.toFixed(3)}s</span>
            </div>
            {currentMessage.features && (
              <div>
                <span className="text-cyan-300">Entropy:</span>
                <span className="text-white ml-2">{currentMessage.features.payloadEntropy.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detection Results */}
      <div className="space-y-3">
        <h3 className="text-lg font-medium text-white">Recent Detections</h3>
        <div className="max-h-80 overflow-y-auto space-y-2">
          {detectionResults.length === 0 && (
            <div className="text-center py-8">
              <Wifi className="h-12 w-12 text-gray-500 mx-auto mb-3" />
              <p className="text-cyan-300">No detection results yet</p>
              <p className="text-sm text-gray-500">Start monitoring to see real-time detections</p>
            </div>
          )}
          
          {detectionResults.map((result, index) => {
            const typeInfo = getAttackTypeInfo(result.prediction);
            const Icon = typeInfo.icon;
            
            return (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-black/30 rounded-lg border border-cyan-400/10 hover:bg-black/40 hover:border-cyan-400/20 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${typeInfo.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-white">{typeInfo.label}</span>
                      <span className="text-xs text-gray-400 font-mono">
                        {result.canMessage.canId}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Confidence: {(result.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
                <div className="text-xs text-cyan-400">
                  {new Date(result.timestamp).toLocaleTimeString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RealTimeMonitor;