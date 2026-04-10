# Quick Start Guide

## For Windows Users

### Option 1: Automatic Setup (Recommended)

1. **Run the setup script:**
```powershell
.\setup.bat
```

2. **Start each service in separate terminals:**
```powershell
# Terminal 1
cd services\auth-service
npm run dev

# Terminal 2
cd services\patient-service
npm run dev

# Terminal 3
cd services\appointment-service
npm run dev

# Terminal 4
cd services\billing-service
npm run dev

# Terminal 5
cd bff\web
npm run dev

# Terminal 6
cd frontend
npm start
```

### Option 2: Docker (One Command)

```powershell
docker-compose up --build
```

Then open: http://localhost:3000

---

## For macOS/Linux Users

### Option 1: Automatic Setup

1. **Make setup script executable:**
```bash
chmod +x setup.sh
```

2. **Run the setup script:**
```bash
./setup.sh
```

3. **Start all services simultaneously:**
```bash
chmod +x start-all.sh
./start-all.sh
```

### Option 2: Docker (One Command)

```bash
docker-compose up --build
```

---

## For All Users: Manual Setup

### Prerequisites Check
```bash
node --version    # Should be v16 or higher
npm --version     # Should be v8 or higher
docker --version  # For Docker deployment
```

### Step 1: Install Dependencies
```bash
# Windows
setup.bat

# macOS/Linux
./setup.sh
```

### Step 2: Ensure MongoDB is Running

**Windows:**
```powershell
# If installed as service
net start MongoDB

# Or run mongod manually
mongod
```

**macOS (with Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongodb
```

**Docker:**
```bash
docker run -d -p 27017:27017 mongo:latest
```

### Step 3: Start Services

**Development Mode:**
Open 6 terminals and run:
```bash
# Terminal 1
cd services/auth-service && npm run dev

# Terminal 2
cd services/patient-service && npm run dev

# Terminal 3
cd services/appointment-service && npm run dev

# Terminal 4
cd services/billing-service && npm run dev

# Terminal 5
cd bff/web && npm run dev

# Terminal 6
cd frontend && npm start
```

**Production Mode with Docker:**
```bash
docker-compose up --build
```

### Step 4: Access the Application

Open your browser and go to: **http://localhost:3000**

---

## Test Your Setup

### 1. Frontend loads
- [ ] Check http://localhost:3000

### 2. Create an account
- [ ] Click "Register here"
- [ ] Fill in the form with test data
- [ ] Submit

### 3. Login
- [ ] Use credentials you just created
- [ ] Should see dashboard

### 4. Test features
- [ ] View Dashboard
- [ ] Add Patient (if admin/receptionist)
- [ ] Create Appointment
- [ ] Create Invoice

### 5. API endpoints check
```bash
# Windows
curl http://localhost:5001/health
curl http://localhost:5000/health

# macOS/Linux
curl http://localhost:5001/health
curl http://localhost:5000/health
```

---

## Troubleshooting

### "Port already in use" Error

**Windows:**
```powershell
# Find process using port
netstat -ano | findstr :5000

# Kill process (Replace PID with actual PID)
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 <PID>
```

### MongoDB Connection Error

```bash
# Check if MongoDB is running
mongosh

# If not installed, download from:
# https://www.mongodb.com/try/download/community
```

### CORS Errors

- Ensure WEB_BFF is running on port 5000
- Check .env files are properly set
- Clear browser cache

### Blank Page on Frontend

1. Check console for errors (F12)
2. Verify BFF is running: `curl http://localhost:5000/health`
3. Check if frontend is built: `npm run build` in frontend folder

---

## Common Commands

```bash
# View service status
ps aux | grep npm        # macOS/Linux
tasklist | findstr npm   # Windows

# View logs
npm run dev              # Will show logs

# Stop all services
pkill -f "npm run dev"   # macOS/Linux
taskkill /F /IM node.exe # Windows

# Clear npm cache
npm cache clean --force

# Rebuild Docker images
docker-compose down
docker system prune -a
docker-compose up --build
```

---

## Next Steps

1. **Explore the code:**
   - Frontend: `frontend/src`
   - Services: `services/*/src`

2. **Customize:**
   - Update colors in `frontend/tailwind.config.js`
   - Add more API endpoints in services

3. **Deploy:**
   - Follow `DEPLOYMENT.md` for AWS/production setup
   - Use Docker for containerized deployment

4. **Read Documentation:**
   - `README.md` - Project overview
   - `ARCHITECTURE.md` - System design
   - `DEPLOYMENT.md` - Production deployment

---

## Support

Having issues? Check:
1. .env files are properly configured
2. MongoDB is running
3. All ports are available
4. Node.js version is 16+
5. Check service logs for errors

For detailed help, see `DEPLOYMENT.md`
