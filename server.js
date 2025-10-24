const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const winston = require('winston');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3001",
    methods: ["GET", "POST"]
  }
});

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Middleware
app.use(helmet());
app.use(morgan('combined'));
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'client/build')));

// Mock Database (In-Memory)
const mockData = {
  patients: [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Rajesh Kumar',
      age: 38,
      gender: 'male',
      village: 'Village A',
      phone: '+91-9876543210',
      email: 'rajesh@example.com',
      password: 'password123',
      role: 'patient'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'Priya Sharma',
      age: 33,
      gender: 'female',
      village: 'Village B',
      phone: '+91-9876543211',
      email: 'priya@example.com',
      password: 'password123',
      role: 'patient'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'Amit Singh',
      age: 45,
      gender: 'male',
      village: 'Village C',
      phone: '+91-9876543212',
      email: 'amit@example.com',
      password: 'password123',
      role: 'patient'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440004',
      name: 'Sunita Devi',
      age: 31,
      gender: 'female',
      village: 'Village D',
      phone: '+91-9876543213',
      email: 'sunita@example.com',
      password: 'password123',
      role: 'patient'
    }
  ],
  users: [
    {
      id: 'user_001',
      name: 'Dr. Sarah Johnson',
      email: 'doctor@quantumhealth.com',
      password: 'doctor123',
      role: 'doctor',
      specialization: 'General Medicine'
    },
    {
      id: 'user_002',
      name: 'Nurse Maria Garcia',
      email: 'nurse@quantumhealth.com',
      password: 'nurse123',
      role: 'nurse',
      specialization: 'Emergency Care'
    }
  ],
  vitals: {},
  alerts: [],
  healthReports: [],
  sessions: {}
};

// Advanced Medical AI Engine
class AdvancedMedicalAI {
  constructor() {
    this.medicalConditions = {
      'chest pain': { 
        risk: 0.8, 
        conditions: ['myocardial_infarction', 'angina_pectoris', 'muscle_strain', 'pleuritis'],
        urgency: 'high',
        differential_diagnosis: ['Cardiac', 'Pulmonary', 'Musculoskeletal', 'Gastrointestinal']
      },
      'dizziness': { 
        risk: 0.6, 
        conditions: ['hypotension', 'dehydration', 'anxiety_disorder', 'vertigo', 'anemia'],
        urgency: 'medium',
        differential_diagnosis: ['Cardiovascular', 'Neurological', 'Metabolic', 'Psychiatric']
      },
      'fever': { 
        risk: 0.7, 
        conditions: ['bacterial_infection', 'viral_infection', 'inflammatory_response', 'sepsis'],
        urgency: 'medium',
        differential_diagnosis: ['Infectious', 'Inflammatory', 'Malignancy', 'Drug-induced']
      },
      'shortness of breath': { 
        risk: 0.9, 
        conditions: ['asthma', 'pneumonia', 'heart_failure', 'pulmonary_embolism', 'copd'],
        urgency: 'critical',
        differential_diagnosis: ['Cardiac', 'Pulmonary', 'Metabolic', 'Neurological']
      },
      'headache': { 
        risk: 0.4, 
        conditions: ['migraine', 'tension_headache', 'dehydration', 'hypertension', 'meningitis'],
        urgency: 'low',
        differential_diagnosis: ['Primary headache', 'Secondary headache', 'Neurological', 'Systemic']
      },
      'nausea': { 
        risk: 0.5, 
        conditions: ['gastroenteritis', 'migraine', 'anxiety', 'medication_side_effect', 'pregnancy'],
        urgency: 'low',
        differential_diagnosis: ['Gastrointestinal', 'Neurological', 'Metabolic', 'Psychiatric']
      }
    };

    this.vitalThresholds = {
      heart_rate: { normal: [60, 100], warning: [50, 120], critical: [40, 150], emergency: [30, 200] },
      spo2: { normal: [95, 100], warning: [90, 95], critical: [85, 90], emergency: [80, 85] },
      temperature: { normal: [36.1, 37.2], warning: [35, 38.5], critical: [34, 40], emergency: [32, 42] },
      systolic: { normal: [90, 120], warning: [80, 140], critical: [70, 180], emergency: [60, 200] },
      diastolic: { normal: [60, 80], warning: [50, 90], critical: [40, 110], emergency: [30, 120] }
    };

    this.medicalProtocols = {
      'myocardial_infarction': {
        immediate_actions: ['Call emergency services', 'Administer aspirin if not contraindicated', 'Monitor vitals continuously', 'Prepare for cardiac catheterization'],
        medications: ['Aspirin', 'Nitroglycerin', 'Morphine', 'Beta-blockers'],
        monitoring: ['ECG', 'Cardiac enzymes', 'Vital signs', 'Pain assessment'],
        follow_up: ['Cardiology consultation', 'Cardiac rehabilitation', 'Lifestyle modifications']
      },
      'pneumonia': {
        immediate_actions: ['Assess respiratory status', 'Administer oxygen if needed', 'Obtain chest X-ray', 'Collect sputum culture'],
        medications: ['Antibiotics', 'Bronchodilators', 'Antipyretics'],
        monitoring: ['Respiratory rate', 'Oxygen saturation', 'Temperature', 'Chest auscultation'],
        follow_up: ['Antibiotic therapy', 'Respiratory therapy', 'Follow-up imaging']
      },
      'sepsis': {
        immediate_actions: ['Initiate sepsis protocol', 'Obtain blood cultures', 'Administer broad-spectrum antibiotics', 'Fluid resuscitation'],
        medications: ['Antibiotics', 'Vasopressors', 'Corticosteroids'],
        monitoring: ['Lactate levels', 'Vital signs', 'Organ function', 'Response to treatment'],
        follow_up: ['ICU monitoring', 'Source control', 'Antibiotic stewardship']
      }
    };
  }

  analyzeSymptoms(symptoms) {
    const analysis = {
      risk_score: 0,
      urgency_level: 'low',
      recommendations: [],
      predicted_conditions: [],
      differential_diagnosis: [],
      immediate_actions: [],
      medications: [],
      monitoring_required: [],
      follow_up_care: [],
      confidence: 0.85,
      ai_insights: []
    };

    let maxUrgency = 'low';
    const urgencyLevels = { low: 1, medium: 2, high: 3, critical: 4 };

    symptoms.forEach(symptom => {
      const condition = this.medicalConditions[symptom.toLowerCase()];
      if (condition) {
        analysis.risk_score += condition.risk * 25;
        analysis.predicted_conditions.push(...condition.conditions);
        analysis.differential_diagnosis.push(...condition.differential_diagnosis);
        
        if (urgencyLevels[condition.urgency] > urgencyLevels[maxUrgency]) {
          maxUrgency = condition.urgency;
        }
      }
    });

    analysis.urgency_level = maxUrgency;
    analysis.risk_score = Math.min(analysis.risk_score, 100);
    analysis.predicted_conditions = [...new Set(analysis.predicted_conditions)];
    analysis.differential_diagnosis = [...new Set(analysis.differential_diagnosis)];

    // Generate comprehensive medical recommendations
    this.generateMedicalRecommendations(analysis);

    return analysis;
  }

  generateMedicalRecommendations(analysis) {
    const urgency = analysis.urgency_level;
    const riskScore = analysis.risk_score;

    // Immediate actions based on urgency
    if (urgency === 'critical') {
      analysis.immediate_actions = [
        '🚨 IMMEDIATE: Call emergency services (911)',
        'Assess airway, breathing, circulation (ABC)',
        'Administer oxygen if available',
        'Prepare for emergency transport',
        'Notify on-call physician immediately'
      ];
      analysis.recommendations.push('CRITICAL: Immediate emergency medical attention required');
    } else if (urgency === 'high') {
      analysis.immediate_actions = [
        'Contact physician within 30 minutes',
        'Monitor vital signs continuously',
        'Prepare patient for urgent evaluation',
        'Gather medical history and current medications'
      ];
      analysis.recommendations.push('URGENT: Medical evaluation within 2-4 hours');
    } else if (urgency === 'medium') {
      analysis.immediate_actions = [
        'Schedule appointment within 24 hours',
        'Monitor symptoms and document changes',
        'Provide comfort measures',
        'Review medication compliance'
      ];
      analysis.recommendations.push('Schedule medical evaluation within 24 hours');
    } else {
      analysis.immediate_actions = [
        'Continue symptom monitoring',
        'Maintain hydration and rest',
        'Document symptom progression',
        'Follow up if symptoms worsen'
      ];
      analysis.recommendations.push('Continue monitoring, seek care if symptoms worsen');
    }

    // Generate specific medical protocols
    analysis.predicted_conditions.forEach(condition => {
      const protocol = this.medicalProtocols[condition];
      if (protocol) {
        analysis.medications.push(...protocol.medications);
        analysis.monitoring_required.push(...protocol.monitoring);
        analysis.follow_up_care.push(...protocol.follow_up);
      }
    });

    // AI Clinical Insights
    analysis.ai_insights = this.generateClinicalInsights(analysis);
  }

  generateClinicalInsights(analysis) {
    const insights = [];
    
    if (analysis.predicted_conditions.includes('myocardial_infarction')) {
      insights.push('⚠️ Cardiac risk factors present - consider ECG and cardiac enzymes');
      insights.push('💊 Consider aspirin therapy if not contraindicated');
    }
    
    if (analysis.predicted_conditions.includes('pneumonia')) {
      insights.push('🫁 Respiratory assessment indicated - consider chest imaging');
      insights.push('🦠 Antibiotic therapy may be required based on clinical presentation');
    }
    
    if (analysis.predicted_conditions.includes('sepsis')) {
      insights.push('🚨 Sepsis protocol activation recommended');
      insights.push('💉 Blood cultures and broad-spectrum antibiotics indicated');
    }

    if (analysis.urgency_level === 'critical') {
      insights.push('⚡ Time-sensitive condition - rapid intervention required');
    }

    return insights;
  }

  assessVitalRisk(vitals) {
    let riskScore = 0;
    const alerts = [];
    const urgencyLevels = { normal: 1, warning: 2, critical: 3, emergency: 4 };
    let maxUrgency = 'normal';

    Object.keys(vitals).forEach(vital => {
      const value = vitals[vital];
      const thresholds = this.vitalThresholds[vital];
      
      if (thresholds) {
        let urgency = 'normal';
        
        if (value < thresholds.emergency[0] || value > thresholds.emergency[1]) {
          urgency = 'emergency';
          riskScore += 40;
          alerts.push(`🚨 EMERGENCY ${vital}: ${value} - Immediate intervention required`);
        } else if (value < thresholds.critical[0] || value > thresholds.critical[1]) {
          urgency = 'critical';
          riskScore += 30;
          alerts.push(`⚠️ Critical ${vital}: ${value} - Urgent medical attention needed`);
        } else if (value < thresholds.warning[0] || value > thresholds.warning[1]) {
          urgency = 'warning';
          riskScore += 15;
          alerts.push(`⚠️ Warning ${vital}: ${value} - Monitor closely`);
        }

        if (urgencyLevels[urgency] > urgencyLevels[maxUrgency]) {
          maxUrgency = urgency;
        }
      }
    });

    return { 
      riskScore: Math.min(riskScore, 100), 
      alerts, 
      urgencyLevel: maxUrgency,
      recommendations: this.generateVitalRecommendations(maxUrgency, alerts)
    };
  }

  generateVitalRecommendations(urgencyLevel, alerts) {
    const recommendations = [];
    
    if (urgencyLevel === 'emergency') {
      recommendations.push('🚨 EMERGENCY PROTOCOL ACTIVATED');
      recommendations.push('Call emergency services immediately');
      recommendations.push('Prepare for emergency transport');
      recommendations.push('Notify attending physician STAT');
    } else if (urgencyLevel === 'critical') {
      recommendations.push('⚠️ CRITICAL CARE REQUIRED');
      recommendations.push('Contact physician within 15 minutes');
      recommendations.push('Prepare for urgent evaluation');
      recommendations.push('Continuous monitoring indicated');
    } else if (urgencyLevel === 'warning') {
      recommendations.push('Monitor patient closely');
      recommendations.push('Notify physician within 1 hour');
      recommendations.push('Document all changes');
    } else {
      recommendations.push('Continue routine monitoring');
      recommendations.push('Document baseline vitals');
    }

    return recommendations;
  }

  generateMedicalGraph(patientId, graphType, vitals) {
    const graphs = {
      vital_trends: {
        type: 'line',
        title: 'Vital Signs Trends',
        description: 'Historical vital signs over time',
        data: vitals.map(v => ({
          timestamp: v.timestamp,
          heart_rate: v.heart_rate,
          spo2: v.spo2,
          temperature: v.temperature
        }))
      },
      risk_assessment: {
        type: 'bar',
        title: 'Risk Assessment',
        description: 'Current health risk levels',
        data: [
          { metric: 'Heart Rate', risk: this.assessVitalRisk({ heart_rate: vitals[0]?.heart_rate || 0 }).riskScore },
          { metric: 'SpO2', risk: this.assessVitalRisk({ spo2: vitals[0]?.spo2 || 0 }).riskScore },
          { metric: 'Temperature', risk: this.assessVitalRisk({ temperature: vitals[0]?.temperature || 0 }).riskScore }
        ]
      },
      medication_compliance: {
        type: 'pie',
        title: 'Medication Compliance',
        description: 'Patient medication adherence',
        data: [
          { label: 'Taken', value: 85 },
          { label: 'Missed', value: 15 }
        ]
      }
    };

    return graphs[graphType] || graphs.vital_trends;
  }
}

const ai = new AdvancedMedicalAI();

// Self-contained Voice Processing
class SelfContainedVoiceProcessor {
  constructor() {
    this.emotions = ['neutral', 'happy', 'sad', 'angry', 'anxious', 'calm'];
    this.healthKeywords = {
      'pain': ['chest', 'head', 'back', 'stomach'],
      'symptoms': ['dizzy', 'nausea', 'fever', 'cough', 'breathless'],
      'medications': ['medicine', 'pill', 'tablet', 'injection']
    };
  }

  processVoiceText(text) {
    const analysis = {
      text: text,
      emotion: this.detectEmotion(text),
      confidence: 0.85,
      health_indicators: this.extractHealthIndicators(text)
    };

    return analysis;
  }

  detectEmotion(text) {
    const emotionKeywords = {
      'anxious': ['worried', 'anxious', 'nervous', 'scared'],
      'sad': ['sad', 'depressed', 'down', 'unhappy'],
      'angry': ['angry', 'mad', 'frustrated', 'irritated'],
      'happy': ['happy', 'good', 'fine', 'better'],
      'calm': ['calm', 'relaxed', 'peaceful', 'okay']
    };

    const lowerText = text.toLowerCase();
    for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        return emotion;
      }
    }
    return 'neutral';
  }

  extractHealthIndicators(text) {
    const indicators = [];
    const lowerText = text.toLowerCase();

    Object.keys(this.healthKeywords).forEach(category => {
      this.healthKeywords[category].forEach(keyword => {
        if (lowerText.includes(keyword)) {
          indicators.push(`${category}_${keyword}`);
        }
      });
    });

    return indicators.length > 0 ? indicators : ['general_health'];
  }
}

const voiceProcessor = new SelfContainedVoiceProcessor();

// Self-contained Chatbot
class SelfContainedChatbot {
  constructor() {
    this.responses = {
      greeting: [
        "Hello! I'm your AI health assistant. How are you feeling today?",
        "Hi there! I'm here to help with your health concerns. What symptoms are you experiencing?",
        "Welcome! I can help assess your symptoms and provide health guidance."
      ],
      symptoms: {
        'chest pain': "Chest pain can be serious. Are you also experiencing shortness of breath or dizziness?",
        'fever': "A fever indicates your body is fighting an infection. How high is your temperature?",
        'dizziness': "Dizziness can have many causes. Are you feeling lightheaded or experiencing vertigo?",
        'headache': "Headaches can be caused by stress, dehydration, or other factors. How severe is the pain?"
      },
      escalation: [
        "Based on your symptoms, I recommend seeking immediate medical attention.",
        "Your symptoms suggest you should contact a healthcare provider soon.",
        "Please monitor your symptoms and contact a doctor if they worsen."
      ]
    };
  }

  processMessage(message, patientId, sessionId) {
    const lowerMessage = message.toLowerCase();
    
    // Greeting detection
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return {
        text: this.responses.greeting[Math.floor(Math.random() * this.responses.greeting.length)],
        options: ['I have symptoms', 'I feel fine', 'I need help']
      };
    }

    // Symptom detection
    for (const [symptom, response] of Object.entries(this.responses.symptoms)) {
      if (lowerMessage.includes(symptom)) {
        return {
          text: response,
          options: ['Yes', 'No', 'Not sure']
        };
      }
    }

    // Default response
    return {
      text: "I understand you're concerned about your health. Can you describe your symptoms in more detail?",
      options: ['Chest pain', 'Fever', 'Dizziness', 'Other symptoms']
    };
  }
}

const chatbot = new SelfContainedChatbot();

// Threshold checking function
function checkThresholds(vitals) {
  const alerts = [];
  
  if (vitals.heart_rate > 120) alerts.push('High heart rate detected: ' + vitals.heart_rate + ' bpm');
  if (vitals.heart_rate < 60) alerts.push('Low heart rate detected: ' + vitals.heart_rate + ' bpm');
  if (vitals.spo2 < 92) alerts.push('Low oxygen saturation: ' + vitals.spo2 + '%');
  if (vitals.temperature > 38.5) alerts.push('Fever detected: ' + vitals.temperature + '°C');
  if (vitals.temperature < 35) alerts.push('Low body temperature: ' + vitals.temperature + '°C');
  if (vitals.systolic > 140) alerts.push('High blood pressure: ' + vitals.systolic + '/' + vitals.diastolic);
  if (vitals.systolic < 90) alerts.push('Low blood pressure: ' + vitals.systolic + '/' + vitals.diastolic);
  
  return alerts;
}

// Simple authentication middleware
const authenticateUser = (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  // Simple token validation (in production, use JWT)
  const userId = token.replace('Bearer ', '');
  const user = mockData.users.find(u => u.id === userId) || 
               mockData.patients.find(p => p.id === userId);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  req.user = user;
  next();
};

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      database: 'mock',
      websocket: 'active',
      ai: 'simulated',
      authentication: 'active'
    }
  });
});

// Authentication Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, age, gender, phone, village } = req.body;
    
    // Check if user already exists
    const existingUser = mockData.patients.find(p => p.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    const newPatient = {
      id: Date.now().toString(),
      name,
      email,
      password, // In production, hash this
      age,
      gender,
      phone,
      village,
      role: 'patient',
      createdAt: new Date().toISOString()
    };
    
    mockData.patients.push(newPatient);
    
    res.json({
      success: true,
      user: {
        id: newPatient.id,
        name: newPatient.name,
        email: newPatient.email,
        role: newPatient.role
      },
      token: newPatient.id // Simple token
    });
  } catch (error) {
    logger.error('Error registering user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check patients
    let user = mockData.patients.find(p => p.email === email && p.password === password);
    
    // Check staff users
    if (!user) {
      user = mockData.users.find(u => u.email === email && u.password === password);
    }
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialization: user.specialization
      },
      token: user.id // Simple token
    });
  } catch (error) {
    logger.error('Error logging in:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/auth/me', authenticateUser, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      specialization: req.user.specialization
    }
  });
});

app.get('/api/patients', async (req, res) => {
  try {
    res.json(mockData.patients);
  } catch (error) {
    logger.error('Error fetching patients:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/vitals/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const vitals = mockData.vitals[patientId] || [];
    res.json(vitals);
  } catch (error) {
    logger.error('Error fetching vitals:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/vitals', async (req, res) => {
  try {
    const { patient_id, heart_rate, spo2, systolic, diastolic, temperature } = req.body;
    
    const vital = {
      id: Date.now(),
      patient_id,
      timestamp: new Date().toISOString(),
      heart_rate,
      spo2,
      systolic,
      diastolic,
      temperature
    };

    // Store in mock data
    if (!mockData.vitals[patient_id]) {
      mockData.vitals[patient_id] = [];
    }
    mockData.vitals[patient_id].unshift(vital);
    mockData.vitals[patient_id] = mockData.vitals[patient_id].slice(0, 100);

    // Advanced AI analysis of vitals
    const vitalAnalysis = ai.assessVitalRisk(vital);
    const patient = mockData.patients.find(p => p.id === patient_id);
    
    // Enhanced alert system with AI recommendations
    if (vitalAnalysis.alerts.length > 0) {
      const alert = {
        id: Date.now().toString(),
        patient_id,
        patient_name: patient?.name || 'Unknown Patient',
        timestamp: new Date().toISOString(),
        type: 'vital_anomaly',
        severity: vitalAnalysis.urgencyLevel,
        message: vitalAnalysis.alerts.join('; '),
        ai_recommendations: vitalAnalysis.recommendations,
        risk_score: vitalAnalysis.riskScore,
        acknowledged: false,
        ai_insights: ai.generateClinicalInsights({ urgency_level: vitalAnalysis.urgencyLevel, predicted_conditions: [] })
      };
      
      mockData.alerts.unshift(alert);
      mockData.alerts = mockData.alerts.slice(0, 50);
      
      // Real-time notification to all medical staff
      io.emit('alert', alert);
      io.emit('doctor_notification', {
        type: 'vital_alert',
        patient: patient,
        alert: alert,
        timestamp: new Date().toISOString()
      });
      
      logger.warn(`🚨 MEDICAL ALERT: ${vitalAnalysis.urgencyLevel.toUpperCase()} - Patient ${patient?.name} (${patient_id}): ${vitalAnalysis.alerts.join('; ')}`);
    }

    // Emit enhanced vital data with AI analysis
    io.emit('vital', { ...vital, ai_analysis: vitalAnalysis });
    
    res.json({ 
      success: true, 
      vital,
      ai_analysis: vitalAnalysis,
      patient_name: patient?.name 
    });
  } catch (error) {
    logger.error('Error saving vitals:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/alerts', async (req, res) => {
  try {
    res.json(mockData.alerts);
  } catch (error) {
    logger.error('Error fetching alerts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/alerts/:id/acknowledge', async (req, res) => {
  try {
    const { id } = req.params;
    const alert = mockData.alerts.find(a => a.id == id);
    if (alert) {
      alert.acknowledged = true;
      res.json(alert);
    } else {
      res.status(404).json({ error: 'Alert not found' });
    }
  } catch (error) {
    logger.error('Error acknowledging alert:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// AI-Powered API Endpoints (Self-contained)
app.get('/api/ai/insights/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const vitals = mockData.vitals[patientId] || [];

    if (vitals.length === 0) {
      return res.json({
        risk_score: 0,
        recommendations: ['No recent vital data available'],
        predicted_conditions: [],
        confidence: 0.5
      });
    }

    const latestVitals = vitals[0];
    const riskAssessment = ai.assessVitalRisk(latestVitals);
    
    const insights = {
      risk_score: riskAssessment.riskScore,
      recommendations: riskAssessment.riskScore > 50 ? 
        ['Seek immediate medical attention', 'Monitor symptoms closely'] :
        ['Continue regular monitoring', 'Maintain healthy lifestyle'],
      predicted_conditions: riskAssessment.riskScore > 70 ? 
        ['cardiovascular_risk', 'respiratory_concern'] : 
        ['stable_condition'],
      confidence: 0.85
    };

    res.json(insights);
  } catch (error) {
    logger.error('Error generating AI insights:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/ai/symptom-analysis', async (req, res) => {
  try {
    const { symptoms } = req.body;
    const analysis = ai.analyzeSymptoms(symptoms);
    res.json(analysis);
  } catch (error) {
    logger.error('Error analyzing symptoms:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/voice/process', async (req, res) => {
  try {
    const { text } = req.body;
    const analysis = voiceProcessor.processVoiceText(text);
    res.json(analysis);
  } catch (error) {
    logger.error('Error processing voice:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/medical/graphs/:patientId/:graphType', async (req, res) => {
  try {
    const { patientId, graphType } = req.params;
    const vitals = mockData.vitals[patientId] || [];

    const graph = ai.generateMedicalGraph(patientId, graphType, vitals);
    res.json(graph);
  } catch (error) {
    logger.error('Error generating medical graph:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Enhanced chatbot endpoint
app.post('/api/bot/message', async (req, res) => {
  try {
    const { patient_id, message, session_id } = req.body;
    const response = chatbot.processMessage(message, patient_id, session_id);
    res.json(response);
  } catch (error) {
    logger.error('Error processing bot message:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Telemedicine endpoints (Self-contained)
app.post('/api/telemedicine/session', async (req, res) => {
  try {
    const { patient_id, doctor_id, session_type } = req.body;
    const session = {
      id: Date.now().toString(),
      patient_id,
      doctor_id,
      session_type,
      status: 'active',
      start_time: new Date().toISOString(),
      end_time: null
    };
    
    res.json(session);
  } catch (error) {
    logger.error('Error creating telemedicine session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/telemedicine/sessions/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    // Return mock sessions for demo
    const sessions = [
      {
        id: '1',
        patient_id: patientId,
        doctor_id: 'doc_1',
        session_type: 'video',
        status: 'completed',
        start_time: new Date(Date.now() - 86400000).toISOString(),
        end_time: new Date(Date.now() - 86400000 + 1800000).toISOString()
      }
    ];
    
    res.json(sessions);
  } catch (error) {
    logger.error('Error fetching telemedicine sessions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Patient-specific endpoints
app.post('/api/patient/health-report', authenticateUser, async (req, res) => {
  try {
    const { symptoms, description, severity, duration } = req.body;
    
    const healthReport = {
      id: Date.now().toString(),
      patient_id: req.user.id,
      patient_name: req.user.name,
      symptoms: symptoms || [],
      description: description || '',
      severity: severity || 'medium',
      duration: duration || '',
      status: 'pending',
      created_at: new Date().toISOString(),
      ai_analysis: ai.analyzeSymptoms(symptoms || [])
    };
    
    mockData.healthReports.push(healthReport);
    
        // Generate comprehensive alert for medical staff with AI analysis
        const alert = {
          id: Date.now().toString(),
          patient_id: req.user.id,
          patient_name: req.user.name,
          timestamp: new Date().toISOString(),
          type: 'health_report',
          severity: healthReport.ai_analysis.urgency_level || severity || 'medium',
          message: `New health report from ${req.user.name}: ${description}`,
          ai_recommendations: healthReport.ai_analysis.recommendations,
          ai_insights: healthReport.ai_analysis.ai_insights,
          risk_score: healthReport.ai_analysis.risk_score,
          predicted_conditions: healthReport.ai_analysis.predicted_conditions,
          immediate_actions: healthReport.ai_analysis.immediate_actions,
          acknowledged: false
        };

        mockData.alerts.unshift(alert);
        
        // Real-time notification to all medical staff
        io.emit('alert', alert);
        io.emit('doctor_notification', {
          type: 'health_report',
          patient: req.user,
          alert: alert,
          health_report: healthReport,
          timestamp: new Date().toISOString()
        });
    
    res.json({
      success: true,
      report: healthReport
    });
  } catch (error) {
    logger.error('Error creating health report:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/patient/my-reports', authenticateUser, async (req, res) => {
  try {
    const reports = mockData.healthReports.filter(r => r.patient_id === req.user.id);
    res.json(reports);
  } catch (error) {
    logger.error('Error fetching patient reports:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/patient/my-vitals', authenticateUser, async (req, res) => {
  try {
    const vitals = mockData.vitals[req.user.id] || [];
    res.json(vitals);
  } catch (error) {
    logger.error('Error fetching patient vitals:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/patient/profile', authenticateUser, async (req, res) => {
  try {
    const profile = {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      age: req.user.age,
      gender: req.user.gender,
      phone: req.user.phone,
      village: req.user.village,
      role: req.user.role
    };
    res.json(profile);
  } catch (error) {
    logger.error('Error fetching patient profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/patient/profile', authenticateUser, async (req, res) => {
  try {
    const { name, age, gender, phone, village } = req.body;
    
    // Update patient data
    const patientIndex = mockData.patients.findIndex(p => p.id === req.user.id);
    if (patientIndex !== -1) {
      mockData.patients[patientIndex] = {
        ...mockData.patients[patientIndex],
        name: name || mockData.patients[patientIndex].name,
        age: age || mockData.patients[patientIndex].age,
        gender: gender || mockData.patients[patientIndex].gender,
        phone: phone || mockData.patients[patientIndex].phone,
        village: village || mockData.patients[patientIndex].village
      };
    }
    
    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    logger.error('Error updating patient profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Staff endpoints
app.get('/api/staff/health-reports', authenticateUser, async (req, res) => {
  try {
    if (req.user.role !== 'doctor' && req.user.role !== 'nurse') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(mockData.healthReports);
  } catch (error) {
    logger.error('Error fetching health reports:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/staff/health-reports/:reportId', authenticateUser, async (req, res) => {
  try {
    if (req.user.role !== 'doctor' && req.user.role !== 'nurse') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const { reportId } = req.params;
    const { status, response, prescription } = req.body;
    
    const reportIndex = mockData.healthReports.findIndex(r => r.id === reportId);
    if (reportIndex !== -1) {
      mockData.healthReports[reportIndex] = {
        ...mockData.healthReports[reportIndex],
        status: status || mockData.healthReports[reportIndex].status,
        response: response || mockData.healthReports[reportIndex].response,
        prescription: prescription || mockData.healthReports[reportIndex].prescription,
        reviewed_by: req.user.name,
        reviewed_at: new Date().toISOString()
      };
    }
    
    res.json({
      success: true,
      message: 'Report updated successfully'
    });
  } catch (error) {
    logger.error('Error updating health report:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  logger.info('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    logger.info('Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  logger.info(`🚀 Quantum Health Platform server running on port ${PORT}`);
  logger.info(`📊 Dashboard: http://localhost:${PORT}`);
  logger.info(`🔗 API: http://localhost:${PORT}/api/health`);
  logger.info(`💾 Database: Mock (No external dependencies)`);
});

module.exports = app;