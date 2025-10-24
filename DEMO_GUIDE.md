# Health Monitor Platform - Demo Guide

## 🎯 Demo Overview

This is a complete end-to-end demonstration of a low-bandwidth remote health monitoring platform designed for rural healthcare. The system simulates wearable devices, processes vital signs in real-time, generates alerts, and provides a conversational triage chatbot with SMS fallback.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Git

### Setup (5 minutes)
```bash
# Clone and setup
git clone <your-repo>
cd health-monitor-platform

# Run the setup script
./setup-demo.sh

# Start the demo
npm run demo
```

### Access Points
- **Dashboard**: http://localhost:3001
- **API Server**: http://localhost:3000
- **Simulator**: Runs in terminal

## 🎭 Demo Scenarios

The wearable simulator automatically cycles through 5 scenarios every 30 seconds:

### 1. Normal Vitals (Green)
- Heart Rate: 60-100 bpm
- SpO2: 95-100%
- Temperature: 36.0-37.5°C
- **Demo Point**: Show stable monitoring

### 2. High Heart Rate (Orange)
- Heart Rate: 120-140 bpm
- SpO2: 95-100%
- Temperature: 36.0-37.5°C
- **Demo Point**: Alert generation

### 3. Low SpO2 (Red)
- Heart Rate: 60-100 bpm
- SpO2: 85-92%
- Temperature: 36.0-37.5°C
- **Demo Point**: Critical alert + SMS

### 4. Fever (Orange)
- Heart Rate: 80-110 bpm
- SpO2: 95-100%
- Temperature: 38.5-39.5°C
- **Demo Point**: Multi-symptom alert

### 5. Critical (Red)
- Heart Rate: 130-150 bpm
- SpO2: 85-90%
- Temperature: 39.0-40.0°C
- **Demo Point**: Emergency escalation

## 📊 Dashboard Features

### Patient Cards
- **Real-time vitals** updating every 5 seconds
- **Color-coded status** (green/yellow/red)
- **Mini sparkline charts** showing trends
- **Last updated timestamps**

### Alert Panel
- **Live alert feed** with severity indicators
- **One-click acknowledgment**
- **Patient identification**
- **Timestamp tracking**

### Connection Status
- **WebSocket indicator** (green/red dot)
- **Patient count** and **active alerts**

## 🤖 Chatbot Demo Flow

### Step 1: Open Chat
1. Click "Open Chat" in Health Assistant widget
2. Bot greets: "Hello! How are you feeling today?"

### Step 2: Symptom Assessment
**Try these responses:**
- "I feel fine" → Normal monitoring flow
- "I have symptoms" → Triage questions
- "I need help" → Escalation options

### Step 3: Triage Questions
Bot asks about:
- Breathlessness
- Chest pain
- Dizziness
- Fever

### Step 4: Escalation Options
- "Send alert to health worker" → Creates alert + SMS
- "Call emergency contact" → Emergency guidance
- "Continue monitoring" → Watchful waiting

## 📱 SMS Integration

### Demo SMS (Console Output)
```
📱 SMS to +919876543211: 🚨 CRITICAL ALERT for Rajesh Kumar: Low oxygen saturation detected. Please check immediately.
```

### Real SMS (with Twilio)
1. Add Twilio credentials to `.env`:
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number
```

2. SMS sent to:
- Emergency contact
- Health worker
- Stored in `sms_logs` table

## 🎪 3-Minute Demo Script

### Opening (30 seconds)
"Today I'll demonstrate a remote health monitoring platform for rural communities. This system uses simulated wearable devices to monitor vital signs, generates real-time alerts, and provides a conversational chatbot for triage with SMS fallback for low-connectivity areas."

### Live Monitoring (60 seconds)
1. **Show dashboard**: "Here's our real-time monitoring dashboard showing 4 patients"
2. **Point to vitals**: "Each patient card shows heart rate, SpO2, temperature, and blood pressure"
3. **Highlight charts**: "These mini sparklines show trends over the last 10 readings"
4. **Show connection**: "Green dot indicates live WebSocket connection"

### Alert Demonstration (60 seconds)
1. **Wait for alert**: "Watch as the simulator triggers a critical alert..."
2. **Point to alert panel**: "Critical alerts appear here with severity indicators"
3. **Show acknowledgment**: "Health workers can acknowledge alerts with one click"
4. **Check console**: "SMS notifications are sent automatically to emergency contacts"

### Chatbot Demo (30 seconds)
1. **Open chat**: "Let me show you our triage chatbot"
2. **Type "I have symptoms"**: "The bot guides through assessment questions"
3. **Show escalation**: "For serious symptoms, it can escalate to health workers"
4. **Close chat**: "This provides 24/7 support even in remote areas"

## 🏗️ Technical Architecture

### Backend (Node.js + Express)
- **REST API** for vitals submission
- **Socket.io** for real-time updates
- **PostgreSQL** for data persistence
- **Alert engine** with configurable thresholds
- **SMS service** (Twilio integration)

### Frontend (React + TypeScript)
- **Real-time dashboard** with WebSocket updates
- **Responsive design** with Tailwind CSS
- **Interactive charts** with Recharts
- **Chatbot widget** with state management

### Simulator (Node.js)
- **Multi-patient simulation** with realistic data
- **Scenario cycling** for demo purposes
- **Configurable intervals** and ranges
- **Error handling** and reconnection

## 🔧 Customization Options

### Alert Thresholds
Modify `checkThresholds()` in `server.js`:
```javascript
if (heart_rate > 120) { // Customize threshold
  alerts.push({ type: 'high_heart_rate', severity: 'high' });
}
```

### Simulator Scenarios
Add new scenarios in `wearable-sim.js`:
```javascript
{ name: 'Custom Scenario', heart_rate: { min: 100, max: 120 } }
```

### Chatbot Flow
Extend bot logic in `processBotMessage()`:
```javascript
case 'custom_state':
  response = { text: 'Custom message', options: ['Option 1'] };
```

## 🌍 Production Considerations

### Security
- HTTPS/WSS encryption
- Authentication & authorization
- Data encryption at rest
- Input validation & sanitization

### Scalability
- Load balancing
- Database clustering
- Caching (Redis)
- CDN for static assets

### Offline Support
- Service worker for PWA
- Local storage sync
- Queue-based messaging
- Conflict resolution

### Integration
- Real wearable APIs
- EHR system integration
- Multi-language support
- IVR phone system

## 📈 Metrics & Monitoring

### Key Performance Indicators
- **Alert response time**: < 2 minutes
- **System uptime**: > 99.9%
- **Data accuracy**: > 95%
- **User satisfaction**: > 4.5/5

### Monitoring Tools
- Application performance monitoring
- Database query optimization
- Real-time error tracking
- User analytics

## 🎯 Judging Criteria Alignment

### Impact (25%)
- **Rural healthcare access** improvement
- **Early detection** of health issues
- **Reduced response time** for emergencies
- **Scalable solution** for underserved areas

### Feasibility (25%)
- **Working end-to-end** demonstration
- **Realistic implementation** timeline
- **Cost-effective** technology stack
- **Proven technologies** and patterns

### Technical Depth (25%)
- **Full-stack development** skills
- **Real-time data processing**
- **Database design** and optimization
- **API integration** and error handling

### User Experience (25%)
- **Intuitive interface** design
- **Accessibility** considerations
- **Low-bandwidth** optimization
- **Multi-channel** communication

## 🚀 Next Steps

### Immediate (Post-Hackathon)
1. **Security audit** and penetration testing
2. **Performance optimization** and load testing
3. **Mobile app** development (React Native)
4. **Real device integration** (Fitbit, Apple Watch)

### Short-term (3-6 months)
1. **Pilot deployment** in rural community
2. **Healthcare provider** partnerships
3. **Regulatory compliance** (HIPAA, FDA)
4. **Machine learning** anomaly detection

### Long-term (6-12 months)
1. **Multi-country expansion**
2. **Advanced analytics** dashboard
3. **Predictive health** modeling
4. **Integration** with national health systems

---

**Ready to demo? Run `npm run demo` and open http://localhost:3001!**
