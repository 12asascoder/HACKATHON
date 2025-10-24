#!/bin/bash

# Health Monitor Platform Demo Script
# This script sets up and runs the complete demo

echo "🏥 Health Monitor Platform - Demo Setup"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    print_error "PostgreSQL is not installed. Please install PostgreSQL first."
    exit 1
fi

print_status "Installing dependencies..."
npm run install-all

if [ $? -ne 0 ]; then
    print_error "Failed to install dependencies"
    exit 1
fi

print_success "Dependencies installed successfully"

# Check if database exists
print_status "Checking database setup..."
if psql -lqt | cut -d \| -f 1 | grep -qw health_monitor; then
    print_success "Database 'health_monitor' already exists"
else
    print_status "Creating database 'health_monitor'..."
    createdb health_monitor
    if [ $? -ne 0 ]; then
        print_error "Failed to create database"
        exit 1
    fi
    print_success "Database created successfully"
fi

# Setup database schema
print_status "Setting up database schema..."
npm run db:setup

if [ $? -ne 0 ]; then
    print_error "Failed to setup database schema"
    exit 1
fi

print_success "Database schema setup completed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_status "Creating environment file..."
    cp env.example .env
    print_warning "Please edit .env file with your database credentials and Twilio settings"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Demo Instructions:"
echo "==================="
echo ""
echo "1. Start the demo (all services):"
echo "   ${GREEN}npm run demo${NC}"
echo ""
echo "2. Or start services individually:"
echo "   ${GREEN}npm run dev${NC}        # Backend server (port 3000)"
echo "   ${GREEN}npm run client${NC}     # React dashboard (port 3001)"
echo "   ${GREEN}npm run simulator${NC}  # Wearable simulator"
echo ""
echo "3. Open your browser to:"
echo "   ${BLUE}http://localhost:3001${NC} - Dashboard"
echo "   ${BLUE}http://localhost:3000${NC} - API server"
echo ""
echo "🎭 Demo Scenarios:"
echo "=================="
echo "The simulator will automatically cycle through these scenarios:"
echo "• Normal vitals (60-100 bpm, 95-100% SpO2)"
echo "• High heart rate (120-140 bpm)"
echo "• Low SpO2 (85-92%)"
echo "• Fever (38.5-39.5°C)"
echo "• Critical (130-150 bpm, 85-90% SpO2)"
echo ""
echo "Each scenario runs for 30 seconds before switching."
echo ""
echo "🤖 Chatbot Features:"
echo "===================="
echo "• Click 'Open Chat' in the Health Assistant widget"
echo "• Try responses like 'I have symptoms' or 'I feel fine'"
echo "• Bot will guide through triage questions"
echo "• Critical responses trigger alerts and SMS notifications"
echo ""
echo "📱 SMS Notifications:"
echo "===================="
echo "• Critical alerts automatically send SMS to emergency contacts"
echo "• SMS logs are stored in the database"
echo "• For demo, SMS is simulated (check console output)"
echo "• To enable real SMS, configure Twilio credentials in .env"
echo ""
echo "🚀 Ready to demo! Run 'npm run demo' to start everything."
