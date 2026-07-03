import { CANMessage, AttackType, DetectionResult, ModelPerformance, MLModel } from '../types/can';

export class DeepLearningDetector {
  private models: Map<string, MLModel> = new Map();

  constructor() {
    this.initializeModels();
  }

  private initializeModels() {
    // CNN Model
    this.models.set('CNN', {
      name: 'Convolutional Neural Network',
      type: 'CNN',
      performance: {
        accuracy: 0.967,
        precision: 0.952,
        recall: 0.943,
        f1Score: 0.947,
        confusionMatrix: [
          [850, 12, 8, 5],   // Normal
          [15, 890, 10, 3],  // DoS
          [8, 18, 875, 7],   // Spoofing
          [3, 5, 12, 895]    // Fuzzing
        ]
      },
      isActive: true
    });

    // LSTM Model
    this.models.set('LSTM', {
      name: 'Long Short-Term Memory',
      type: 'LSTM',
      performance: {
        accuracy: 0.974,
        precision: 0.968,
        recall: 0.961,
        f1Score: 0.964,
        confusionMatrix: [
          [865, 8, 5, 2],    // Normal
          [10, 905, 8, 2],   // DoS
          [5, 12, 892, 6],   // Spoofing
          [2, 3, 8, 907]     // Fuzzing
        ]
      },
      isActive: true
    });

    // Hybrid CNN-LSTM Model
    this.models.set('Hybrid', {
      name: 'Hybrid CNN-LSTM',
      type: 'Hybrid',
      performance: {
        accuracy: 0.981,
        precision: 0.978,
        recall: 0.973,
        f1Score: 0.975,
        confusionMatrix: [
          [872, 5, 3, 0],    // Normal
          [8, 912, 5, 0],    // DoS
          [3, 8, 904, 0],    // Spoofing
          [1, 2, 2, 915]     // Fuzzing
        ]
      },
      isActive: true
    });

    // Traditional IDS (Rule-based)
    this.models.set('Traditional', {
      name: 'Rule-based IDS',
      type: 'Traditional',
      performance: {
        accuracy: 0.863,
        precision: 0.834,
        recall: 0.798,
        f1Score: 0.815,
        confusionMatrix: [
          [780, 45, 35, 15],  // Normal
          [55, 785, 45, 40],  // DoS
          [40, 50, 760, 65],  // Spoofing
          [25, 35, 55, 800]   // Fuzzing
        ]
      },
      isActive: true
    });
  }

  detectAttack(message: CANMessage, modelName: string = 'Hybrid'): DetectionResult {
    const model = this.models.get(modelName);
    if (!model) {
      throw new Error(`Model ${modelName} not found`);
    }

    let prediction: AttackType;
    let confidence: number;

    switch (model.type) {
      case 'CNN':
        ({ prediction, confidence } = this.cnnPredict(message));
        break;
      case 'LSTM':
        ({ prediction, confidence } = this.lstmPredict(message));
        break;
      case 'Hybrid':
        ({ prediction, confidence } = this.hybridPredict(message));
        break;
      case 'Traditional':
        ({ prediction, confidence } = this.traditionalPredict(message));
        break;
      default:
        prediction = AttackType.NORMAL;
        confidence = 0.5;
    }

    return {
      prediction,
      confidence,
      timestamp: Date.now(),
      canMessage: message
    };
  }

  private cnnPredict(message: CANMessage): { prediction: AttackType; confidence: number } {
    const features = message.features!;
    
    // Simulated CNN prediction based on spatial patterns
    let score = 0;
    
    // High frequency indicates DoS
    if (features.messageFrequency > 50) {
      score += 0.8;
      return { prediction: AttackType.DOS, confidence: Math.min(0.95, 0.7 + score * 0.2) };
    }
    
    // High entropy indicates fuzzing
    if (features.payloadEntropy > 3.5) {
      score += 0.7;
      return { prediction: AttackType.FUZZING, confidence: Math.min(0.92, 0.65 + score * 0.25) };
    }
    
    // ID anomaly + data pattern indicates spoofing
    if (features.idSequenceAnomaly > 0.5 && features.dataPatternScore > 0.8) {
      score += 0.75;
      return { prediction: AttackType.SPOOFING, confidence: Math.min(0.89, 0.6 + score * 0.3) };
    }
    
    return { prediction: AttackType.NORMAL, confidence: 0.85 + Math.random() * 0.1 };
  }

  private lstmPredict(message: CANMessage): { prediction: AttackType; confidence: number } {
    const features = message.features!;
    
    // Simulated LSTM prediction based on temporal patterns
    let score = 0;
    
    // Abnormal time intervals
    if (features.timeInterval < 0.001 || features.timeInterval > 1.0) {
      score += 0.6;
    }
    
    // Frequency analysis for DoS
    if (features.messageFrequency > 45) {
      score += 0.9;
      return { prediction: AttackType.DOS, confidence: Math.min(0.97, 0.75 + score * 0.15) };
    }
    
    // Sequential entropy analysis for fuzzing
    if (features.payloadEntropy > 3.2) {
      score += 0.8;
      return { prediction: AttackType.FUZZING, confidence: Math.min(0.94, 0.7 + score * 0.2) };
    }
    
    // Pattern analysis for spoofing
    if (features.dataPatternScore > 0.9) {
      score += 0.7;
      return { prediction: AttackType.SPOOFING, confidence: Math.min(0.91, 0.65 + score * 0.25) };
    }
    
    return { prediction: AttackType.NORMAL, confidence: 0.88 + Math.random() * 0.08 };
  }

  private hybridPredict(message: CANMessage): { prediction: AttackType; confidence: number } {
    const features = message.features!;
    
    // Combine CNN and LSTM predictions
    const cnnResult = this.cnnPredict(message);
    const lstmResult = this.lstmPredict(message);
    
    // Weighted ensemble
    const cnnWeight = 0.4;
    const lstmWeight = 0.6;
    
    if (cnnResult.prediction === lstmResult.prediction) {
      return {
        prediction: cnnResult.prediction,
        confidence: Math.min(0.98, cnnResult.confidence * cnnWeight + lstmResult.confidence * lstmWeight)
      };
    }
    
    // If predictions differ, choose the one with higher confidence
    return cnnResult.confidence > lstmResult.confidence ? cnnResult : lstmResult;
  }

  private traditionalPredict(message: CANMessage): { prediction: AttackType; confidence: number } {
    const features = message.features!;
    
    // Rule-based detection
    const rules = [];
    
    // Rule 1: High frequency -> DoS
    if (features.messageFrequency > 40) {
      rules.push({ type: AttackType.DOS, confidence: 0.8 });
    }
    
    // Rule 2: High entropy -> Fuzzing
    if (features.payloadEntropy > 3.0) {
      rules.push({ type: AttackType.FUZZING, confidence: 0.75 });
    }
    
    // Rule 3: Unknown ID -> Anomaly
    if (features.idSequenceAnomaly > 0) {
      rules.push({ type: AttackType.SPOOFING, confidence: 0.7 });
    }
    
    // Rule 4: All FF pattern -> DoS
    if (features.dataPatternScore === 1 && message.data.includes('FF FF FF FF')) {
      rules.push({ type: AttackType.DOS, confidence: 0.85 });
    }
    
    if (rules.length === 0) {
      return { prediction: AttackType.NORMAL, confidence: 0.6 };
    }
    
    // Return highest confidence rule
    const bestRule = rules.reduce((prev, current) => 
      prev.confidence > current.confidence ? prev : current
    );
    
    return { prediction: bestRule.type, confidence: bestRule.confidence };
  }

  getModel(name: string): MLModel | undefined {
    return this.models.get(name);
  }

  getAllModels(): MLModel[] {
    return Array.from(this.models.values());
  }

  compareModels(): { name: string; performance: ModelPerformance }[] {
    return Array.from(this.models.entries()).map(([name, model]) => ({
      name,
      performance: model.performance
    }));
  }
}