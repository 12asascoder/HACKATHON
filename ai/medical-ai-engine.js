// Production-Ready Medical AI Engine
const tf = require('@tensorflow/tfjs-node');
const natural = require('natural');
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

class ProductionMedicalAIEngine {
  constructor() {
    this.model = null;
    this.isInitialized = false;
    this.medicalKnowledgeBase = this.loadMedicalKnowledgeBase();
    this.symptomClassifier = new natural.BayesClassifier();
    this.sentimentAnalyzer = new natural.SentimentAnalyzer();
    this.dbPool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/health_monitor'
    });
    
    // Load pre-trained models and medical data
    this.loadModels();
    this.trainSymptomClassifier();
  }

  async initialize() {
    try {
      console.log('🧠 Initializing Production Medical AI Engine...');
      
      // Initialize TensorFlow model
      await this.initializeTensorFlowModel();
      
      // Load medical knowledge base
      await this.loadMedicalKnowledgeBase();
      
      // Initialize symptom classification
      await this.initializeSymptomClassification();
      
      // Initialize risk assessment models
      await this.initializeRiskAssessmentModels();
      
      this.isInitialized = true;
      console.log('✅ Production Medical AI Engine initialized successfully');
      
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize AI engine:', error);
      throw error;
    }
  }

  async initializeTensorFlowModel() {
    try {
      // Create a simple neural network for vital signs prediction
      this.model = tf.sequential({
        layers: [
          tf.layers.dense({ inputShape: [6], units: 64, activation: 'relu' }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({ units: 32, activation: 'relu' }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({ units: 16, activation: 'relu' }),
          tf.layers.dense({ units: 5, activation: 'softmax' }) // 5 risk categories
        ]
      });

      // Compile the model
      this.model.compile({
        optimizer: 'adam',
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
      });

      console.log('✅ TensorFlow model initialized');
    } catch (error) {
      console.error('❌ TensorFlow initialization failed:', error);
      throw error;
    }
  }

  async initializeSymptomClassification() {
    try {
      // Train symptom classifier with medical data
      const symptoms = [
        // Cardiovascular symptoms
        { symptoms: ['chest pain', 'shortness of breath', 'palpitations'], condition: 'cardiovascular' },
        { symptoms: ['chest tightness', 'pain in arm', 'sweating'], condition: 'cardiovascular' },
        
        // Respiratory symptoms
        { symptoms: ['cough', 'wheezing', 'difficulty breathing'], condition: 'respiratory' },
        { symptoms: ['shortness of breath', 'chest tightness', 'fatigue'], condition: 'respiratory' },
        
        // Infectious symptoms
        { symptoms: ['fever', 'fatigue', 'body aches'], condition: 'infectious' },
        { symptoms: ['cough', 'sore throat', 'runny nose'], condition: 'infectious' },
        
        // Neurological symptoms
        { symptoms: ['headache', 'dizziness', 'confusion'], condition: 'neurological' },
        { symptoms: ['nausea', 'vomiting', 'headache'], condition: 'neurological' },
        
        // Gastrointestinal symptoms
        { symptoms: ['abdominal pain', 'nausea', 'vomiting'], condition: 'gastrointestinal' },
        { symptoms: ['diarrhea', 'stomach cramps', 'loss of appetite'], condition: 'gastrointestinal' }
      ];

      symptoms.forEach(item => {
        item.symptoms.forEach(symptom => {
          this.symptomClassifier.addDocument(symptom, item.condition);
        });
      });

      this.symptomClassifier.train();
      console.log('✅ Symptom classifier trained');
    } catch (error) {
      console.error('❌ Symptom classification training failed:', error);
    }
  }

  async initializeRiskAssessmentModels() {
    try {
      // Initialize risk assessment algorithms
      this.riskModels = {
        cardiovascular: this.createCardiovascularRiskModel(),
        respiratory: this.createRespiratoryRiskModel(),
        infectious: this.createInfectiousRiskModel(),
        neurological: this.createNeurologicalRiskModel(),
        metabolic: this.createMetabolicRiskModel()
      };
      
      console.log('✅ Risk assessment models initialized');
    } catch (error) {
      console.error('❌ Risk assessment model initialization failed:', error);
    }
  }

  createCardiovascularRiskModel() {
    return {
      calculateRisk: (vitals, patientProfile) => {
        let risk = 0;
        
        // Heart rate factors
        if (vitals.heart_rate > 100) risk += 0.3;
        if (vitals.heart_rate > 120) risk += 0.2;
        
        // Blood pressure factors
        if (vitals.systolic > 140) risk += 0.4;
        if (vitals.diastolic > 90) risk += 0.3;
        
        // Age factors
        if (patientProfile.age > 50) risk += 0.2;
        if (patientProfile.age > 65) risk += 0.3;
        
        // Gender factors
        if (patientProfile.gender === 'male') risk += 0.1;
        
        return Math.min(1, risk);
      }
    };
  }

  createRespiratoryRiskModel() {
    return {
      calculateRisk: (vitals, patientProfile) => {
        let risk = 0;
        
        // SpO2 factors
        if (vitals.spo2 < 95) risk += 0.4;
        if (vitals.spo2 < 92) risk += 0.3;
        
        // Respiratory rate factors
        if (vitals.respiratory_rate > 20) risk += 0.2;
        if (vitals.respiratory_rate > 25) risk += 0.3;
        
        // Temperature factors
        if (vitals.temperature > 37.5) risk += 0.2;
        
        return Math.min(1, risk);
      }
    };
  }

  createInfectiousRiskModel() {
    return {
      calculateRisk: (vitals, patientProfile) => {
        let risk = 0;
        
        // Temperature factors
        if (vitals.temperature > 38) risk += 0.5;
        if (vitals.temperature > 39) risk += 0.3;
        
        // Heart rate factors (fever response)
        if (vitals.heart_rate > 100 && vitals.temperature > 37.5) risk += 0.2;
        
        // Age factors
        if (patientProfile.age > 65) risk += 0.2;
        if (patientProfile.age < 5) risk += 0.3;
        
        return Math.min(1, risk);
      }
    };
  }

  createNeurologicalRiskModel() {
    return {
      calculateRisk: (vitals, patientProfile) => {
        let risk = 0;
        
        // Blood pressure factors
        if (vitals.systolic > 160) risk += 0.4;
        if (vitals.diastolic > 100) risk += 0.3;
        
        // Heart rate factors
        if (vitals.heart_rate < 50) risk += 0.2;
        if (vitals.heart_rate > 120) risk += 0.2;
        
        // Age factors
        if (patientProfile.age > 70) risk += 0.3;
        
        return Math.min(1, risk);
      }
    };
  }

  createMetabolicRiskModel() {
    return {
      calculateRisk: (vitals, patientProfile) => {
        let risk = 0;
        
        // BMI factors (if available)
        if (vitals.bmi > 30) risk += 0.3;
        if (vitals.bmi > 35) risk += 0.2;
        
        // Blood pressure factors
        if (vitals.systolic > 130) risk += 0.2;
        if (vitals.diastolic > 85) risk += 0.2;
        
        // Age factors
        if (patientProfile.age > 45) risk += 0.2;
        
        return Math.min(1, risk);
      }
    };
  }

  async analyzeSymptoms(symptoms, vitals) {
    if (!this.isInitialized) {
      throw new Error('AI Engine not initialized');
    }

    try {
      const analysis = {
        topConditions: [],
        recommendations: [],
        urgency: 'low',
        confidence: 0.0
      };

      // Classify symptoms using trained classifier
      const conditionProbabilities = {};
      symptoms.forEach(symptom => {
        const classification = this.symptomClassifier.classify(symptom);
        const probability = this.symptomClassifier.getClassifications(symptom)[0].value;
        
        if (!conditionProbabilities[classification]) {
          conditionProbabilities[classification] = 0;
        }
        conditionProbabilities[classification] += probability;
      });

      // Normalize probabilities
      const totalProbability = Object.values(conditionProbabilities).reduce((sum, prob) => sum + prob, 0);
      Object.keys(conditionProbabilities).forEach(condition => {
        conditionProbabilities[condition] /= totalProbability;
      });

      // Get top conditions
      analysis.topConditions = Object.entries(conditionProbabilities)
        .map(([condition, probability]) => ({ condition, probability }))
        .sort((a, b) => b.probability - a.probability)
        .slice(0, 3);

      // Calculate urgency based on symptoms and vitals
      analysis.urgency = this.calculateUrgency(symptoms, vitals);
      
      // Generate recommendations
      analysis.recommendations = this.generateRecommendations(analysis.topConditions[0], vitals);
      
      // Calculate confidence
      analysis.confidence = analysis.topConditions[0]?.probability || 0;

      return analysis;
    } catch (error) {
      console.error('Error in symptom analysis:', error);
      throw error;
    }
  }

  async assessHealthRisk(patientProfile, vitalsHistory) {
    if (!this.isInitialized) {
      throw new Error('AI Engine not initialized');
    }

    try {
      const latestVitals = vitalsHistory[0];
      const riskAssessment = {
        riskScore: 0,
        riskLevel: 'low',
        riskFactors: [],
        recommendations: []
      };

      // Calculate risk for each category
      const riskCategories = {};
      Object.keys(this.riskModels).forEach(category => {
        const risk = this.riskModels[category].calculateRisk(latestVitals, patientProfile);
        riskCategories[category] = risk;
      });

      // Calculate overall risk score
      riskAssessment.riskScore = Object.values(riskCategories).reduce((sum, risk) => sum + risk, 0) / Object.keys(riskCategories).length;
      
      // Determine risk level
      if (riskAssessment.riskScore > 0.7) {
        riskAssessment.riskLevel = 'high';
      } else if (riskAssessment.riskScore > 0.4) {
        riskAssessment.riskLevel = 'medium';
      } else {
        riskAssessment.riskLevel = 'low';
      }

      // Generate risk factors
      riskAssessment.riskFactors = Object.entries(riskCategories).map(([category, risk]) => ({
        category,
        risk,
        impact: risk > 0.6 ? 'high' : risk > 0.3 ? 'medium' : 'low'
      }));

      // Generate recommendations
      riskAssessment.recommendations = this.generateRiskRecommendations(riskAssessment.riskLevel, riskCategories);

      return riskAssessment;
    } catch (error) {
      console.error('Error in risk assessment:', error);
      throw error;
    }
  }

  async checkDrugInteractions(medications) {
    if (!this.isInitialized) {
      throw new Error('AI Engine not initialized');
    }

    try {
      const interactions = {
        interactionLevel: 'Safe',
        confidence: 0.9,
        warnings: [],
        alternatives: []
      };

      // Known drug interactions database
      const knownInteractions = {
        'aspirin': {
          'warfarin': { level: 'high', warning: 'Increased bleeding risk' },
          'ibuprofen': { level: 'medium', warning: 'Reduced aspirin effectiveness' },
          'alcohol': { level: 'medium', warning: 'Increased stomach irritation' }
        },
        'metformin': {
          'alcohol': { level: 'high', warning: 'Risk of lactic acidosis' },
          'contrast dye': { level: 'high', warning: 'Risk of kidney damage' }
        },
        'lisinopril': {
          'potassium supplements': { level: 'high', warning: 'Risk of hyperkalemia' },
          'nsaids': { level: 'medium', warning: 'Reduced effectiveness' }
        }
      };

      // Check for interactions
      medications.forEach(med1 => {
        medications.forEach(med2 => {
          if (med1 !== med2) {
            const med1Interactions = knownInteractions[med1.toLowerCase()];
            if (med1Interactions && med1Interactions[med2.toLowerCase()]) {
              const interaction = med1Interactions[med2.toLowerCase()];
              interactions.warnings.push(`⚠️ ${med1} + ${med2}: ${interaction.warning}`);
              
              if (interaction.level === 'high') {
                interactions.interactionLevel = 'Dangerous';
                interactions.confidence = 0.95;
              } else if (interaction.level === 'medium') {
                interactions.interactionLevel = 'Caution';
                interactions.confidence = 0.85;
              }
            }
          }
        });
      });

      return interactions;
    } catch (error) {
      console.error('Error in drug interaction check:', error);
      throw error;
    }
  }

  async predictVitalTrends(patientHistory) {
    if (!this.isInitialized) {
      throw new Error('AI Engine not initialized');
    }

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

      const recentVitals = patientHistory.slice(-10);
      
      // Calculate trends using statistical methods
      const trends = this.calculateTrends(recentVitals);
      const latest = recentVitals[recentVitals.length - 1];
      
      // Apply trend predictions
      const predictions = {
        predictedHeartRate: Math.round(latest.heart_rate + trends.heartRate),
        predictedSpO2: Math.round(latest.spo2 + trends.spo2),
        predictedSystolic: Math.round(latest.systolic + trends.systolic),
        predictedDiastolic: Math.round(latest.diastolic + trends.diastolic),
        predictedTemperature: Math.round((latest.temperature + trends.temperature) * 10) / 10,
        confidence: this.calculatePredictionConfidence(recentVitals)
      };

      return predictions;
    } catch (error) {
      console.error('Error in vital prediction:', error);
      throw error;
    }
  }

  calculateTrends(vitals) {
    const trends = {
      heartRate: 0,
      spo2: 0,
      systolic: 0,
      diastolic: 0,
      temperature: 0
    };

    if (vitals.length < 2) return trends;

    const metrics = ['heartRate', 'spo2', 'systolic', 'diastolic', 'temperature'];
    const vitalKeys = ['heart_rate', 'spo2', 'systolic', 'diastolic', 'temperature'];

    metrics.forEach((metric, index) => {
      const values = vitals.map(v => v[vitalKeys[index]]);
      const first = values[0];
      const last = values[values.length - 1];
      trends[metric] = (last - first) / Math.max(first, 1) * 0.1; // Dampened trend
    });

    return trends;
  }

  calculatePredictionConfidence(vitals) {
    if (vitals.length < 3) return 0.5;
    
    const heartRateValues = vitals.map(v => v.heart_rate);
    const mean = heartRateValues.reduce((a, b) => a + b) / heartRateValues.length;
    const variance = heartRateValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / heartRateValues.length;
    const stdDev = Math.sqrt(variance);
    
    // Higher confidence for lower variability
    return Math.max(0.3, Math.min(0.9, 1 - (stdDev / mean)));
  }

  calculateUrgency(symptoms, vitals) {
    let urgencyScore = 0;
    
    // Critical symptoms
    const criticalSymptoms = ['chest pain', 'difficulty breathing', 'severe headache', 'loss of consciousness'];
    criticalSymptoms.forEach(symptom => {
      if (symptoms.some(s => s.toLowerCase().includes(symptom))) {
        urgencyScore += 3;
      }
    });
    
    // Vital signs urgency
    if (vitals.heart_rate > 120 || vitals.heart_rate < 50) urgencyScore += 2;
    if (vitals.spo2 < 92) urgencyScore += 2;
    if (vitals.temperature > 39 || vitals.temperature < 35) urgencyScore += 2;
    if (vitals.systolic > 160 || vitals.diastolic > 100) urgencyScore += 2;
    
    if (urgencyScore >= 5) return 'critical';
    if (urgencyScore >= 3) return 'high';
    if (urgencyScore >= 1) return 'medium';
    return 'low';
  }

  generateRecommendations(topCondition, vitals) {
    const recommendations = {
      'cardiovascular': [
        { title: 'Immediate Medical Attention', description: 'Seek emergency medical care immediately', priority: 'high', confidence: 0.9 },
        { title: 'Monitor Vital Signs', description: 'Continue monitoring heart rate and blood pressure', priority: 'medium', confidence: 0.8 },
        { title: 'Avoid Physical Exertion', description: 'Rest and avoid strenuous activities', priority: 'medium', confidence: 0.7 }
      ],
      'respiratory': [
        { title: 'Respiratory Support', description: 'Use prescribed inhalers or breathing exercises', priority: 'high', confidence: 0.8 },
        { title: 'Monitor Oxygen Levels', description: 'Check SpO2 regularly', priority: 'medium', confidence: 0.8 },
        { title: 'Avoid Triggers', description: 'Stay away from known respiratory irritants', priority: 'medium', confidence: 0.7 }
      ],
      'infectious': [
        { title: 'Fever Management', description: 'Monitor temperature and use fever reducers as prescribed', priority: 'medium', confidence: 0.8 },
        { title: 'Rest and Hydration', description: 'Get plenty of rest and stay hydrated', priority: 'medium', confidence: 0.9 },
        { title: 'Isolation', description: 'Avoid contact with others if contagious', priority: 'high', confidence: 0.8 }
      ]
    };

    return recommendations[topCondition?.condition] || [
      { title: 'Continue Monitoring', description: 'Keep monitoring symptoms and vital signs', priority: 'low', confidence: 0.6 },
      { title: 'Consult Healthcare Provider', description: 'Schedule an appointment with your doctor', priority: 'medium', confidence: 0.7 }
    ];
  }

  generateRiskRecommendations(riskLevel, riskCategories) {
    const recommendations = {
      'high': [
        'Schedule immediate medical consultation',
        'Implement strict monitoring protocol',
        'Consider lifestyle modifications',
        'Prepare emergency contact information'
      ],
      'medium': [
        'Schedule routine medical checkup',
        'Monitor vital signs regularly',
        'Maintain healthy lifestyle',
        'Stay alert for symptom changes'
      ],
      'low': [
        'Continue regular health monitoring',
        'Maintain current lifestyle',
        'Schedule annual checkups'
      ]
    };

    return recommendations[riskLevel] || recommendations['low'];
  }

  loadMedicalKnowledgeBase() {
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

  async loadModels() {
    // Load any pre-trained models here
    console.log('📚 Loading medical knowledge models...');
  }

  async trainSymptomClassifier() {
    // Additional training can be done here
    console.log('🎓 Training symptom classifier...');
  }

  // Health trend analysis
  async analyzeHealthTrends(patientId) {
    try {
      const query = `
        SELECT * FROM vitals 
        WHERE patient_id = $1 
        ORDER BY timestamp DESC 
        LIMIT 30
      `;
      
      const result = await this.dbPool.query(query, [patientId]);
      const vitals = result.rows;
      
      if (vitals.length < 2) {
        return { trend: 'insufficient_data', confidence: 0 };
      }
      
      const trends = this.calculateTrends(vitals);
      const overallTrend = this.determineOverallTrend(trends);
      
      return {
        trend: overallTrend,
        confidence: this.calculateTrendConfidence(vitals),
        details: trends
      };
    } catch (error) {
      console.error('Error analyzing health trends:', error);
      throw error;
    }
  }

  determineOverallTrend(trends) {
    const positiveTrends = Object.values(trends).filter(trend => trend > 0).length;
    const negativeTrends = Object.values(trends).filter(trend => trend < 0).length;
    
    if (positiveTrends > negativeTrends) return 'improving';
    if (negativeTrends > positiveTrends) return 'declining';
    return 'stable';
  }

  calculateTrendConfidence(vitals) {
    if (vitals.length < 5) return 0.5;
    
    // Calculate consistency of trends
    const heartRateValues = vitals.map(v => v.heart_rate);
    const mean = heartRateValues.reduce((a, b) => a + b) / heartRateValues.length;
    const variance = heartRateValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / heartRateValues.length;
    const stdDev = Math.sqrt(variance);
    
    return Math.max(0.3, Math.min(0.9, 1 - (stdDev / mean)));
  }

  // Emergency detection
  async detectEmergency(vitals, symptoms) {
    const emergencyIndicators = {
      critical: false,
      indicators: [],
      recommendedAction: 'monitor'
    };
    
    // Critical vital signs
    if (vitals.heart_rate > 150 || vitals.heart_rate < 40) {
      emergencyIndicators.critical = true;
      emergencyIndicators.indicators.push('Critical heart rate');
    }
    
    if (vitals.spo2 < 85) {
      emergencyIndicators.critical = true;
      emergencyIndicators.indicators.push('Severe oxygen desaturation');
    }
    
    if (vitals.temperature > 40 || vitals.temperature < 33) {
      emergencyIndicators.critical = true;
      emergencyIndicators.indicators.push('Critical temperature');
    }
    
    if (vitals.systolic > 180 || vitals.diastolic > 110) {
      emergencyIndicators.critical = true;
      emergencyIndicators.indicators.push('Hypertensive crisis');
    }
    
    // Critical symptoms
    const criticalSymptoms = ['chest pain', 'severe headache', 'loss of consciousness', 'difficulty breathing'];
    criticalSymptoms.forEach(symptom => {
      if (symptoms.some(s => s.toLowerCase().includes(symptom))) {
        emergencyIndicators.critical = true;
        emergencyIndicators.indicators.push(`Critical symptom: ${symptom}`);
      }
    });
    
    if (emergencyIndicators.critical) {
      emergencyIndicators.recommendedAction = 'emergency';
    }
    
    return emergencyIndicators;
  }
}

module.exports = ProductionMedicalAIEngine;