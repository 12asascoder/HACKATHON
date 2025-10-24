// Simplified Health Monitor Server for Quick Startup
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3001",
    methods: ["GET", "POST"]
  }
});

// Database connection with fallback
let pool;
try {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/health_monitor',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });
} catch (error) {
  console.warn('⚠️ Database connection failed, using in-memory storage:', error.message);
  pool = null;
}

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'client/build')));

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// In-memory storage for demo
let patients = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Rajesh Kumar',
    age: 38,
    gender: 'male',
    village: 'Village A',
    phone: '+91-9876543210'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Priya Sharma',
    age: 33,
    gender: 'female',
    village: 'Village B',
    phone: '+91-9876543211'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    name: 'Amit Singh',
    age: 45,
    gender: 'male',
    village: 'Village C',
    phone: '+91-9876543212'
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440004',
    name: 'Sunita Devi',
    age: 31,
    gender: 'female',
    village: 'Village D',
    phone: '+91-9876543213'
  }
];

let vitals = {};
let alerts = [];

// Initialize with sample data
patients.forEach(patient => {
  vitals[patient.id] = [
    {
      id: Date.now() + Math.random(),
      patient_id: patient.id,
      timestamp: new Date().toISOString(),
      heart_rate: Math.floor(Math.random() * 40) + 60,
      spo2: Math.floor(Math.random() * 10) + 90,
      systolic: Math.floor(Math.random() * 30) + 110,
      diastolic: Math.floor(Math.random() * 20) + 70,
      temperature: (36 + Math.random() * 2).toFixed(1)
    }
  ];
});

// Alert threshold checking function
function checkThresholds(vitals) {
  const alerts = [];
  const { heart_rate, spo2, systolic, diastolic, temperature } = vitals;

  if (heart_rate > 120) {
    alerts.push({
      id: Date.now() + Math.random(),
      patient_id: vitals.patient_id,
      timestamp: new Date().toISOString(),
      type: 'heart_rate_high',
      severity: 'high',
      message: `High heart rate detected: ${heart_rate} bpm`,
      acknowledged: false
    });
  }

  if (spo2 < 92) {
    alerts.push({
      id: Date.now() + Math.random(),
      patient_id: vitals.patient_id,
      timestamp: new Date().toISOString(),
      type: 'spo2_low',
      severity: 'critical',
      message: `Low oxygen saturation: ${spo2}%`,
      acknowledged: false
    });
  }

  if (temperature > 38.5) {
    alerts.push({
      id: Date.now() + Math.random(),
      patient_id: vitals.patient_id,
      timestamp: new Date().toISOString(),
      type: 'fever',
      severity: 'high',
      message: `Fever detected: ${temperature}°C`,
      acknowledged: false
    });
  }

  return alerts;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    services: {
      database: pool ? 'connected' : 'in-memory',
      websocket: 'active',
      ai: 'simulated'
    }
  });
});

// Get patients endpoint
app.get('/api/patients', (req, res) => {
  res.json(patients);
});

// Get vitals endpoint
app.get('/api/vitals/:patientId', (req, res) => {
  const { patientId } = req.params;
  res.json(vitals[patientId] || []);
});

// Post vitals endpoint
app.post('/api/vitals', (req, res) => {
  const { patient_id, heart_rate, spo2, systolic, diastolic, temperature } = req.body;
  
  const vital = {
    id: Date.now() + Math.random(),
    patient_id,
    timestamp: new Date().toISOString(),
    heart_rate,
    spo2,
    systolic,
    diastolic,
    temperature
  };

  if (!vitals[patient_id]) {
    vitals[patient_id] = [];
  }
  
  vitals[patient_id].unshift(vital);
  
  // Keep only last 100 vitals per patient
  if (vitals[patient_id].length > 100) {
    vitals[patient_id] = vitals[patient_id].slice(0, 100);
  }

  // Check for alerts
  const newAlerts = checkThresholds(vital);
  alerts.unshift(...newAlerts);
  
  // Keep only last 50 alerts
  if (alerts.length > 50) {
    alerts = alerts.slice(0, 50);
  }

  // Emit to connected clients
  io.emit('vital', vital);
  newAlerts.forEach(alert => io.emit('alert', alert));

  res.json({ success: true, vital, alerts: newAlerts });
});

// Get alerts endpoint
app.get('/api/alerts', (req, res) => {
  res.json(alerts);
});

// Acknowledge alert endpoint
app.put('/api/alerts/:alertId/acknowledge', (req, res) => {
  const { alertId } = req.params;
  const alert = alerts.find(a => a.id == alertId);
  
  if (alert) {
    alert.acknowledged = true;
    io.emit('alert_acknowledged', alert);
    res.json({ success: true, alert });
  } else {
    res.status(404).json({ error: 'Alert not found' });
  }
});

// AI Insights endpoint (simulated)
app.get('/api/ai/insights/:patientId', (req, res) => {
  const { patientId } = req.params;
  const patientVitals = vitals[patientId] || [];
  
  const insights = {
    riskPredictions: {
      cardiovascular: Math.random() * 0.8,
      respiratory: Math.random() * 0.6,
      infectious: Math.random() * 0.4,
      metabolic: Math.random() * 0.5,
      neurological: Math.random() * 0.3
    },
    recommendations: [
      {
        title: 'Continue Regular Monitoring',
        description: 'Keep tracking your vital signs daily',
        priority: 'medium',
        confidence: 0.8
      },
      {
        title: 'Maintain Healthy Lifestyle',
        description: 'Continue with your current diet and exercise routine',
        priority: 'low',
        confidence: 0.9
      }
    ],
    healthTrends: {
      trend: 'stable',
      confidence: 0.7
    },
    generatedAt: new Date().toISOString()
  };

  res.json(insights);
});

// Medical Report endpoint (simulated)
app.get('/api/medical/report/:patientId', (req, res) => {
  const { patientId } = req.params;
  const patient = patients.find(p => p.id === patientId);
  const patientVitals = vitals[patientId] || [];
  
  const report = {
    patientInfo: patient,
    executiveSummary: `Patient ${patient?.name} shows stable vital signs with no critical alerts. Continue regular monitoring.`,
    vitalSignsAnalysis: `Latest vital signs are within normal ranges. Heart rate: ${patientVitals[0]?.heart_rate || 'N/A'} bpm, SpO2: ${patientVitals[0]?.spo2 || 'N/A'}%, Temperature: ${patientVitals[0]?.temperature || 'N/A'}°C.`,
    recommendations: [
      'Continue current medication regimen',
      'Schedule routine follow-up appointment',
      'Maintain healthy lifestyle habits',
      'Monitor vital signs regularly'
    ],
    generatedAt: new Date().toISOString()
  };

  res.json(report);
});

// Voice processing endpoint (simulated)
app.post('/api/voice/process', upload.single('audio'), (req, res) => {
  const analysis = {
    transcription: "I'm feeling some chest pain and shortness of breath",
    emotionalState: {
      sentiment: 'negative',
      score: -0.3,
      indicators: {
        stress: 0.7,
        anxiety: 0.8,
        pain: 0.9,
        fatigue: 0.4,
        confusion: 0.2
      },
      overallState: 'distressed'
    },
    symptoms: [
      { symptom: 'chest pain', category: 'cardiovascular', confidence: 0.9 },
      { symptom: 'shortness of breath', category: 'respiratory', confidence: 0.8 }
    ],
    urgency: 'high',
    response: "I understand you're experiencing chest pain and shortness of breath. This sounds serious. Please seek immediate medical attention or call emergency services.",
    confidence: 0.85,
    processedAt: new Date().toISOString()
  };

  res.json(analysis);
});

// Bot message endpoint (simulated)
app.post('/api/bot/message', (req, res) => {
  const { message, sessionId } = req.body;
  
  let response = {
    text: "I understand you're concerned about your health. How can I help you today?",
    options: [
      { text: "Check My Vitals", action: "check_vitals" },
      { text: "Schedule Appointment", action: "schedule" },
      { text: "Ask About Symptoms", action: "symptoms" }
    ],
    urgency: 'low',
    recommendations: []
  };

  if (message.toLowerCase().includes('pain') || message.toLowerCase().includes('chest')) {
    response.text = "I've detected symptoms that may require attention. Please describe your symptoms in more detail.";
    response.urgency = 'medium';
    response.options = [
      { text: "Describe Symptoms", action: "describe_symptoms" },
      { text: "Contact Doctor", action: "contact_doctor" }
    ];
  }

  res.json(response);
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('join_patient', (patientId) => {
    socket.join(`patient_${patientId}`);
    console.log(`Client ${socket.id} joined patient room: ${patientId}`);
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Health Monitor Platform server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Frontend: http://localhost:3001`);
  console.log(`🔧 Backend API: http://localhost:3000`);
  console.log(`📡 WebSocket: ws://localhost:3000`);
  console.log(`✅ Platform is ready for demo!`);
});
