// Type definitions for the Health Monitor Platform

export interface Patient {
  id: string;
  name: string;
  phone?: string;
  village?: string;
  age?: number;
  gender?: string;
  emergency_contact?: string;
  healthworker_phone?: string;
  created_at: string;
  updated_at: string;
}

export interface Vital {
  id: number;
  patient_id: string;
  timestamp: string;
  heart_rate: number;
  spo2: number;
  systolic: number;
  diastolic: number;
  temperature: number;
  created_at: string;
}

export interface Alert {
  id: number;
  patient_id: string;
  timestamp: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  acknowledged: boolean;
  acknowledged_by?: string;
  acknowledged_at?: string;
  created_at: string;
  patient_name?: string;
}

export interface BotResponse {
  text: string;
  options: string[];
  nextState: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  options?: string[];
}

// AI and Medical Analytics Types
export interface AIInsights {
  vitalTrends: {
    trends: {
      heartRate: number;
      spo2: number;
      temperature: number;
      bloodPressure: number;
    };
    summary: string;
    recommendations: string[];
  };
  riskPredictions: {
    cardiovascular: number;
    respiratory: number;
    infectious: number;
    metabolic: number;
    neurological: number;
  };
  medicationOptimization: {
    currentMedications: Medication[];
    suggestedAdjustments: MedicationAdjustment[];
    interactions: DrugInteraction[];
  };
  lifestyleRecommendations: {
    diet: string[];
    exercise: string[];
    sleep: string[];
    stress: string[];
  };
  emergencyPredictions: {
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    timeToRisk: string;
    preventiveMeasures: string[];
  };
  recommendations: AIRecommendation[];
}

export interface AIRecommendation {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  category: string;
  actionable: boolean;
}

export interface MedicalReport {
  patient: {
    id: string;
    name: string;
    age: number;
    gender: string;
    village: string;
  };
  executiveSummary: string;
  vitalSignsAnalysis: string;
  alertSummary: string;
  medicationReview: string;
  aiInsights: AIInsights;
  recommendations: string[];
  riskAssessment: RiskAssessment;
  graphs: {
    vitalTrends: ChartData;
    riskAssessment: ChartData;
    medicationCompliance: ChartData;
  };
}

export interface RiskAssessment {
  overallRisk: number;
  riskFactors: RiskFactor[];
  timeToRisk: string;
  interventions: string[];
}

export interface RiskFactor {
  name: string;
  value: number;
  impact: 'low' | 'medium' | 'high';
  category: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  complianceRate: number;
  sideEffects: string[];
  interactions: string[];
}

export interface MedicationAdjustment {
  medication: string;
  currentDosage: string;
  suggestedDosage: string;
  reason: string;
  monitoringRequired: string[];
}

export interface DrugInteraction {
  medications: string[];
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  recommendations: string[];
}

export interface ChartData {
  type: string;
  title: string;
  data: any;
  options: any;
}

export interface VoiceAnalysis {
  transcription: string;
  analysis: {
    medicalTerms: string[];
    symptoms: Symptom[];
    urgency: 'low' | 'medium' | 'high' | 'critical';
    recommendations: string[];
    confidence: number;
  };
  response: string;
  audioResponse?: {
    audioBuffer: Buffer;
    duration: number;
    format: string;
  };
}

export interface Symptom {
  symptom: string;
  severity: 'mild' | 'moderate' | 'severe';
  category: string;
  duration?: string;
  frequency?: string;
}

export interface MedicalGraph {
  id: string;
  type: 'line' | 'bar' | 'pie' | 'radar' | 'scatter';
  title: string;
  data: any;
  options: any;
  patientId: string;
  createdAt: string;
}

export interface TelemedicineSession {
  id: string;
  patientId: string;
  doctorId: string;
  startTime: string;
  endTime?: string;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  notes: string;
  recordings: string[];
  prescriptions: Prescription[];
}

export interface Prescription {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  doctorId: string;
  createdAt: string;
}

export interface MedicalKnowledge {
  conditions: Record<string, Condition>;
  medications: Record<string, MedicationInfo>;
  symptoms: Record<string, SymptomInfo>;
  procedures: Record<string, Procedure>;
  guidelines: Record<string, Guideline>;
}

export interface Condition {
  symptoms: string[];
  vitals: Record<string, { min: number; max: number }>;
  treatments: string[];
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

export interface MedicationInfo {
  interactions: string[];
  sideEffects: string[];
  contraindications: string[];
  dosage: string;
  frequency: string;
}

export interface SymptomInfo {
  severity: 'mild' | 'moderate' | 'severe';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  category: string;
}

export interface Procedure {
  duration: string;
  equipment: string[];
  staff: string;
  requirements: string[];
}

export interface Guideline {
  threshold: number;
  action: string;
  follow_up: string;
  monitoring: string[];
}
