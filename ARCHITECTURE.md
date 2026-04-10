# Clinic Management System - Architecture

## Microservices Architecture with BFF Pattern

### System Design

```
┌─────────────────────────────────────────────────────────────┐
│                      Web Frontend (React)                   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────┐
│          Backend for Frontend - Web BFF (Port 5000)         │
│              (API Gateway & Request Aggregator)             │
└────────┬────────────────┬────────────────┬────────────────┬─┘
         │                │                │                │
         ▼                ▼                ▼                ▼
    ┌─────────┐     ┌──────────┐    ┌─────────────┐    ┌────────┐
    │  Auth   │     │ Patient  │    │ Appointment │    │Billing │
    │ Service │     │ Service  │    │ Service     │    │Service │
    │ Port    │     │ Port     │    │ Port        │    │Port    │
    │ 5001    │     │ 5002     │    │ 5003        │    │5004    │
    └────┬────┘     └────┬─────┘    └────┬────────┘    └───┬────┘
         │               │               │                 │
         └───────────────┴───────────────┴─────────────────┘
                         │
                         ▼
         ┌───────────────────────────────┐
         │ Shared MongoDB (Single DB)    │
         │ - clinic-auth                 │
         │ - clinic-patients             │
         │ - clinic-appointments         │
         │ - clinic-billing              │
         └───────────────────────────────┘
```

### Services Overview

#### 1. **Web BFF (Backend for Frontend)**
- **Port:** 5000
- **Purpose:** Single entry point for web frontend
- **Responsibilities:**
  - Routes requests to appropriate microservices
  - Handles CORS for web browsers
  - Aggregates data if needed
  - Error handling and response formatting

#### 2. **Auth Service**
- **Port:** 5001
- **Database:** MongoDB (clinic-auth)
- **Responsibilities:**
  - User registration
  - User login/authentication
  - JWT token generation & verification
  - User profile management
  
#### 3. **Patient Service**
- **Port:** 5002
- **Database:** MongoDB (clinic-patients)
- **Responsibilities:**
  - Patient record management
  - Medical history
  - Allergies and medications
  - Insurance information

#### 4. **Appointment Service**
- **Port:** 5003
- **Database:** MongoDB (clinic-appointments)
- **Responsibilities:**
  - Appointment scheduling
  - Appointment status tracking
  - Doctor's schedule management
  - Appointment reminders

#### 5. **Billing Service**
- **Port:** 5004
- **Database:** MongoDB (clinic-billing)
- **Responsibilities:**
  - Invoice generation
  - Payment recording
  - Billing reports
  - Invoice status tracking

### Authentication Flow

```
1. User calls /api/auth/login (via BFF)
   ↓
2. BFF forwards to Auth Service
   ↓
3. Auth Service validates credentials & returns JWT token
   ↓
4. Frontend stores token
   ↓
5. For subsequent requests, frontend adds token to Authorization header: Bearer <token>
   ↓
6. Each microservice verifies token with Auth Service before processing request
```

### Directory Structure

```
clinic-app/
├── services/                    # Microservices
│   ├── auth-service/           # Authentication
│   ├── patient-service/        # Patient management
│   ├── appointment-service/    # Appointment scheduling
│   └── billing-service/        # Billing & payments
├── bff/
│   └── web/                    # Web API Gateway
├── shared/
│   └── models/                 # Shared MongoDB schemas
├── frontend/                   # React frontend (to be created)
└── backend/                    # (DEPRECATED - kept for reference)
```

### User Roles

- **Admin:** Full system access
- **Doctor:** View/manage patients, appointments, and medical records
- **Nurse:** Support doctor, manage patient vitals
- **Receptionist:** Schedule appointments, manage billing
- **Patient:** View own records, book appointments, pay bills

### Future Enhancements

1. **Mobile BFF:** Create separate BFF for mobile app
   - `bff/mobile/` will aggregate services differently for mobile needs
   - Mobile app can efficiently fetch only required data

2. **Load Balancing:** Add nginx/load balancer in front of BFF

3. **Service Discovery:** Implement service mesh (Consul, Kubernetes)

4. **API Versioning:** Add versioning for backward compatibility

5. **Caching:** Add Redis for frequent queries

6. **Message Queue:** Add RabbitMQ for async operations (emails, notifications)
