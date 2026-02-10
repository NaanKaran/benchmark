# 🚀 START HERE - Quick Setup & Run Guide

**Everything is ready! Follow these steps to run your API Benchmark Pro.**

---

## ✅ Step 1: Verify Prerequisites

Make sure you have:

- ✅ Node.js 18+ installed
- ✅ k6 installed ([Installation guide](INSTALLATION.md))
- ✅ MongoDB running (Docker or local)

### Quick k6 Install:

```bash
# Windows (Chocolatey)
choco install k6

# macOS (Homebrew)
brew install k6

# Linux (see INSTALLATION.md)
```

---

## ✅ Step 2: Install Dependencies (DONE ✓)

**Already completed!** All dependencies are installed:
- ✅ Frontend: react, react-chartjs-2, chart.js, axios, js-yaml
- ✅ Backend: All TypeScript and API packages
- ✅ CLI: Commander, chalk, ora, axios

If you need to reinstall:
```bash
npm run install:all
```

---

## ✅ Step 3: Start MongoDB

### Option A: Using Docker (Recommended)

```bash
docker run -d -p 27017:27017 --name benchmark-mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:7
```

### Option B: Use Docker Compose

```bash
docker-compose up -d mongo
```

### Option C: Local MongoDB

If you have MongoDB installed locally, just make sure it's running on port 27017.

---

## ✅ Step 4: Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

The `.env` file should contain:

```env
NODE_ENV=development
PORT=3000
LOG_LEVEL=info
LOG_FORMAT=dev

# For Docker MongoDB
MONGODB_URI=mongodb://admin:password@localhost:27017/benchmark?authSource=admin

# For local MongoDB
# MONGODB_URI=mongodb://localhost:27017/benchmark

JWT_SECRET=your-secret-key-change-this
ORIGIN=http://localhost:5173
CREDENTIALS=true
```

---

## 🚀 Step 5: Start the Application

### **Method 1: VSCode (EASIEST)** ⭐

1. Open VSCode
2. Press **`F5`**
3. Select **"🚀 Full Stack (Backend + Frontend)"**
4. Wait for services to start (30 seconds)
5. Browser auto-opens to `http://localhost:5173`

### **Method 2: Command Line**

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### **Method 3: Docker Compose (All Services)**

```bash
docker-compose up -d
```

Then open: `http://localhost:5173`

---

## 🎯 Step 6: Try It Out!

### Quick Test with Petstore API

1. **Open** http://localhost:5173
2. **Click** "+ New Benchmark"
3. **Enter URL**: `https://petstore.swagger.io/v2/swagger.json`
4. **Click** "Parse Spec"
5. **Select** "Load Test" scenario
6. **Click** "Run Benchmark"
7. **Watch** live progress
8. **View** beautiful reports with charts!

### Or Use the CLI

```bash
npm run cli -- run --spec https://petstore.swagger.io/v2/swagger.json --scenarios smoke
```

---

## 📊 What You'll See

### Dashboard
- List of all benchmarks
- Performance grades (A-F)
- Quick metrics preview
- Create new benchmark button

### New Benchmark Wizard
1. **Upload Spec** - URL, file, or auto-discover
2. **Configure** - Select scenarios, set parameters
3. **Run** - Live progress with charts
4. **Results** - Comprehensive report

### Reports Include
- ⏱️ Latency metrics (avg, p50, p90, p95, p99)
- 📊 Throughput (RPS, total requests)
- ❌ Error rates and counts
- 📈 Interactive charts (Bar, Doughnut, Line)
- 🎖️ Performance grade (A-F)
- 📊 Stability score (0-100)
- 📥 Download options (HTML, PDF, JSON)

---

## 🔍 Verify Everything is Working

### Check Backend

```bash
curl http://localhost:3000/api/benchmark
```

Should return: `{"success":true,"data":[],"count":0}`

### Check Frontend

Open: `http://localhost:5173`

Should see: API Benchmark Pro dashboard

### Check MongoDB

```bash
# Docker
docker ps | grep mongo

# Should show running container
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to MongoDB"

**Solution:**
```bash
# Check if MongoDB is running
docker ps | grep mongo

# Start MongoDB if not running
docker run -d -p 27017:27017 --name benchmark-mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:7

# Or use docker-compose
docker-compose up -d mongo
```

### Issue: "Port 3000 already in use"

**Solution:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Issue: "k6: command not found"

**Solution:**
```bash
# Install k6
# Windows: choco install k6
# macOS: brew install k6
# Linux: see INSTALLATION.md

# Verify
k6 version
```

### Issue: "Module not found: react-chartjs-2"

**Solution:**
```bash
cd frontend
npm install
```

### Issue: Frontend shows blank page

**Solution:**
1. Check browser console for errors
2. Verify backend is running on port 3000
3. Check `.env` file in backend
4. Restart both services

---

## 📁 Project Structure

```
d:\KK\benchmark\
├── backend/          # Backend API (port 3000)
├── frontend/         # React UI (port 5173)
├── cli/              # Command-line tool
├── docker/           # Docker configs
├── examples/         # Sample API specs
├── reports/          # Generated reports
└── .vscode/          # VSCode configs
```

---

## 🎯 Common Tasks

### Run Full Stack
```bash
# VSCode: Press F5
# OR
npm run dev
```

### Run Backend Only
```bash
cd backend
npm run dev
```

### Run Frontend Only
```bash
cd frontend
npm run dev
```

### Run CLI Benchmark
```bash
npm run cli -- run --spec <URL> --scenarios load
```

### Run Tests
```bash
cd backend
npm test
```

### Build for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

### Docker Commands
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart services
docker-compose restart
```

---

## 📚 Documentation

- **[README.md](README.md)** - Complete project overview
- **[QUICKSTART.md](QUICKSTART.md)** - 5-minute quick start
- **[INSTALLATION.md](INSTALLATION.md)** - Detailed installation
- **[VSCODE_GUIDE.md](VSCODE_GUIDE.md)** - VSCode debugging guide
- **[UI_COMPLETE.md](UI_COMPLETE.md)** - Frontend UI guide
- **[claude.md](claude.md)** - Architecture reference

---

## 🎉 You're Ready!

**Your API Benchmark Pro is ready to use!**

### Next Steps:

1. ✅ Start the application (F5 in VSCode)
2. ✅ Try the Petstore API example
3. ✅ Benchmark your own API
4. ✅ Explore the reports and charts
5. ✅ Set up CI/CD integration (see QUICKSTART.md)

---

## 💡 Pro Tips

1. **Use VSCode F5** - Easiest way to run everything
2. **Try different scenarios** - smoke, load, stress, spike, soak
3. **Set performance budgets** - Add thresholds to fail builds
4. **Compare results** - Track performance over time
5. **Download reports** - Share with your team

---

## 🆘 Need Help?

- **VSCode issues**: See [VSCODE_GUIDE.md](VSCODE_GUIDE.md)
- **Installation issues**: See [INSTALLATION.md](INSTALLATION.md)
- **Usage questions**: See [QUICKSTART.md](QUICKSTART.md)
- **Architecture**: See [claude.md](claude.md)

---

**Ready to benchmark your APIs! 🚀📊**

Press F5 in VSCode and let's go!
