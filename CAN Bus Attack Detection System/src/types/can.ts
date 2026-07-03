export interface CANMessage {
  timestamp: number;
  canId: string;
  data: string;
  dlc: number;
  label: AttackType;
  features?: CANFeatures;
}

export interface CANFeatures {
  messageFrequency: number;
  payloadEntropy: number;
  timeInterval: number;
  idSequenceAnomaly: number;
  dataPatternScore: number;
}

export enum AttackType {
  NORMAL = 0,
  DOS = 1,
  SPOOFING = 2,
  FUZZING = 3
}

export interface DetectionResult {
  prediction: AttackType;
  confidence: number;
  timestamp: number;
  canMessage: CANMessage;
}

export interface ModelPerformance {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: number[][];
}

export interface MLModel {
  name: string;
  type: 'CNN' | 'LSTM' | 'Hybrid' | 'Traditional';
  performance: ModelPerformance;
  isActive: boolean;
}