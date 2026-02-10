# 🔧 Troubleshooting Guide

Common issues and their solutions.

---

## Frontend Issues

### ❌ "Does not provide an export named 'AxiosInstance'"

**Problem:** TypeScript types imported as runtime values

**Solution:** Already fixed! Types are now imported with `type` keyword:
```typescript
import axios, { type AxiosInstance, type AxiosError } from 'axios';
```

### ❌ "Failed to resolve import 'react-chartjs-2'"

**Problem:** Dependencies not installed

**Solution:**
```bash
cd frontend
npm install
```

### ❌ Frontend shows blank page

**Problem:** Backend not running or CORS issue

**Solution:**
1. Check backend is running on port 3000
2. Verify `.env` in backend has: `ORIGIN=http://localhost:5173`
3. Check browser console for errors
4. Restart both services

### ❌ "Cannot find module" errors

**Problem:** Missing type definitions

**Solution:**
```bash
cd frontend
npm install --save-dev @types/js-yaml @types/node
```

### ❌ Charts not displaying

**Problem:** Chart.js not registered

**Solution:** Charts are pre-configured. If issue persists:
```typescript
// Already included in components
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  // ... other elements
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ...);
```

---

## Backend Issues

### ❌ "Cannot connect to MongoDB"

**Problem:** MongoDB not running

**Solution:**
```bash
# Start MongoDB with Docker
docker run -d -p 27017:27017 --name benchmark-mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:7

# Or use docker-compose
docker-compose up -d mongo

# Verify it's running
docker ps | grep mongo
```

### ❌ "Port 3000 already in use"

**Problem:** Another process using port 3000

**Solution:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Or change port in backend/.env
PORT=3001
```

### ❌ "Module not found" in backend

**Problem:** Dependencies not installed

**Solution:**
```bash
cd backend
npm install
```

### ❌ TypeScript compilation errors

**Problem:** TypeScript version mismatch or path aliases

**Solution:**
```bash
cd backend
npm run build:tsc

# If issues persist, check tsconfig.json paths
```

### ❌ "k6: command not found"

**Problem:** k6 not installed

**Solution:**
```bash
# Windows (Chocolatey)
choco install k6

# macOS (Homebrew)
brew install k6

# Linux
# See INSTALLATION.md for detailed instructions

# Verify
k6 version
```

---

## CLI Issues

### ❌ CLI command fails with "command not found"

**Problem:** CLI dependencies not installed

**Solution:**
```bash
cd cli
npm install
```

### ❌ "Cannot find module 'chalk'"

**Problem:** CLI dependencies not installed

**Solution:**
```bash
cd cli
npm install chalk ora commander axios js-yaml
```

### ❌ CLI hangs or doesn't show output

**Problem:** Backend not running or wrong API URL

**Solution:**
1. Make sure backend is running on port 3000
2. Check API_URL in cli/index.js
3. Try with verbose output

---

## Docker Issues

### ❌ "docker: command not found"

**Problem:** Docker not installed

**Solution:** Install Docker Desktop from https://www.docker.com/

### ❌ Docker container won't start

**Problem:** Port conflict or resource issue

**Solution:**
```bash
# Check what's using the port
netstat -ano | findstr :27017  # Windows
lsof -ti:27017                 # Mac/Linux

# Stop conflicting containers
docker stop $(docker ps -aq)

# Remove old containers
docker rm benchmark-mongo

# Try again
docker-compose up -d
```

### ❌ "Cannot connect to the Docker daemon"

**Problem:** Docker daemon not running

**Solution:**
1. Start Docker Desktop
2. Wait for it to fully start
3. Try command again

---

## VSCode Issues

### ❌ Breakpoints not hitting

**Problem:** Source maps not configured or debugging wrong process

**Solution:**
1. Use the correct debug configuration
2. Check `sourceMaps: true` in launch.json (already set)
3. Restart debug session
4. Verify file being debugged is actually executed

### ❌ "Cannot find runtime 'node'"

**Problem:** Node.js not in PATH

**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart VSCode
3. Verify: `node --version` in terminal

### ❌ Extensions not working

**Problem:** Extensions not installed

**Solution:**
1. Open VSCode
2. Go to Extensions (Ctrl+Shift+X)
3. Install recommended extensions:
   - ESLint
   - Prettier
   - TypeScript extension

---

## API/Network Issues

### ❌ "Network Error" in frontend

**Problem:** Backend not accessible or CORS

**Solution:**
1. Check backend is running: `curl http://localhost:3000/api/benchmark`
2. Check CORS settings in backend/.env
3. Check browser Network tab for actual error
4. Verify API_URL in frontend: `http://localhost:3000/api`

### ❌ "401 Unauthorized"

**Problem:** Authentication required

**Solution:**
For now, authentication is optional. If you get this:
1. Check if auth middleware is enabled
2. Provide token in request headers
3. Or disable auth for development

### ❌ "404 Not Found" for API endpoint

**Problem:** Route not registered or wrong URL

**Solution:**
1. Check backend/src/server.ts includes BenchmarkRoute
2. Verify endpoint: `curl http://localhost:3000/api/benchmark`
3. Check Network tab for actual URL being called

---

## Build/Compilation Issues

### ❌ TypeScript errors in IDE

**Problem:** Types not found or wrong version

**Solution:**
```bash
# Backend
cd backend
npm install --save-dev @types/node @types/express

# Frontend
cd frontend
npm install --save-dev @types/react @types/react-dom
```

### ❌ "SyntaxError: Unexpected token"

**Problem:** ES module syntax in Node.js

**Solution:**
1. Check `"type": "module"` in package.json (frontend)
2. Backend uses TypeScript, should compile correctly
3. Run `npm run build` to compile

### ❌ Build fails with memory error

**Problem:** Not enough memory for build

**Solution:**
```bash
# Increase Node memory
export NODE_OPTIONS="--max-old-space-size=4096"

# Or on Windows
set NODE_OPTIONS=--max-old-space-size=4096

# Then build
npm run build
```

---

## Performance Issues

### ❌ Frontend loads slowly

**Problem:** Dev mode bundles can be large

**Solution:**
- This is normal in development mode
- HMR (Hot Module Replacement) makes updates fast
- Production build will be optimized

### ❌ Backend API slow

**Problem:** No connection pooling or indexing

**Solution:**
1. Check MongoDB indexes are created
2. Verify MongoDB is running properly
3. Check backend logs for slow queries

---

## Database Issues

### ❌ "MongoServerError: Authentication failed"

**Problem:** Wrong credentials

**Solution:**
Update backend/.env:
```env
# For Docker MongoDB
MONGODB_URI=mongodb://admin:password@localhost:27017/benchmark?authSource=admin

# For local MongoDB (no auth)
MONGODB_URI=mongodb://localhost:27017/benchmark
```

### ❌ "Connection refused" to MongoDB

**Problem:** MongoDB not running or wrong port

**Solution:**
```bash
# Check if running
docker ps | grep mongo

# Start if not running
docker-compose up -d mongo

# Or start manually
docker run -d -p 27017:27017 --name benchmark-mongo mongo:7
```

---

## Testing Issues

### ❌ Tests fail with "Cannot find module"

**Problem:** Test dependencies not installed

**Solution:**
```bash
cd backend
npm install --save-dev jest @types/jest ts-jest
```

### ❌ "Port already in use" in tests

**Problem:** Test and dev server using same port

**Solution:**
1. Stop dev server before running tests
2. Or configure tests to use different port

---

## Quick Fixes

### Reset Everything

```bash
# Stop all processes
docker-compose down

# Remove node_modules
rm -rf node_modules backend/node_modules frontend/node_modules cli/node_modules

# Reinstall
npm run install:all

# Restart
docker-compose up -d
```

### Clear Caches

```bash
# Frontend
cd frontend
rm -rf node_modules/.vite
npm run dev

# Backend
cd backend
rm -rf dist
npm run build
```

### Fresh MongoDB

```bash
# Stop and remove
docker stop benchmark-mongo
docker rm benchmark-mongo

# Start fresh
docker run -d -p 27017:27017 --name benchmark-mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:7
```

---

## Getting Help

### Check Logs

```bash
# Backend logs
cd backend
npm run dev
# Watch terminal output

# Frontend logs
# Open browser DevTools Console (F12)

# Docker logs
docker-compose logs -f

# MongoDB logs
docker logs benchmark-mongo
```

### Verify Installation

```bash
# Node.js
node --version  # Should be 18+

# npm
npm --version

# k6
k6 version

# Docker
docker --version

# MongoDB
docker ps | grep mongo
```

### Common Commands

```bash
# Restart everything
docker-compose restart

# Check what's running
netstat -ano | findstr :3000  # Backend
netstat -ano | findstr :5173  # Frontend
netstat -ano | findstr :27017 # MongoDB

# Kill process on port
# Windows
taskkill /PID <PID> /F

# Mac/Linux
kill -9 <PID>
```

---

## Still Stuck?

1. **Check Documentation**:
   - [START_HERE.md](START_HERE.md) - Quick setup
   - [README.md](README.md) - Full docs
   - [VSCODE_GUIDE.md](VSCODE_GUIDE.md) - Debug help

2. **Check Logs**:
   - Backend terminal output
   - Frontend browser console
   - Docker logs

3. **Verify Setup**:
   - Node.js installed (v18+)
   - k6 installed
   - MongoDB running
   - Dependencies installed

4. **Try Clean Install**:
   ```bash
   npm run install:all
   docker-compose down
   docker-compose up -d
   ```

---

**Most issues are resolved by ensuring MongoDB is running and all dependencies are installed!** 🔧
