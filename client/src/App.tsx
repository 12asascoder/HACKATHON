import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import io from 'socket.io-client';
import './App.css';
// Chart.js will be loaded dynamically when needed

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

// --- Type Definitions ---
interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  village: string;
  phone: string;
  email: string;
  role: 'patient';
}

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: 'doctor' | 'nurse';
  specialization: string;
}

type User = Patient | StaffUser;

interface Vital {
  id: number;
  patient_id: string;
  timestamp: string;
  heart_rate: number;
  spo2: number;
  systolic: number;
  diastolic: number;
  temperature: number;
  ai_analysis?: AIAnalysis;
}

interface Alert {
  id: string;
  patient_id: string;
  patient_name?: string;
  timestamp: string;
  type: string;
  severity: string;
  message: string;
  acknowledged: boolean;
  ai_recommendations?: string[];
  ai_insights?: string[];
  risk_score?: number;
  predicted_conditions?: string[];
  immediate_actions?: string[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  options?: string[];
}

interface VoiceAnalysis {
  text: string;
  emotion: string;
  confidence: number;
  health_indicators: string[];
}

interface AIAnalysis {
  risk_score: number;
  urgency_level: string;
  recommendations: string[];
  predicted_conditions: string[];
  differential_diagnosis: string[];
  immediate_actions: string[];
  medications: string[];
  monitoring_required: string[];
  follow_up_care: string[];
  confidence: number;
  ai_insights: string[];
}

interface HealthReport {
  id: string;
  patient_id: string;
  patient_name: string;
  symptoms: string[];
  description: string;
  severity: string;
  duration: string;
  status: 'pending' | 'reviewed' | 'resolved';
  created_at: string;
  ai_analysis: AIAnalysis;
  response?: string;
  prescription?: string;
  reviewed_by?: string;
  reviewed_at?: string;
}

// --- User Context for Authentication ---
interface UserContextType {
  user: User | null;
  token: string | null;
  login: (userData: User, userToken: string) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
  }, []);

  const login = (userData: User, userToken: string) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <UserContext.Provider value={{ user, token, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// --- Login Component ---
const Login: React.FC = () => {
  const { login } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (data.success) {
        login(data.user, data.token);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error or server unreachable');
      console.error('Login error:', err);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br">
      <div className="glass-medical p-8 rounded-xl shadow-2xl w-full max-w-md fade-in">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-6 text-center">🏥 Quantum Health</h2>
        <p className="text-gray-600 text-center mb-8">Professional Medical Platform - Sign in to access your dashboard.</p>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              required
            />
          </div>
          {error && <p className="text-red-600 text-center">{error}</p>}
          <button
            type="submit"
            className="w-full button-primary"
          >
            Sign In
          </button>
        </form>
        <p className="text-center text-gray-600 mt-6">
          Don't have an account?{' '}
          <button onClick={() => setIsRegistering(true)} className="font-bold text-blue-600 hover:underline">
            Register here
          </button>
        </p>
      </div>
      {isRegistering && <Register onClose={() => setIsRegistering(false)} />}
    </div>
  );
};

// --- Register Component ---
const Register: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { login } = useUser();
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', age: '', gender: '', phone: '', village: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setSuccess('Registration successful! Logging you in...');
        login(data.user, data.token);
        onClose();
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Network error or server unreachable');
      console.error('Registration error:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
      <div className="glass-medical p-8 rounded-xl shadow-2xl w-full max-w-lg slide-in-up">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-6 text-center">🏥 Patient Registration</h2>
        <form onSubmit={handleRegister} className="space-y-4">
          <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200" />
          <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200" />
          <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200" />
          <input type="number" name="age" placeholder="Age" value={formData.age} onChange={handleChange} required
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200" />
          <select name="gender" value={formData.gender} onChange={handleChange} required
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200">
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <input type="text" name="phone" placeholder="Phone (e.g., +91-XXXXXXXXXX)" value={formData.phone} onChange={handleChange} required
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200" />
          <input type="text" name="village" placeholder="Village/City" value={formData.village} onChange={handleChange} required
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200" />

          {error && <p className="text-red-600 text-center">{error}</p>}
          {success && <p className="text-green-600 text-center">{success}</p>}
          <button type="submit" className="w-full button-primary">
            Register
          </button>
          <button type="button" onClick={onClose} className="w-full button-secondary mt-2">
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Health Report Form Component ---
const HealthReportForm: React.FC<{ onSubmit: (data: any) => void }> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    symptoms: [] as string[],
    description: '',
    severity: 'medium',
    duration: ''
  });

  const commonSymptoms = [
    'chest pain', 'shortness of breath', 'fever', 'headache', 'dizziness',
    'nausea', 'fatigue', 'cough', 'abdominal pain', 'back pain'
  ];

  const toggleSymptom = (symptom: string) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ symptoms: [], description: '', severity: 'medium', duration: '' });
  };

  return (
    <div className="glass-medical p-6 rounded-xl shadow-xl">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">📋 Submit Health Report</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Symptoms:</label>
          <div className="grid grid-cols-2 gap-2">
            {commonSymptoms.map(symptom => (
              <label key={symptom} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.symptoms.includes(symptom)}
                  onChange={() => toggleSymptom(symptom)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 capitalize">{symptom}</span>
              </label>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description:</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe your symptoms in detail..."
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
            rows={3}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Severity:</label>
          <select
            value={formData.severity}
            onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value }))}
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Duration:</label>
          <input
            type="text"
            value={formData.duration}
            onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
            placeholder="e.g., 2 hours, 1 day, 3 days"
            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
            required
          />
        </div>

        <button type="submit" className="w-full button-primary">
          Submit Health Report
        </button>
      </form>
    </div>
  );
};

// --- AI Insights Component ---
const AIInsights: React.FC<{ patientId?: string; analysis?: AIAnalysis }> = ({ patientId, analysis }) => {
  const [insights, setInsights] = useState<AIAnalysis | null>(analysis || null);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    if (!patientId) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/insights/${patientId}`);
      const data = await response.json();
      setInsights(data);
    } catch (error) {
      console.error('Error fetching AI insights:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (patientId && !analysis) {
      fetchInsights();
    }
  }, [patientId, analysis, fetchInsights]);

  if (loading) {
    return (
      <div className="glass-medical p-6 rounded-xl shadow-xl">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-300 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-gray-300 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="glass-medical p-6 rounded-xl shadow-xl">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">🤖 AI Medical Insights</h3>
        <p className="text-gray-600">No AI analysis available. Submit health data to get insights.</p>
      </div>
    );
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-green-600 bg-green-100';
    }
  };

  return (
    <div className="glass-medical p-6 rounded-xl shadow-xl">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">🤖 AI Medical Analysis</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-lg font-semibold text-gray-700 mb-3">Risk Assessment</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Risk Score:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getUrgencyColor(insights.urgency_level)}`}>
                {insights.risk_score}/100
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Urgency Level:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getUrgencyColor(insights.urgency_level)}`}>
                {insights.urgency_level.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Confidence:</span>
              <span className="text-gray-800 font-medium">
                {(insights.confidence * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-gray-700 mb-3">Predicted Conditions</h4>
          <div className="space-y-2">
            {insights.predicted_conditions.map((condition, index) => (
              <div key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                {condition.replace(/_/g, ' ').toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      </div>

      {insights.immediate_actions && insights.immediate_actions.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold text-gray-700 mb-3">🚨 Immediate Actions Required</h4>
          <ul className="space-y-2">
            {insights.immediate_actions.map((action, index) => (
              <li key={index} className="text-sm text-gray-600 bg-red-50 p-2 rounded border-l-4 border-red-400">
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {insights.ai_insights && insights.ai_insights.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold text-gray-700 mb-3">💡 AI Clinical Insights</h4>
          <ul className="space-y-2">
            {insights.ai_insights.map((insight, index) => (
              <li key={index} className="text-sm text-gray-600 bg-blue-50 p-2 rounded">
                {insight}
              </li>
            ))}
          </ul>
        </div>
      )}

      {insights.recommendations && insights.recommendations.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold text-gray-700 mb-3">📋 Recommendations</h4>
          <ul className="space-y-2">
            {insights.recommendations.map((rec, index) => (
              <li key={index} className="text-sm text-gray-600 bg-green-50 p-2 rounded">
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// --- Voice Analysis Component ---
const VoiceAnalysis: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [analysis, setAnalysis] = useState<VoiceAnalysis | null>(null);

  const startVoiceRecording = async () => {
    try {
      setIsRecording(true);

      // Simulate voice recording with realistic scenarios
      const scenarios = [
        {
          text: "I'm feeling dizzy and have chest pain",
          emotion: "anxious",
          health_indicators: ["anxiety", "chest_pain", "dizziness"]
        },
        {
          text: "I have a high fever and can't stop coughing",
          emotion: "worried",
          health_indicators: ["fever", "cough", "respiratory_concern"]
        },
        {
          text: "I feel fine today, just a little tired",
          emotion: "neutral",
          health_indicators: ["fatigue", "general_health"]
        },
        {
          text: "My head hurts and I feel nauseous",
          emotion: "uncomfortable",
          health_indicators: ["headache", "nausea", "migraine"]
        }
      ];

      const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];

      setTimeout(async () => {
        // Send simulated text to backend for AI processing
        const response = await fetch(`${API_BASE_URL}/api/voice/process`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ audioText: randomScenario.text }),
        });
        const data = await response.json();
        setAnalysis(data);
        setIsRecording(false);
      }, 3000);
    } catch (error) {
      console.error('Error starting voice recording:', error);
      setIsRecording(false);
    }
  };

  return (
    <div className="glass-medical p-6 rounded-xl shadow-xl">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">🎤 Voice Analysis</h3>
      
      <div className="text-center mb-6">
        <button
          onClick={startVoiceRecording}
          disabled={isRecording}
          className={`px-8 py-4 rounded-full text-white font-bold text-lg transition-all duration-300 ${
            isRecording 
              ? 'bg-red-500 animate-pulse' 
              : 'button-primary hover:scale-105'
          }`}
        >
          {isRecording ? '🎤 Recording...' : '🎤 Start Voice Analysis'}
        </button>
      </div>

      {analysis && (
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-2">Transcribed Text:</h4>
            <p className="text-gray-600 italic">"{analysis.text}"</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">Emotional State:</h4>
              <p className="text-gray-600 capitalize">{analysis.emotion}</p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">Confidence:</h4>
              <p className="text-gray-600">{(analysis.confidence * 100).toFixed(1)}%</p>
            </div>
          </div>

          {analysis.health_indicators.length > 0 && (
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">Health Indicators Detected:</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.health_indicators.map((indicator, index) => (
                  <span key={index} className="px-2 py-1 bg-yellow-200 text-yellow-800 rounded text-sm">
                    {indicator.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// --- Telemedicine Component ---
const Telemedicine: React.FC = () => {
  const { user } = useUser();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSessions = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/telemedicine/sessions/${user.id}`);
      const data = await response.json();
      setSessions(data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [user, fetchSessions]);

  const createSession = async () => {
    if (!user) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/telemedicine/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: user.id,
          doctor_id: 'doc_1',
          session_type: 'video',
          scheduled_time: new Date().toISOString()
        }),
      });
      const data = await response.json();
      if (data.success) {
        alert('Telemedicine session created successfully!');
        fetchSessions();
      }
    } catch (error) {
      console.error('Error creating session:', error);
    }
  };

  return (
    <div className="glass-medical p-6 rounded-xl shadow-xl">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">🏥 Telemedicine</h3>
      
      <div className="mb-6">
        <button onClick={createSession} className="button-primary">
          📞 Schedule New Consultation
        </button>
      </div>

      {loading ? (
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-300 rounded w-1/2 mb-4"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.length === 0 ? (
            <p className="text-gray-600">No telemedicine sessions found.</p>
          ) : (
            sessions.map((session, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-700">Session #{session.id}</h4>
                    <p className="text-sm text-gray-600">
                      Type: {session.session_type} | Status: {session.status}
                    </p>
                    <p className="text-sm text-gray-600">
                      {session.start_time ? `Started: ${new Date(session.start_time).toLocaleString()}` : 'Not started'}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    session.status === 'completed' ? 'bg-green-100 text-green-800' :
                    session.status === 'active' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {session.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// --- Main App Component ---
const AppContent: React.FC = () => {
  const { user, token, logout } = useUser();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [vitals, setVitals] = useState<Record<string, Vital[]>>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [healthReports, setHealthReports] = useState<HealthReport[]>([]);
  const [patientVitals, setPatientVitals] = useState<Vital[]>([]);
  const [patientProfile, setPatientProfile] = useState<Patient | null>(null);

  const fetchPatients = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/patients`);
      const data = await response.json();
      setPatients(data);

      // Fetch vitals for each patient
      data.forEach((patient: Patient) => {
        fetchVitals(patient.id);
      });
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  }, []);

  const fetchVitals = async (patientId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/vitals/${patientId}`);
      const data = await response.json();
      setVitals(prev => ({
        ...prev,
        [patientId]: data
      }));
    } catch (error) {
      console.error('Error fetching vitals:', error);
    }
  };

  const fetchAlerts = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/alerts`);
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  }, []);

  const fetchPatientSpecificData = useCallback(async () => {
    if (!user || !token || user.role !== 'patient') return;
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch patient profile
      const profileResponse = await fetch(`${API_BASE_URL}/api/patient/profile`, { headers });
      const profileData = await profileResponse.json();
      // setPatientProfile(profileData); // Unused for now

      // Fetch patient reports
      const reportsResponse = await fetch(`${API_BASE_URL}/api/patient/my-reports`, { headers });
      const reportsData = await reportsResponse.json();
      setHealthReports(reportsData);

      // Fetch patient vitals
      const vitalsResponse = await fetch(`${API_BASE_URL}/api/patient/my-vitals`, { headers });
      const vitalsData = await vitalsResponse.json();
      setPatientVitals(vitalsData);

    } catch (error) {
      console.error('Error fetching patient specific data:', error);
    }
  }, [user, token]);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(API_BASE_URL);

    newSocket.on('connect', () => {
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    newSocket.on('vital', (vital: Vital) => {
      setVitals(prev => ({
        ...prev,
        [vital.patient_id]: [vital, ...(prev[vital.patient_id] || []).slice(0, 99)]
      }));
      if (user && user.id === vital.patient_id) {
        setPatientVitals(prev => [vital, ...prev.slice(0, 99)]);
      }
    });

    newSocket.on('alert', (alert: Alert) => {
      setAlerts(prev => [alert, ...prev.slice(0, 49)]);
    });

    newSocket.on('doctor_notification', (notification) => {
      console.log('Doctor notification received:', notification);
      // Show notification to medical staff
      if (user && (user.role === 'doctor' || user.role === 'nurse')) {
        alert(`🚨 Medical Alert: ${notification.alert.message}`);
      }
    });

    // Fetch initial data
    if (user && user.role !== 'patient') {
      fetchPatients();
      fetchAlerts();
    } else if (user && user.role === 'patient') {
      fetchPatientSpecificData();
    }

    return () => {
      newSocket.close();
    };
  }, [fetchPatients, fetchAlerts, user, fetchPatientSpecificData]);

  const acknowledgeAlert = async (alertId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/alerts/${alertId}/acknowledge`, {
        method: 'PUT'
      });
      if (response.ok) {
        setAlerts(prev => prev.map(alert =>
          alert.id === alertId ? { ...alert, acknowledged: true } : alert
        ));
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user' as const,
      text: chatInput,
      timestamp: new Date().toISOString(),
    };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/bot/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient_id: selectedPatient?.id || user?.id, message: chatInput, session_id: 'mock_session' }),
      });
      const data = await response.json();
      const botMessage = {
        id: Date.now().toString(),
        sender: 'bot' as const,
        text: data.text,
        timestamp: new Date().toISOString(),
        options: data.options,
      };
      setChatMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending chat message:', error);
      setChatMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot' as const,
        text: 'Sorry, I am having trouble connecting to the AI. Please try again later.',
        timestamp: new Date().toISOString(),
      }]);
    }
  };

  const handleChatOptionClick = (option: string) => {
    setChatInput(option);
    sendChatMessage();
  };

  const getVitalStatusColor = (type: string, value: number | string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    switch (type) {
      case 'heart_rate':
        if (numValue > 120) return 'status-critical';
        if (numValue < 60) return 'status-warning';
        return 'status-normal';
      case 'spo2':
        if (numValue < 92) return 'status-critical';
        if (numValue < 95) return 'status-warning';
        return 'status-normal';
      case 'temperature':
        if (numValue > 38.5) return 'status-critical';
        if (numValue < 35) return 'status-warning';
        return 'status-normal';
      case 'systolic':
      case 'diastolic':
        if (type === 'systolic' && numValue > 140) return 'status-critical';
        if (type === 'diastolic' && numValue > 90) return 'status-critical';
        return 'status-normal';
      default:
        return 'status-normal';
    }
  };

  const submitHealthReport = async (reportData: any) => {
    if (!user || !token) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/patient/health-report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reportData),
      });
      const data = await response.json();
      if (data.success) {
        alert('Health report submitted successfully!');
        fetchPatientSpecificData(); // Refresh reports
      } else {
        alert(data.error || 'Failed to submit health report.');
      }
    } catch (error) {
      console.error('Error submitting health report:', error);
      alert('Network error or server unreachable.');
    }
  };

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen flex flex-col text-gray-800">
      {/* Header */}
      <header className="glass-medical p-4 flex justify-between items-center shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800">🏥 Quantum Health Platform</h1>
        <nav className="flex space-x-4">
          {user.role !== 'patient' && (
            <>
              <button onClick={() => setActiveTab('dashboard')} className={`nav-button ${activeTab === 'dashboard' ? 'active' : ''}`}>Dashboard</button>
              <button onClick={() => setActiveTab('alerts')} className={`nav-button ${activeTab === 'alerts' ? 'active' : ''}`}>Alerts</button>
            </>
          )}
          {user.role === 'patient' && (
            <>
              <button onClick={() => setActiveTab('my-vitals')} className={`nav-button ${activeTab === 'my-vitals' ? 'active' : ''}`}>My Vitals</button>
              <button onClick={() => setActiveTab('my-reports')} className={`nav-button ${activeTab === 'my-reports' ? 'active' : ''}`}>My Reports</button>
              <button onClick={() => setActiveTab('submit-report')} className={`nav-button ${activeTab === 'submit-report' ? 'active' : ''}`}>Submit Report</button>
            </>
          )}
          <button onClick={() => setActiveTab('ai')} className={`nav-button ${activeTab === 'ai' ? 'active' : ''}`}>AI Insights</button>
          <button onClick={() => setActiveTab('voice')} className={`nav-button ${activeTab === 'voice' ? 'active' : ''}`}>Voice Analysis</button>
          <button onClick={() => setActiveTab('telemedicine')} className={`nav-button ${activeTab === 'telemedicine' ? 'active' : ''}`}>Telemedicine</button>
          <button onClick={() => setActiveTab('chatbot')} className={`nav-button ${activeTab === 'chatbot' ? 'active' : ''}`}>Chatbot</button>
          <button onClick={logout} className="button-emergency">Logout</button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        {/* Dashboard for Staff */}
        {activeTab === 'dashboard' && user.role !== 'patient' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 slide-in-up">
            {patients.map(patient => (
              <div key={patient.id} className="glass-medical p-6 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer float" onClick={() => setSelectedPatient(patient)}>
                <h3 className="text-xl font-bold mb-2 text-gray-800">{patient.name}</h3>
                <p className="text-gray-600 text-sm">Age: {patient.age}, Gender: {patient.gender}</p>
                <p className="text-gray-600 text-sm">Village: {patient.village}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {vitals[patient.id] && vitals[patient.id][0] && (
                    <>
                      <div className={`p-2 rounded text-center text-sm ${getVitalStatusColor('heart_rate', vitals[patient.id][0].heart_rate)}`}>
                        HR: {vitals[patient.id][0].heart_rate}
                      </div>
                      <div className={`p-2 rounded text-center text-sm ${getVitalStatusColor('spo2', vitals[patient.id][0].spo2)}`}>
                        SpO2: {vitals[patient.id][0].spo2}%
                      </div>
                    </>
                  )}
                </div>
                {selectedPatient?.id === patient.id && (
                  <div className="mt-4">
                    <AIInsights patientId={patient.id} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Patient Dashboard */}
        {activeTab === 'my-vitals' && user.role === 'patient' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">📊 My Vital Signs</h2>
            {patientVitals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {patientVitals.slice(0, 6).map((vital, index) => (
                  <div key={index} className="glass-medical p-6 rounded-xl shadow-xl">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      {new Date(vital.timestamp).toLocaleString()}
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`p-3 rounded text-center ${getVitalStatusColor('heart_rate', vital.heart_rate)}`}>
                        <div className="text-sm font-medium">Heart Rate</div>
                        <div className="text-lg font-bold">{vital.heart_rate} bpm</div>
                      </div>
                      <div className={`p-3 rounded text-center ${getVitalStatusColor('spo2', vital.spo2)}`}>
                        <div className="text-sm font-medium">SpO2</div>
                        <div className="text-lg font-bold">{vital.spo2}%</div>
                      </div>
                      <div className={`p-3 rounded text-center ${getVitalStatusColor('temperature', vital.temperature)}`}>
                        <div className="text-sm font-medium">Temperature</div>
                        <div className="text-lg font-bold">{vital.temperature}°C</div>
                      </div>
                      <div className={`p-3 rounded text-center ${getVitalStatusColor('systolic', vital.systolic)}`}>
                        <div className="text-sm font-medium">BP</div>
                        <div className="text-lg font-bold">{vital.systolic}/{vital.diastolic}</div>
                      </div>
                    </div>
                    {vital.ai_analysis && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm font-medium text-blue-800">AI Risk Score: {vital.ai_analysis.risk_score}/100</div>
                        <div className="text-sm text-blue-600">Urgency: {vital.ai_analysis.urgency_level}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-medical p-8 rounded-xl shadow-xl text-center">
                <p className="text-gray-600">No vital signs data available. Ensure your wearable device is connected.</p>
              </div>
            )}
          </div>
        )}

        {/* My Reports */}
        {activeTab === 'my-reports' && user.role === 'patient' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">📋 My Health Reports</h2>
            {healthReports.length > 0 ? (
              <div className="space-y-4">
                {healthReports.map((report, index) => (
                  <div key={index} className="glass-medical p-6 rounded-xl shadow-xl">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">
                        Report #{report.id.slice(-6)}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        report.status === 'resolved' ? 'bg-green-100 text-green-800' :
                        report.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {report.status}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">{report.description}</p>
                    <div className="text-sm text-gray-500 mb-4">
                      Submitted: {new Date(report.created_at).toLocaleString()}
                    </div>
                    {report.response && (
                      <div className="bg-green-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-green-800 mb-2">Medical Response:</h4>
                        <p className="text-green-700">{report.response}</p>
                        {report.reviewed_by && (
                          <p className="text-sm text-green-600 mt-2">
                            Reviewed by: {report.reviewed_by} on {new Date(report.reviewed_at!).toLocaleString()}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-medical p-8 rounded-xl shadow-xl text-center">
                <p className="text-gray-600">No health reports submitted yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Submit Health Report */}
        {activeTab === 'submit-report' && user.role === 'patient' && (
          <div className="max-w-2xl mx-auto">
            <HealthReportForm onSubmit={submitHealthReport} />
          </div>
        )}

        {/* Alerts for Staff */}
        {activeTab === 'alerts' && user.role !== 'patient' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">🚨 Medical Alerts</h2>
            {alerts.length > 0 ? (
              <div className="space-y-4">
                {alerts.map((alert, index) => (
                  <div key={index} className={`glass-medical p-6 rounded-xl shadow-xl ${
                    alert.severity === 'emergency' ? 'border-l-4 border-red-500' :
                    alert.severity === 'critical' ? 'border-l-4 border-orange-500' :
                    alert.severity === 'high' ? 'border-l-4 border-yellow-500' :
                    'border-l-4 border-blue-500'
                  }`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          {alert.patient_name || `Patient ${alert.patient_id}`}
                        </h3>
                        <p className="text-gray-600">{alert.message}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          alert.severity === 'emergency' ? 'bg-red-100 text-red-800' :
                          alert.severity === 'critical' ? 'bg-orange-100 text-orange-800' :
                          alert.severity === 'high' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {alert.severity.toUpperCase()}
                        </span>
                        {alert.acknowledged && (
                          <span className="ml-2 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            ACKNOWLEDGED
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {alert.ai_recommendations && alert.ai_recommendations.length > 0 && (
                      <div className="bg-blue-50 p-4 rounded-lg mb-4">
                        <h4 className="font-semibold text-blue-800 mb-2">🤖 AI Recommendations:</h4>
                        <ul className="space-y-1">
                          {alert.ai_recommendations.map((rec, idx) => (
                            <li key={idx} className="text-blue-700 text-sm">• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {alert.ai_insights && alert.ai_insights.length > 0 && (
                      <div className="bg-purple-50 p-4 rounded-lg mb-4">
                        <h4 className="font-semibold text-purple-800 mb-2">💡 AI Clinical Insights:</h4>
                        <ul className="space-y-1">
                          {alert.ai_insights.map((insight, idx) => (
                            <li key={idx} className="text-purple-700 text-sm">• {insight}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </span>
                      {!alert.acknowledged && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="button-primary"
                        >
                          Acknowledge Alert
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-medical p-8 rounded-xl shadow-xl text-center">
                <p className="text-gray-600">No active alerts.</p>
              </div>
            )}
          </div>
        )}

        {/* AI Insights */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">🤖 AI Medical Insights</h2>
            <AIInsights patientId={selectedPatient?.id || user.id} />
          </div>
        )}

        {/* Voice Analysis */}
        {activeTab === 'voice' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">🎤 Voice Analysis</h2>
            <VoiceAnalysis />
          </div>
        )}

        {/* Telemedicine */}
        {activeTab === 'telemedicine' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">🏥 Telemedicine</h2>
            <Telemedicine />
          </div>
        )}

        {/* Chatbot */}
        {activeTab === 'chatbot' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">💬 Medical Assistant Chatbot</h2>
            <div className="glass-medical p-6 rounded-xl shadow-xl">
              <div className="h-96 overflow-y-auto mb-4 space-y-3">
                {chatMessages.map((message) => (
                  <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.sender === 'user' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      <p>{message.text}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </p>
                      {message.options && message.options.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {message.options.map((option, index) => (
                            <button
                              key={index}
                              onClick={() => handleChatOptionClick(option)}
                              className="block w-full text-left text-xs bg-white bg-opacity-20 hover:bg-opacity-30 px-2 py-1 rounded"
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                  placeholder="Type your message..."
                  className="flex-1 p-3 rounded-lg bg-white border border-gray-300 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
                <button onClick={sendChatMessage} className="button-primary">
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// --- Main App Component with UserProvider ---
const App: React.FC = () => {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
};

export default App;