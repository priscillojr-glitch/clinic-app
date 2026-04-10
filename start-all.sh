#!/bin/bash

# Quick start script for running all services
# This script starts MongoDB and all services

echo "Starting Clinic Management System..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check if MongoDB is running
if ! pgrep -q mongod; then
    echo -e "${BLUE}Starting MongoDB...${NC}"
    mongod --dbpath ./data/mongodb &
    MONGO_PID=$!
    sleep 2
else
    echo -e "${GREEN}✓${NC} MongoDB already running"
fi

echo ""
echo -e "${BLUE}Starting services...${NC}"
echo ""

# Function to start service
start_service() {
    local service_name=$1
    local service_path=$2
    local port=$3
    
    cd "$service_path"
    echo -e "${GREEN}✓${NC} Starting $service_name (Port: $port)"
    npm run dev &
    SERVICE_PID=$!
    echo "PID: $SERVICE_PID" >> ../../../service_pids.txt
    cd - > /dev/null
    
    sleep 2
}

# Start all services
start_service "Auth Service" "services/auth-service" "5001"
start_service "Patient Service" "services/patient-service" "5002"
start_service "Appointment Service" "services/appointment-service" "5003"
start_service "Billing Service" "services/billing-service" "5004"
start_service "Web BFF" "bff/web" "5000"

echo ""
echo -e "${BLUE}Starting Frontend...${NC}"
cd frontend
echo -e "${GREEN}✓${NC} Starting Frontend (Port: 3000)"
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "=========================================="
echo -e "${GREEN}All services started!${NC}"
echo "=========================================="
echo ""
echo "Services available at:"
echo "  Frontend:               http://localhost:3000"
echo "  Web BFF:                http://localhost:5000"
echo "  Auth Service:           http://localhost:5001"
echo "  Patient Service:        http://localhost:5002"
echo "  Appointment Service:    http://localhost:5003"
echo "  Billing Service:        http://localhost:5004"
echo ""
echo "MongoDB:                mongodb://localhost:27017"
echo ""
echo "Press Enter to stop all services..."
read

# Kill all services
echo "Stopping services..."
kill $MONGO_PID 2>/dev/null || true
kill $FRONTEND_PID 2>/dev/null || true
pkill -f "npm run dev" || true

echo -e "${GREEN}All services stopped${NC}"
