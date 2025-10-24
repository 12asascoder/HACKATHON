const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

// Configuration
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const SIMULATION_INTERVAL = 5000; // 5 seconds
const PATIENT_COUNT = 4; // Number of patients to simulate

// Patient IDs from database seed
const PATIENT_IDS = [
  '550e8400-e29b-41d4-a716-446655440001', // Rajesh Kumar
  '550e8400-e29b-41d4-a716-446655440002', // Priya Sharma
  '550e8400-e29b-41d4-a716-446655440003', // Amit Singh
  '550e8400-e29b-41d4-a716-446655440004'  // Sunita Devi
];

// Patient names for logging
const PATIENT_NAMES = [
  'Rajesh Kumar',
  'Priya Sharma', 
  'Amit Singh',
  'Sunita Devi'
];

// Normal vital ranges for simulation
const VITAL_RANGES = {
  heart_rate: { min: 60, max: 100 },
  spo2: { min: 95, max: 100 },
  systolic: { min: 110, max: 140 },
  diastolic: { min: 70, max: 90 },
  temperature: { min: 36.0, max: 37.5 }
};

// Alert scenarios for demo
const ALERT_SCENARIOS = [
  { name: 'Normal', heart_rate: { min: 60, max: 100 }, spo2: { min: 95, max: 100 }, temperature: { min: 36.0, max: 37.5 } },
  { name: 'High Heart Rate', heart_rate: { min: 120, max: 140 }, spo2: { min: 95, max: 100 }, temperature: { min: 36.0, max: 37.5 } },
  { name: 'Low SpO2', heart_rate: { min: 60, max: 100 }, spo2: { min: 85, max: 92 }, temperature: { min: 36.0, max: 37.5 } },
  { name: 'Fever', heart_rate: { min: 80, max: 110 }, spo2: { min: 95, max: 100 }, temperature: { min: 38.5, max: 39.5 } },
  { name: 'Critical', heart_rate: { min: 130, max: 150 }, spo2: { min: 85, max: 90 }, temperature: { min: 39.0, max: 40.0 } }
];

class WearableSimulator {
  constructor() {
    this.patients = [];
    this.currentScenario = 0;
    this.scenarioDuration = 30000; // 30 seconds per scenario
    this.lastScenarioChange = Date.now();
    
    this.initializePatients();
    this.startSimulation();
  }

  initializePatients() {
    for (let i = 0; i < PATIENT_COUNT; i++) {
      this.patients.push({
        id: PATIENT_IDS[i],
        name: PATIENT_NAMES[i],
        scenario: 0, // Start with normal
        lastVitals: null
      });
    }
  }

  generateVitals(patient) {
    const scenario = ALERT_SCENARIOS[patient.scenario];
    const now = Date.now();
    
    // Add some randomness to make it more realistic
    const heartRate = this.randomInRange(scenario.heart_rate.min, scenario.heart_rate.max);
    const spo2 = this.randomInRange(scenario.spo2.min, scenario.spo2.max);
    const systolic = this.randomInRange(VITAL_RANGES.systolic.min, VITAL_RANGES.systolic.max);
    const diastolic = this.randomInRange(VITAL_RANGES.diastolic.min, VITAL_RANGES.diastolic.max);
    const temperature = this.randomInRange(scenario.temperature.min, scenario.temperature.max);

    return {
      patient_id: patient.id,
      heart_rate: Math.round(heartRate),
      spo2: Math.round(spo2),
      systolic: Math.round(systolic),
      diastolic: Math.round(diastolic),
      temperature: parseFloat(temperature.toFixed(1))
    };
  }

  randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  async sendVitals(vitals) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/vitals`, vitals);
      console.log(`📊 Sent vitals for ${this.getPatientName(vitals.patient_id)}:`, {
        heart_rate: vitals.heart_rate,
        spo2: vitals.spo2,
        temperature: vitals.temperature
      });
      
      if (response.data.alerts && response.data.alerts.length > 0) {
        console.log(`🚨 ALERT generated for ${this.getPatientName(vitals.patient_id)}:`, 
          response.data.alerts.map(a => a.message).join(', '));
      }
      
      return response.data;
    } catch (error) {
      console.error(`❌ Failed to send vitals for ${this.getPatientName(vitals.patient_id)}:`, error.message);
    }
  }

  getPatientName(patientId) {
    const patient = this.patients.find(p => p.id === patientId);
    return patient ? patient.name : 'Unknown';
  }

  updateScenarios() {
    const now = Date.now();
    if (now - this.lastScenarioChange > this.scenarioDuration) {
      this.currentScenario = (this.currentScenario + 1) % ALERT_SCENARIOS.length;
      this.lastScenarioChange = now;
      
      console.log(`\n🔄 Switching to scenario: ${ALERT_SCENARIOS[this.currentScenario].name}`);
      
      // Update all patients to new scenario
      this.patients.forEach(patient => {
        patient.scenario = this.currentScenario;
      });
    }
  }

  async simulatePatient(patient) {
    const vitals = this.generateVitals(patient);
    patient.lastVitals = vitals;
    await this.sendVitals(vitals);
  }

  async startSimulation() {
    console.log('🏥 Health Monitor Wearable Simulator Started');
    console.log('📱 Simulating', PATIENT_COUNT, 'patients');
    console.log('⏱️  Sending vitals every', SIMULATION_INTERVAL / 1000, 'seconds');
    console.log('🎭 Scenarios will cycle every', this.scenarioDuration / 1000, 'seconds');
    console.log('\n📋 Available scenarios:');
    ALERT_SCENARIOS.forEach((scenario, index) => {
      console.log(`   ${index + 1}. ${scenario.name}`);
    });
    console.log('\n🚀 Starting simulation...\n');

    setInterval(async () => {
      this.updateScenarios();
      
      // Simulate all patients
      for (const patient of this.patients) {
        await this.simulatePatient(patient);
        // Small delay between patients to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }, SIMULATION_INTERVAL);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down simulator...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down simulator...');
  process.exit(0);
});

// Start the simulator
const simulator = new WearableSimulator();
