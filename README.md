# Clinic Management System

A comprehensive web-based clinic management system built with **Node.js microservices** and **React frontend**. Designed to manage patient records, schedule appointments, and handle billing for family clinics.

## 🏗️ Architecture

This project implements a **Microservices Architecture with Backend for Frontend (BFF) Pattern**:

- **BFF (Backend for Frontend)** - Single entry point for web clients (Port 5000)
- **Auth Service** - Authentication & user management (Port 5001)
- **Patient Service** - Patient records & medical history (Port 5002)
- **Appointment Service** - Appointment scheduling (Port 5003)
- **Billing Service** - Billing & payments (Port 5004)
- **MongoDB** - Separate databases for each service

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed system design.

## ✨ Features

### Patient Management
- Complete patient records with medical history
- Allergy and medication tracking
- Emergency contact information
- Insurance details

### Appointment Scheduling
- Schedule appointments with doctors
- Check doctor availability
- Appointment reminders
- Mark appointments as completed/cancelled

### Billing System
- Generate invoices
- Record payments
- Track payment status (pending, paid, partially-paid)
- Support multiple payment methods

### User Roles
- **Admin** - Full system access
- **Doctor** - Manage patients, appointments, and medical records
- **Nurse** - Support role for doctors
- **Receptionist** - Schedule appointments and manage billing
- **Patient** - View own records and manage appointments

## 🚀 Quick Start

### Fastest Way (Docker) - Recommended
```bash
docker-compose up --build
```
Open http://localhost:3000

### Manual Setup
```bash
# Windows
.\setup.bat

# macOS/Linux
chmod +x setup.sh
./setup.sh
```

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- Docker & Docker Compose (optional but recommended)

### Installation

1. **Clone & Install Dependencies**
```bash
cd clinic-app

# Install BFF dependencies
cd bff/web && npm install && cd ../..

# Install Auth Service
cd services/auth-service && npm install && cd ../../..

# Install Patient Service
cd services/patient-service && npm install && cd ../../..

# Install Appointment Service
cd services/appointment-service && npm install && cd ../../..

# Install Billing Service
cd services/billing-service && npm install && cd ../../..
```

2. **Setup Environment Variables**

Each service needs a `.env` file. Copy from `.env.example`:

```bash
# BFF
cd bff/web
cp .env.example .env
# Edit .env with your MongoDB URI and service URLs

# Auth Service
cd ../../services/auth-service
cp .env.example .env

# Patient Service
cd ../patient-service
cp .env.example .env

# Appointment Service
cd ../appointment-service
cp .env.example .env

# Billing Service
cd ../billing-service
cp .env.example .env
```

3. **Start MongoDB**
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in .env
```

4. **Start All Services** (in separate terminals)

```bash
# Terminal 1: Auth Service
cd services/auth-service
npm run dev

# Terminal 2: Patient Service
cd services/patient-service
npm run dev

# Terminal 3: Appointment Service
cd services/appointment-service
npm run dev

# Terminal 4: Billing Service
cd services/billing-service
npm run dev

# Terminal 5: Web BFF
cd bff/web
npm run dev

# Terminal 6: Frontend (when ready)
cd frontend
npm start
```

All services will be running:
- Web BFF: http://localhost:5000
- Auth Service: http://localhost:5001
- Patient Service: http://localhost:5002
- Appointment Service: http://localhost:5003
- Billing Service: http://localhost:5004

## 📚 API Endpoints

### Authentication
```
POST   /api/auth/register     - Register new user
POST   /api/auth/login        - Login user
GET    /api/auth/me           - Get current user
POST   /api/auth/verify       - Verify JWT token
```

### Patients
```
GET    /api/patients          - Get all patients
GET    /api/patients/:id      - Get patient by ID
POST   /api/patients          - Create new patient
PUT    /api/patients/:id      - Update patient
DELETE /api/patients/:id      - Delete patient
```

### Appointments
```
GET    /api/appointments                    - Get all appointments
GET    /api/appointments/patient/:patientId - Get patient's appointments
GET    /api/appointments/doctor/:doctorId   - Get doctor's appointments
POST   /api/appointments                    - Create appointment
PUT    /api/appointments/:id                - Update appointment
DELETE /api/appointments/:id                - Cancel appointment
```

### Billing
```
GET    /api/billing                      - Get all invoices
GET    /api/billing/patient/:patientId   - Get patient's invoices
POST   /api/billing                      - Create invoice
PUT    /api/billing/:id                  - Update invoice
POST   /api/billing/:id/payment          - Record payment
```

## 🔐 Authentication

The system uses JWT (JSON Web Tokens) for authentication:

1. Register/Login to get a JWT token
2. Include token in request header: `Authorization: Bearer <token>`
3. Token is verified by Auth Service
4. Each request is authorized based on user role

## 📱 Future: Mobile App

The microservices architecture allows easy mobile integration:
- Create a separate **Mobile BFF** optimized for mobile clients
- Mobile apps call the same microservices through their own BFF
- Separate caching and data aggregation strategies for mobile

```
Mobile App → Mobile BFF (Port 5005) → Microservices
Web App    → Web BFF (Port 5000)    → Microservices
```

## 🛠️ Development

### Project Structure
```
clinic-app/
├── services/
│   ├── auth-service/
│   ├── patient-service/
│   ├── appointment-service/
│   └── billing-service/
├── bff/
│   └── web/
├── shared/
│   └── models/          # MongoDB schemas
├── frontend/            # React app (to be created)
└── ARCHITECTURE.md      # System design documentation
```

### Database Schema

Each service has its own MongoDB database:
- **clinic-auth:** Users
- **clinic-patients:** Patient records
- **clinic-appointments:** Appointments
- **clinic-billing:** Invoices and payments

## 📝 Contributing

1. Follow the existing code structure
2. Each microservice is independent
3. Keep shared models in `/shared/models`
4. Add tests for new features

## 📄 License

ISC

## 🤝 Support

For issues or questions, please check the ARCHITECTURE.md file for detailed system information.
