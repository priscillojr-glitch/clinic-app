# Clinic Management System - Deployment Guide

## Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Docker Setup](#docker-setup)
3. [Production Deployment](#production-deployment)
4. [Troubleshooting](#troubleshooting)
5. [Environment Variables](#environment-variables)
6. [Database Management](#database-management)

---

## Local Development Setup

### Prerequisites
- Node.js v16+ and npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### Quick Setup

1. **Clone and navigate to project:**
```bash
cd clinic-app
```

2. **Install all dependencies:**
```bash
# Auth Service
cd services/auth-service && npm install && cd ../../

# Patient Service
cd services/patient-service && npm install && cd ../../

# Appointment Service
cd services/appointment-service && npm install && cd ../../

# Billing Service
cd services/billing-service && npm install && cd ../../

# Web BFF
cd bff/web && npm install && cd ../../

# Frontend
cd frontend && npm install && cd ..
```

3. **Start MongoDB:**
```bash
# If using local MongoDB
mongod

# Or update .env files to use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clinic-auth
```

4. **Start services in separate terminals:**

**Terminal 1 - Auth Service:**
```bash
cd services/auth-service
npm run dev
# Listening on http://localhost:5001
```

**Terminal 2 - Patient Service:**
```bash
cd services/patient-service
npm run dev
# Listening on http://localhost:5002
```

**Terminal 3 - Appointment Service:**
```bash
cd services/appointment-service
npm run dev
# Listening on http://localhost:5003
```

**Terminal 4 - Billing Service:**
```bash
cd services/billing-service
npm run dev
# Listening on http://localhost:5004
```

**Terminal 5 - Web BFF:**
```bash
cd bff/web
npm run dev
# Listening on http://localhost:5000
```

**Terminal 6 - Frontend:**
```bash
cd frontend
npm start
# Listening on http://localhost:3000
```

### Test the Application

1. Open http://localhost:3000
2. Click "Register here" and create an account
3. Login with your credentials
4. Explore the dashboard

---

## Docker Setup

### Prerequisites
- Docker (v20.10+)
- Docker Compose (v2.0+)

### Single Command Deployment

1. **Build and start all services:**
```bash
docker-compose up --build
```

2. **Services will be available at:**
- Frontend: http://localhost:3000
- BFF: http://localhost:5000
- Auth Service: http://localhost:5001
- Patient Service: http://localhost:5002
- Appointment Service: http://localhost:5003
- Billing Service: http://localhost:5004
- MongoDB: localhost:27017

3. **Stop all services:**
```bash
docker-compose down
```

4. **Remove volumes (clean database):**
```bash
docker-compose down -v
```

### Docker Management Commands

```bash
# View running containers
docker-compose ps

# View logs for all services
docker-compose logs -f

# View logs for specific service
docker-compose logs -f auth-service

# Stop services without removing
docker-compose stop

# Start stopped services
docker-compose start

# Rebuild and restart specific service
docker-compose up -d --build auth-service

# Remove all containers and volumes
docker-compose down -v

# Remove images
docker image rm clinic-app_frontend clinic-app_bff clinic-app_auth-service \
  clinic-app_patient-service clinic-app_appointment-service clinic-app_billing-service
```

### Troubleshooting Docker

**Container won't start:**
```bash
docker-compose logs <service-name>
docker-compose restart <service-name>
```

**Port already in use:**
```bash
# Change ports in docker-compose.yml or kill process on port
# Windows: netstat -ano | findstr :5000
# macOS/Linux: lsof -i :5000
```

**Database connection issues:**
```bash
# Verify MongoDB is healthy
docker-compose ps mongodb

# Access MongoDB shell
docker-compose exec mongodb mongosh -u clinic_admin -p clinic_password_123
```

---

## Production Deployment

### AWS EC2 Deployment

1. **Launch EC2 Instance:**
- AMI: Ubuntu 22.04 LTS
- Instance Type: t3.small or larger
- Security Groups: Allow ports 80, 443, 3000, 5000, 27017

2. **Connect and Setup:**
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

3. **Clone repository and deploy:**
```bash
git clone <your-repo> clinic-app
cd clinic-app

# Update production .env files
vi docker-compose.yml  # Update FRONTEND_URL to your domain

# Start services
docker-compose up -d
```

### Using AWS RDS for MongoDB

Replace MongoDB service in `docker-compose.yml`:

```yaml
# Remove mongodb service and update connection strings:
# MONGODB_URI=mongodb+srv://username:password@your-cluster.mongodb.net/clinic-auth
```

### SSL/HTTPS with Let's Encrypt

1. **Install Nginx:**
```bash
sudo apt install nginx -y
```

2. **Install Certbot:**
```bash
sudo apt install certbot python3-certbot-nginx -y
```

3. **Get certificate:**
```bash
sudo certbot certonly --standalone -d yourdomain.com
sudo certbot renew --dry-run
```

4. **Configure Nginx reverse proxy:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### GitHub Actions CI/CD

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to EC2
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ${{ secrets.EC2_USER }}
          key: ${{ secrets.EC2_PRIVATE_KEY }}
          script: |
            cd /home/ubuntu/clinic-app
            git pull
            docker-compose down
            docker-compose up -d --build
```

---

## Troubleshooting

### Services not connecting

1. **Check service health:**
```bash
curl http://localhost:5001/health
curl http://localhost:5000/health
```

2. **Check logs:**
```bash
# Terminal where service is running: Check error messages
# Or in Docker:
docker-compose logs -f service-name
```

3. **Verify .env files:**
- Ensure service URLs match actual service addresses
- Check MONGODB_URI format

### Frontend not loading

1. Check if BFF is running: `curl http://localhost:5000/health`
2. Check REACT_APP_API_URL in frontend .env
3. Clear browser cache and reload
4. Check browser console for CORS errors

### Database connection errors

1. Verify MongoDB is running: `mongosh`
2. Check MONGODB_URI in .env
3. Verify credentials if using MongoDB Atlas
4. Check firewall/security groups for port 27017

### Authentication not working

1. Verify JWT_SECRET is set in auth service .env
2. Check that token is being sent in Authorization header
3. Verify auth service can validate tokens
4. Check token expiration time

---

## Environment Variables

### Auth Service
```
PORT=5001
MONGODB_URI=mongodb://localhost:27017/clinic-auth
JWT_SECRET=your_secret_key_min_32_chars
NODE_ENV=development|production
```

### Patient Service
```
PORT=5002
MONGODB_URI=mongodb://localhost:27017/clinic-patients
AUTH_SERVICE_URL=http://localhost:5001/api/auth
NODE_ENV=development|production
```

### Appointment Service
```
PORT=5003
MONGODB_URI=mongodb://localhost:27017/clinic-appointments
AUTH_SERVICE_URL=http://localhost:5001/api/auth
NODE_ENV=development|production
```

### Billing Service
```
PORT=5004
MONGODB_URI=mongodb://localhost:27017/clinic-billing
AUTH_SERVICE_URL=http://localhost:5001/api/auth
NODE_ENV=development|production
```

### Web BFF
```
PORT=5000
NODE_ENV=development|production
AUTH_SERVICE_URL=http://localhost:5001
PATIENT_SERVICE_URL=http://localhost:5002
APPOINTMENT_SERVICE_URL=http://localhost:5003
BILLING_SERVICE_URL=http://localhost:5004
FRONTEND_URL=http://localhost:3000
```

### Frontend
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Database Management

### MongoDB Local

**Start MongoDB:**
```bash
mongod
```

**Access MongoDB shell:**
```bash
mongosh
```

**Useful commands:**
```javascript
// List databases
show databases

// Use specific database
use clinic-auth

// List collections
show collections

// View data
db.users.find()

// Clear database
db.users.deleteMany({})

// Create admin user for first login
db.users.insertOne({
  firstName: "Admin",
  lastName: "User",
  email: "admin@clinic.com",
  password: "hashed_password", // Use bcrypt
  phone: "1234567890",
  role: "admin",
  createdAt: new Date()
})
```

### MongoDB Atlas

1. **Create account at mongodb.com**
2. **Create cluster**
3. **Create database user**
4. **Get connection string**
5. **Update .env:**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clinic-auth
```

### Backup Database

```bash
# Local backup
mongodump --out ./backup

# Restore
mongorestore ./backup

# Docker backup
docker-compose exec mongodb mongodump --out /backup
docker cp clinic-mongodb:/backup ./backup
```

---

## Performance Optimization

### Database Indexing
```javascript
// In MongoDB shell
use clinic-patients
db.patients.createIndex({ userId: 1 })
db.patients.createIndex({ email: 1 })

use clinic-appointments
db.appointments.createIndex({ patientId: 1 })
db.appointments.createIndex({ doctorId: 1 })
db.appointments.createIndex({ appointmentDate: 1 })
```

### Caching Strategy
- Add Redis for frequently accessed data
- Cache patient records for 1 hour
- Cache appointment schedules for 30 minutes

### Load Balancing
- Use nginx as reverse proxy
- Distribute traffic across multiple BFF instances
- Use Docker Swarm or Kubernetes for orchestration

---

## Security Checklist

- [ ] Change JWT_SECRET in production
- [ ] Use strong MongoDB passwords
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS properly
- [ ] Use environment variables for sensitive data
- [ ] Enable firewalls and security groups
- [ ] Regular security updates
- [ ] Monitor logs for suspicious activity
- [ ] Implement rate limiting
- [ ] Add request validation

---

## Support & Resources

- Project Documentation: See README.md
- Architecture: See ARCHITECTURE.md
- API Docs: See individual service README.md files
- Docker Docs: https://docs.docker.com
- MongoDB Docs: https://docs.mongodb.com
- Node.js Best Practices: https://nodejs.org/en/docs/

---

**Last Updated:** April 10, 2026
**Version:** 1.0.0
