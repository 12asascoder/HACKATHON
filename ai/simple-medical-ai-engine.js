// Simplified Medical AI Engine (without TensorFlow.js dependencies)
class SimpleMedicalAIEngine {
  constructor() {
    this.isInitialized = false;
    this.medicalKnowledgeBase = this.loadMedicalKnowledge();
  }

  async initialize() {
    try {
      console.log('🧠 Initializing Simple Medical AI Engine...');
      
      // Simulate initialization delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.isInitialized = true;
      console.log('✅ Simple Medical AI Engine initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize AI engine:', error);
      throw error;
    }
  }

  // Simplified vital prediction using statistical methods
  async predictVitalTrends(patientHistory) {
    if (!this.isInitialized) return null;

    try {
      if (!patientHistory || patientHistory.length < 2) {
        return {
          predictedHeartRate: 75,
          predictedSpO2: 98,
          predictedSystolic: 120,
          predictedDiastolic: 80,
          predictedTemperature: 36.5,
          confidence: 0.5
        };
      }

      const recentVitals = patientHistory.slice(-6);
      
      // Calculate trends using simple moving averages
      const heartRateTrend = this.calculateTrend(recentVitals, 'heart_rate');
      const spo2Trend = this.calculateTrend(recentVitals, 'spo2');
      const tempTrend = this.calculateTrend(recentVitals, 'temperature');
      
      const latest = recentVitals[recentVitals.length - 1];
      
      return {
        predictedHeartRate: Math.round(latest.heart_rate + heartRateTrend),
        predictedSpO2: Math.round(latest.spo2 + spo2Trend),
        predictedSystolic: Math.round(latest.systolic + heartRateTrend * 0.5),
        predictedDiastolic: Math.round(latest.diastolic + heartRateTrend * 0.3),
        predictedTemperature: Math.round((latest.temperature + tempTrend) * 10) / 10,
        confidence: this.calculateConfidence(recentVitals)
      };
    } catch (error) {
      console.error('Error in vital prediction:', error);
      return null;
    }
  }

  // Simplified symptom analysis using rule-based approach
  async analyzeSymptoms(symptoms, vitals) {
    if (!this.isInitialized) return null;

    try {
      const symptomVector = this.encodeSymptoms(symptoms);
      const conditions = this.classifySymptoms(symptomVector, vitals);
      
      return {
        topConditions: conditions.slice(0, 3),
        recommendations: this.generateRecommendations(conditions[0]),
        urgency: this.calculateUrgency(conditions[0])
      };
    } catch (error) {
      console.error('Error in symptom analysis:', error);
      return null;
    }
  }

  // Simplified risk assessment
  async assessHealthRisk(patientProfile, vitalsHistory) {
    if (!this.isInitialized) return null;

    try {
      const riskFactors = this.calculateRiskFactors(patientProfile, vitalsHistory);
      
      return {
        riskScore: riskFactors.overallRisk,
        riskLevel: this.categorizeRisk(riskFactors.overallRisk),
        riskFactors: riskFactors.factors,
        recommendations: this.generateRiskRecommendations(riskFactors.overallRisk)
      };
    } catch (error) {
      console.error('Error in risk assessment:', error);
      return null;
    }
  }

  // Simplified drug interaction check
  async checkDrugInteractions(medications) {
    if (!this.isInitialized) return null;

    try {
      const interactions = this.checkKnownInteractions(medications);
      
      return {
        interactionLevel: interactions.level,
        confidence: interactions.confidence,
        warnings: interactions.warnings,
        alternatives: interactions.alternatives
      };
    } catch (error) {
      console.error('Error in drug interaction check:', error);
      return null;
    }
  }

  // Utility methods
  calculateTrend(vitals, metric) {
    if (vitals.length < 2) return 0;
    
    const values = vitals.map(v => v[metric]);
    const first = values[0];
    const last = values[values.length - 1];
    
    return (last - first) / Math.max(first, 1);
  }

  calculateConfidence(vitals) {
    if (vitals.length < 2) return 0.5;
    
    const heartRateValues = vitals.map(v => v.heart_rate);
    const mean = heartRateValues.reduce((a, b) => a + b) / heartRateValues.length;
    const variance = heartRateValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / heartRateValues.length;
    const stdDev = Math.sqrt(variance);
    
    // Higher confidence for lower variability
    return Math.max(0.3, Math.min(0.9, 1 - (stdDev / mean)));
  }

  encodeSymptoms(symptoms) {
    const symptomMap = {
      'chest pain': 0, 'shortness of breath': 1, 'dizziness': 2, 'nausea': 3,
      'fever': 4, 'fatigue': 5, 'headache': 6, 'cough': 7, 'wheezing': 8,
      'palpitations': 9, 'sweating': 10, 'confusion': 11, 'weakness': 12,
      'abdominal pain': 13, 'vomiting': 14, 'diarrhea': 15, 'rash': 16,
      'swelling': 17, 'bleeding': 18, 'difficulty breathing': 19
    };

    const vector = new Array(20).fill(0);
    symptoms.forEach(symptom => {
      const index = symptomMap[symptom.toLowerCase()];
      if (index !== undefined) {
        vector[index] = 1;
      }
    });

    return vector;
  }

  classifySymptoms(symptomVector, vitals) {
    const conditions = [
      { name: 'Cardiovascular', probability: 0.1, symptoms: ['chest pain', 'palpitations'] },
      { name: 'Respiratory', probability: 0.1, symptoms: ['shortness of breath', 'cough', 'wheezing'] },
      { name: 'Neurological', probability: 0.1, symptoms: ['dizziness', 'confusion', 'headache'] },
      { name: 'Gastrointestinal', probability: 0.1, symptoms: ['nausea', 'vomiting', 'diarrhea'] },
      { name: 'Infectious', probability: 0.1, symptoms: ['fever', 'fatigue'] },
      { name: 'Metabolic', probability: 0.1, symptoms: ['weakness', 'sweating'] },
      { name: 'Dermatological', probability: 0.1, symptoms: ['rash', 'swelling'] },
      { name: 'Other', probability: 0.1, symptoms: [] }
    ];

    // Simple rule-based classification
    conditions.forEach(condition => {
      let matchCount = 0;
      condition.symptoms.forEach(symptom => {
        const symptomMap = {
          'chest pain': 0, 'shortness of breath': 1, 'dizziness': 2, 'nausea': 3,
          'fever': 4, 'fatigue': 5, 'headache': 6, 'cough': 7, 'wheezing': 8,
          'palpitations': 9, 'sweating': 10, 'confusion': 11, 'weakness': 12,
          'abdominal pain': 13, 'vomiting': 14, 'diarrhea': 15, 'rash': 16,
          'swelling': 17, 'bleeding': 18, 'difficulty breathing': 19
        };
        
        const index = symptomMap[symptom];
        if (index !== undefined && symptomVector[index] === 1) {
          matchCount++;
        }
      });
      
      condition.probability = Math.min(0.9, condition.probability + (matchCount * 0.2));
    });

    return conditions.sort((a, b) => b.probability - a.probability);
  }

  calculateUrgency(topCondition) {
    const urgentConditions = ['Cardiovascular', 'Respiratory', 'Neurological'];
    const isUrgent = urgentConditions.includes(topCondition.name);
    
    if (topCondition.probability > 0.7 && isUrgent) return 'critical';
    if (topCondition.probability > 0.5 && isUrgent) return 'urgent';
    if (topCondition.probability > 0.7) return 'moderate';
    return 'low';
  }

  generateRecommendations(topCondition) {
    const recommendations = {
      'Cardiovascular': [
        'Seek immediate medical attention',
        'Monitor heart rate and blood pressure',
        'Avoid physical exertion',
        'Consider emergency services if chest pain persists'
      ],
      'Respiratory': [
        'Monitor oxygen saturation levels',
        'Use bronchodilators if prescribed',
        'Maintain proper posture for breathing',
        'Seek medical help if breathing worsens'
      ],
      'Infectious': [
        'Monitor temperature regularly',
        'Stay hydrated and rest',
        'Take prescribed medications',
        'Isolate if contagious'
      ]
    };

    return recommendations[topCondition.name] || [
      'Continue monitoring symptoms',
      'Maintain regular vital signs tracking',
      'Consult healthcare provider if symptoms worsen'
    ];
  }

  calculateRiskFactors(patientProfile, vitalsHistory) {
    const factors = [];
    
    // Age factor
    factors.push(patientProfile.age ? patientProfile.age / 100 : 0.5);
    
    // Gender factor
    factors.push(patientProfile.gender === 'male' ? 1 : 0);
    
    // Vital signs trends
    if (vitalsHistory && vitalsHistory.length > 0) {
      const recentVitals = vitalsHistory.slice(-10);
      factors.push(this.calculateTrend(recentVitals, 'heart_rate') / 200);
      factors.push(this.calculateTrend(recentVitals, 'spo2') / 100);
      factors.push(this.calculateTrend(recentVitals, 'temperature') / 50);
    } else {
      factors.push(0, 0, 0);
    }
    
    // Add placeholder factors
    factors.push(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    
    const overallRisk = factors.reduce((sum, factor) => sum + factor, 0) / factors.length;
    
    return {
      overallRisk: Math.min(1, overallRisk),
      factors: factors.map((factor, index) => ({
        name: `Factor ${index + 1}`,
        value: factor,
        impact: factor > 0.5 ? 'high' : factor > 0.3 ? 'medium' : 'low'
      }))
    };
  }

  categorizeRisk(riskScore) {
    if (riskScore > 0.8) return 'high';
    if (riskScore > 0.5) return 'medium';
    return 'low';
  }

  generateRiskRecommendations(riskScore) {
    if (riskScore > 0.8) {
      return [
        'Schedule immediate medical consultation',
        'Implement strict monitoring protocol',
        'Consider lifestyle modifications',
        'Prepare emergency contact information'
      ];
    } else if (riskScore > 0.5) {
      return [
        'Schedule routine medical checkup',
        'Monitor vital signs regularly',
        'Maintain healthy lifestyle',
        'Stay alert for symptom changes'
      ];
    } else {
      return [
        'Continue regular health monitoring',
        'Maintain current lifestyle',
        'Schedule annual checkups'
      ];
    }
  }

  checkKnownInteractions(medications) {
    const knownInteractions = {
      'aspirin': ['warfarin', 'ibuprofen', 'alcohol'],
      'metformin': ['alcohol', 'contrast dye'],
      'lisinopril': ['potassium supplements', 'nsaids']
    };

    let hasInteraction = false;
    const warnings = [];
    const alternatives = [];

    medications.forEach(med => {
      const interactions = knownInteractions[med.toLowerCase()];
      if (interactions) {
        medications.forEach(otherMed => {
          if (interactions.includes(otherMed.toLowerCase())) {
            hasInteraction = true;
            warnings.push(`⚠️ ${med} may interact with ${otherMed}`);
          }
        });
      }
    });

    return {
      level: hasInteraction ? 'Caution' : 'Safe',
      confidence: hasInteraction ? 0.8 : 0.9,
      warnings,
      alternatives
    };
  }

  loadMedicalKnowledge() {
    return {
      conditions: {
        'cardiovascular': {
          symptoms: ['chest pain', 'shortness of breath', 'palpitations', 'fatigue'],
          vitals: { heart_rate: { min: 100, max: 150 }, spo2: { min: 85, max: 95 } },
          treatments: ['medication', 'lifestyle changes', 'monitoring'],
          urgency: 'high'
        },
        'respiratory': {
          symptoms: ['cough', 'wheezing', 'shortness of breath', 'chest tightness'],
          vitals: { spo2: { min: 80, max: 95 }, heart_rate: { min: 80, max: 120 } },
          treatments: ['bronchodilators', 'oxygen therapy', 'respiratory exercises'],
          urgency: 'medium'
        }
      }
    };
  }
}

module.exports = SimpleMedicalAIEngine;
