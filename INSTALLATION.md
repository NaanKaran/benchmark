# 🔧 Installation Guide - API Benchmark Pro

Complete installation instructions for all platforms.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required
- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm or yarn** - Comes with Node.js
- **k6** - Load testing tool ([Installation Guide](#k6-installation))

### Optional (for full experience)
- **Docker & Docker Compose** - [Download](https://www.docker.com/)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community) (if not using Docker)
- **Git** - [Download](https://git-scm.com/)

---

## 🚀 k6 Installation

k6 is the core load testing engine. You MUST install it for the benchmarking to work.

### Windows

#### Using Chocolatey (Recommended)
```powershell
choco install k6
```

#### Using Winget
```powershell
winget install k6 --source winget
```

#### Manual Installation
1. Download from [k6 GitHub Releases](https://github.com/grafana/k6/releases)
2. Extract the zip file
3. Add the k6.exe location to your PATH

### macOS

#### Using Homebrew (Recommended)
```bash
brew install k6
```

#### Manual Installation
```bash
# Download and install
curl -L https://github.com/grafana/k6/releases/download/v0.48.0/k6-v0.48.0-macos-amd64.zip -o k6.zip
unzip k6.zip
sudo mv k6 /usr/local/bin/
```

### Linux (Debian/Ubuntu)

```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

### Verify Installation

```bash
k6 version
# Should output something like: k6 v0.48.0
```

---

## 📦 Project Installation

### Option 1: Using Docker (Easiest)

**No need to install MongoDB or configure anything manually!**

```bash
# 1. Navigate to project directory
cd d:\KK\benchmark

# 2. Start all services
docker-compose up -d

# 3. Wait for services to be ready (30-60 seconds)
docker-compose logs -f

# 4. Access the application
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:3000
# - MongoDB: localhost:27017

# 5. Stop services when done
docker-compose down
```

### Option 2: Local Development Setup

#### Step 1: Install Dependencies

```bash
# From project root
cd d:\KK\benchmark

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install CLI dependencies
cd cli
npm install
cd ..
```

#### Step 2: Setup MongoDB

**Option A: Using Docker (Recommended)**
```bash
docker run -d -p 27017:27017 --name benchmark-mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:7
```

**Option B: Local MongoDB Installation**
- Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
- Install and start MongoDB service
- Default connection: `mongodb://localhost:27017`

#### Step 3: Configure Environment

```bash
# Create .env file in backend directory
cd backend
cp .env.example .env

# Edit .env file with your settings
# For Windows: notepad .env
# For Mac/Linux: nano .env
```

Edit `.env`:
```env
NODE_ENV=development
PORT=3000
LOG_LEVEL=info
LOG_FORMAT=dev

# If using local MongoDB
MONGODB_URI=mongodb://localhost:27017/benchmark

# If using Docker MongoDB
# MONGODB_URI=mongodb://admin:password@localhost:27017/benchmark?authSource=admin

JWT_SECRET=change-this-to-a-random-secret
ORIGIN=http://localhost:5173
CREDENTIALS=true
```

#### Step 4: Start Services

**Option A: Start All Services (Recommended)**
```bash
# From project root
npm run dev
```

This starts both backend and frontend concurrently.

**Option B: Start Services Separately**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
# Backend runs on http://localhost:3000
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

#### Step 5: Verify Installation

```bash
# Test backend
curl http://localhost:3000/api/benchmark

# Test CLI
npm run cli -- --version
```

---

## 🧪 Test Installation

### Quick Test with Sample API

```bash
# Using the CLI
npm run cli -- run --spec https://petstore.swagger.io/v2/swagger.json --scenarios smoke

# Expected output:
# ✔ Test script written
# ✔ k6 is installed
# ✔ Benchmark completed!
# 📊 Benchmark Results
# Name: Benchmark - Swagger Petstore
# Status: completed
# Grade: A/B/C/D/F
# ...
```

### Test Backend API

```bash
curl -X POST http://localhost:3000/api/benchmark/parse \
  -H "Content-Type: application/json" \
  -d '{
    "spec": {
      "source": "url",
      "url": "https://petstore.swagger.io/v2/swagger.json"
    }
  }'

# Expected: JSON response with parsed spec details
```

### Test Frontend

1. Open browser to http://localhost:5173
2. You should see the React application
3. (Note: Benchmark UI components need to be built)

---

## 🛠️ Troubleshooting

### "k6: command not found"

**Solution:**
```bash
# Verify k6 is in PATH
k6 version

# If not found, install k6 (see k6 Installation section above)
```

### "MongoDB connection failed"

**Solution:**
```bash
# Check if MongoDB is running
docker ps | grep mongo

# If using Docker, start MongoDB
docker-compose up -d mongo

# Check MongoDB logs
docker-compose logs mongo

# Test connection
mongosh mongodb://localhost:27017
```

### "Port 3000 already in use"

**Solution:**
```bash
# Option 1: Kill process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9

# Option 2: Change port in backend/.env
# PORT=3001
```

### "Port 5173 already in use"

**Solution:**
```bash
# Option 1: Kill process using port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5173 | xargs kill -9

# Option 2: Change port in frontend/vite.config.ts
# server: { port: 5174 }
```

### "Cannot find module '@/...'"

**Solution:**
```bash
# TypeScript path alias issue
cd backend
npm run build:tsc

# If still failing, check tsconfig.json paths configuration
```

### "Benchmark fails with 'k6 execution failed'"

**Solution:**
```bash
# Test k6 directly
k6 version

# Check k6 can execute scripts
echo 'import http from "k6/http"; export default function() { http.get("https://test.k6.io"); }' > test.js
k6 run test.js
rm test.js

# If k6 works but benchmarks fail, check backend logs
docker-compose logs backend
```

---

## 🔄 Updating the Application

### Update Dependencies

```bash
# Update root
npm update

# Update backend
cd backend
npm update
cd ..

# Update frontend
cd frontend
npm update
cd ..

# Update CLI
cd cli
npm update
cd ..
```

### Pull Latest Changes (if using Git)

```bash
git pull origin main

# Reinstall dependencies
npm run install:all
```

---

## 🧹 Cleanup

### Stop All Services

```bash
# If using Docker
docker-compose down

# If using local services
# Press Ctrl+C in each terminal
```

### Remove All Data

```bash
# Remove Docker volumes (deletes all benchmark data)
docker-compose down -v

# Remove node_modules (to free space)
rm -rf node_modules backend/node_modules frontend/node_modules cli/node_modules

# Remove build artifacts
rm -rf backend/dist frontend/dist
```

---

## 📚 Next Steps

After successful installation:

1. **Read the Quick Start Guide**: [QUICKSTART.md](QUICKSTART.md)
2. **Try the Example Specs**: Check `examples/sample-specs/`
3. **Run Your First Benchmark**: Use the CLI or API
4. **Build the Frontend UI**: Follow `claude.md` for architecture
5. **Integrate with Your CI/CD**: See GitHub Actions example in QUICKSTART.md

---

## 🆘 Getting Help

- **Installation Issues**: Check [Troubleshooting](#troubleshooting) section
- **Usage Questions**: See [QUICKSTART.md](QUICKSTART.md)
- **Architecture**: See [claude.md](claude.md)
- **k6 Issues**: https://k6.io/docs/
- **MongoDB Issues**: https://www.mongodb.com/docs/

---

## ✅ Installation Checklist

- [ ] Node.js 18+ installed
- [ ] npm/yarn available
- [ ] k6 installed and in PATH
- [ ] Docker installed (optional)
- [ ] MongoDB running (Docker or local)
- [ ] Project dependencies installed
- [ ] Backend .env configured
- [ ] Backend running on port 3000
- [ ] Frontend running on port 5173
- [ ] Successfully ran test benchmark
- [ ] CLI tool working

---

**Installation Complete! 🎉**

You're ready to start benchmarking your APIs!
