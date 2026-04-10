#!/bin/bash

# Clinic App - Setup Script
# This script automates the installation and setup of all services

set -e

echo "=========================================="
echo "Clinic Management System - Setup Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi
print_status "Node.js $(node -v) found"

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed."
    exit 1
fi
print_status "npm $(npm -v) found"

# Check MongoDB
if ! command -v mongosh &> /dev/null; then
    print_warning "MongoDB not found in PATH. Please ensure MongoDB is installed and running."
    print_warning "Download from: https://www.mongodb.com/try/download/community"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi
print_status "MongoDB check passed"

echo ""
echo "Installing dependencies for all services..."
echo ""

# Auth Service
echo "📦 Auth Service..."
cd services/auth-service
npm install --legacy-peer-deps
print_status "Auth Service dependencies installed"
cd ../../

# Patient Service
echo "📦 Patient Service..."
cd services/patient-service
npm install --legacy-peer-deps
print_status "Patient Service dependencies installed"
cd ../../

# Appointment Service
echo "📦 Appointment Service..."
cd services/appointment-service
npm install --legacy-peer-deps
print_status "Appointment Service dependencies installed"
cd ../../

# Billing Service
echo "📦 Billing Service..."
cd services/billing-service
npm install --legacy-peer-deps
print_status "Billing Service dependencies installed"
cd ../../

# Web BFF
echo "📦 Web BFF..."
cd bff/web
npm install --legacy-peer-deps
print_status "Web BFF dependencies installed"
cd ../../

# Frontend
echo "📦 Frontend..."
cd frontend
npm install --legacy-peer-deps
print_status "Frontend dependencies installed"
cd ..

echo ""
echo "=========================================="
echo -e "${GREEN}Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Ensure MongoDB is running:"
echo "   mongod"
echo ""
echo "2. Start services in separate terminals:"
echo ""
echo "   Terminal 1 - Auth Service:"
echo "   cd services/auth-service && npm run dev"
echo ""
echo "   Terminal 2 - Patient Service:"
echo "   cd services/patient-service && npm run dev"
echo ""
echo "   Terminal 3 - Appointment Service:"
echo "   cd services/appointment-service && npm run dev"
echo ""
echo "   Terminal 4 - Billing Service:"
echo "   cd services/billing-service && npm run dev"
echo ""
echo "   Terminal 5 - Web BFF:"
echo "   cd bff/web && npm run dev"
echo ""
echo "   Terminal 6 - Frontend:"
echo "   cd frontend && npm start"
echo ""
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "For Docker deployment:"
echo "   docker-compose up --build"
echo ""
