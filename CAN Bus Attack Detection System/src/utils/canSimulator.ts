import { CANMessage, AttackType, CANFeatures } from '../types/can';

export class CANBusSimulator {
  private messageCounter = 0;
  private startTime = Date.now();
  private lastMessages: CANMessage[] = [];

  // Standard EV CAN IDs
  private readonly EV_CAN_IDS = {
    ENGINE_RPM: '0x0C0',
    VEHICLE_SPEED: '0x0D0',
    BATTERY_VOLTAGE: '0x1DB',
    BATTERY_CURRENT: '0x1DC',
    MOTOR_TEMP: '0x1DD',
    INVERTER_TEMP: '0x1DE',
    CHARGING_STATUS: '0x1DF',
    BRAKE_PRESSURE: '0x101',
    STEERING_ANGLE: '0x102',
    GEAR_POSITION: '0x103'
  };

  generateNormalMessage(): CANMessage {
    const canIds = Object.values(this.EV_CAN_IDS);
    const randomId = canIds[Math.floor(Math.random() * canIds.length)];
    
    return {
      timestamp: (Date.now() - this.startTime) / 1000,
      canId: randomId,
      data: this.generateNormalData(randomId),
      dlc: 8,
      label: AttackType.NORMAL
    };
  }

  generateDoSAttack(): CANMessage {
    // DoS: High priority message (low CAN ID) with high frequency
    return {
      timestamp: (Date.now() - this.startTime) / 1000,
      canId: '0x000', // Highest priority
      data: 'FF FF FF FF FF FF FF FF',
      dlc: 8,
      label: AttackType.DOS
    };
  }

  generateSpoofingAttack(): CANMessage {
    // Spoofing: Fake speed/RPM values
    const spoofedId = Math.random() > 0.5 ? this.EV_CAN_IDS.VEHICLE_SPEED : this.EV_CAN_IDS.ENGINE_RPM;
    
    return {
      timestamp: (Date.now() - this.startTime) / 1000,
      canId: spoofedId,
      data: this.generateSpoofedData(spoofedId),
      dlc: 8,
      label: AttackType.SPOOFING
    };
  }

  generateFuzzingAttack(): CANMessage {
    // Fuzzing: Random malformed data
    const randomId = `0x${Math.floor(Math.random() * 0x7FF).toString(16).toUpperCase().padStart(3, '0')}`;
    
    return {
      timestamp: (Date.now() - this.startTime) / 1000,
      canId: randomId,
      data: this.generateRandomData(),
      dlc: Math.floor(Math.random() * 9), // Random DLC (0-8)
      label: AttackType.FUZZING
    };
  }

  private generateNormalData(canId: string): string {
    switch (canId) {
      case this.EV_CAN_IDS.VEHICLE_SPEED:
        // Normal speed: 0-120 km/h
        const speed = Math.floor(Math.random() * 120);
        return `${speed.toString(16).padStart(2, '0')} 00 00 00 00 00 00 00`.toUpperCase();
      
      case this.EV_CAN_IDS.ENGINE_RPM:
        // Normal RPM: 0-6000
        const rpm = Math.floor(Math.random() * 6000);
        const rpmHex = rpm.toString(16).padStart(4, '0');
        return `${rpmHex.slice(0, 2)} ${rpmHex.slice(2)} 00 00 00 00 00 00`.toUpperCase();
      
      case this.EV_CAN_IDS.BATTERY_VOLTAGE:
        // Battery voltage: 300-420V (for EV)
        const voltage = 300 + Math.random() * 120;
        const voltageHex = Math.floor(voltage * 10).toString(16).padStart(4, '0');
        return `${voltageHex.slice(0, 2)} ${voltageHex.slice(2)} 00 00 00 00 00 00`.toUpperCase();
      
      default:
        return this.generateRandomNormalData();
    }
  }

  private generateSpoofedData(canId: string): string {
    switch (canId) {
      case this.EV_CAN_IDS.VEHICLE_SPEED:
        // Unrealistic speed: >200 km/h
        const fakeSpeed = 200 + Math.floor(Math.random() * 100);
        return `${fakeSpeed.toString(16).padStart(2, '0')} 00 00 00 00 00 00 00`.toUpperCase();
      
      case this.EV_CAN_IDS.ENGINE_RPM:
        // Unrealistic RPM: >8000
        const fakeRpm = 8000 + Math.floor(Math.random() * 2000);
        const rpmHex = fakeRpm.toString(16).padStart(4, '0');
        return `${rpmHex.slice(0, 2)} ${rpmHex.slice(2)} 00 00 00 00 00 00`.toUpperCase();
      
      default:
        return this.generateRandomData();
    }
  }

  private generateRandomData(): string {
    return Array.from({ length: 8 }, () => 
      Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
    ).join(' ').toUpperCase();
  }

  private generateRandomNormalData(): string {
    return Array.from({ length: 8 }, () => 
      Math.floor(Math.random() * 128).toString(16).padStart(2, '0')
    ).join(' ').toUpperCase();
  }

  extractFeatures(message: CANMessage): CANFeatures {
    // Add message to history
    this.lastMessages.push(message);
    if (this.lastMessages.length > 100) {
      this.lastMessages.shift();
    }

    return {
      messageFrequency: this.calculateMessageFrequency(message.canId),
      payloadEntropy: this.calculatePayloadEntropy(message.data),
      timeInterval: this.calculateTimeInterval(message.canId),
      idSequenceAnomaly: this.calculateIdSequenceAnomaly(message.canId),
      dataPatternScore: this.calculateDataPatternScore(message.data)
    };
  }

  private calculateMessageFrequency(canId: string): number {
    const recentMessages = this.lastMessages.filter(msg => 
      msg.canId === canId && 
      (Date.now() - this.startTime) / 1000 - msg.timestamp < 1
    );
    return recentMessages.length;
  }

  private calculatePayloadEntropy(data: string): number {
    const bytes = data.replace(/\s/g, '').match(/.{2}/g) || [];
    const freq: { [key: string]: number } = {};
    
    bytes.forEach(byte => {
      freq[byte] = (freq[byte] || 0) + 1;
    });

    const entropy = Object.values(freq).reduce((sum, count) => {
      const p = count / bytes.length;
      return sum - p * Math.log2(p);
    }, 0);

    return entropy;
  }

  private calculateTimeInterval(canId: string): number {
    const sameIdMessages = this.lastMessages
      .filter(msg => msg.canId === canId)
      .slice(-2);
    
    if (sameIdMessages.length < 2) return 0;
    
    return sameIdMessages[1].timestamp - sameIdMessages[0].timestamp;
  }

  private calculateIdSequenceAnomaly(canId: string): number {
    const expectedIds = Object.values(this.EV_CAN_IDS);
    return expectedIds.includes(canId) ? 0 : 1;
  }

  private calculateDataPatternScore(data: string): number {
    const bytes = data.replace(/\s/g, '').match(/.{2}/g) || [];
    
    // Check for patterns (all same bytes, sequential patterns, etc.)
    const uniqueBytes = new Set(bytes);
    
    if (uniqueBytes.size === 1) return 1; // All same bytes
    if (bytes.every(byte => byte === 'FF')) return 1; // All FF (common in DoS)
    if (bytes.every(byte => byte === '00')) return 0.8; // All 00
    
    return uniqueBytes.size / bytes.length; // Diversity score
  }

  generateTrafficPattern(duration: number, attackRatio: number = 0.1): CANMessage[] {
    const messages: CANMessage[] = [];
    const totalMessages = duration * 100; // 100 messages per second
    const attackMessages = Math.floor(totalMessages * attackRatio);
    
    for (let i = 0; i < totalMessages; i++) {
      let message: CANMessage;
      
      if (i < attackMessages) {
        // Generate attack messages
        const attackType = Math.floor(Math.random() * 3) + 1;
        switch (attackType) {
          case AttackType.DOS:
            message = this.generateDoSAttack();
            break;
          case AttackType.SPOOFING:
            message = this.generateSpoofingAttack();
            break;
          case AttackType.FUZZING:
            message = this.generateFuzzingAttack();
            break;
          default:
            message = this.generateNormalMessage();
        }
      } else {
        message = this.generateNormalMessage();
      }
      
      // Add artificial timestamp
      message.timestamp = i * 0.01;
      message.features = this.extractFeatures(message);
      messages.push(message);
    }
    
    // Shuffle to randomize attack distribution
    return this.shuffleArray(messages);
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}