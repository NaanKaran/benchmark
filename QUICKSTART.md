# 🚀 Quick Start Guide - API Benchmark Pro

Get up and running with API Benchmark Pro in 5 minutes!

## 📋 Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Docker** & Docker Compose ([Download](https://www.docker.com/))
- **k6** Load testing tool ([Install Guide](https://k6.io/docs/getting-started/installation/))

### Install k6

```bash
# macOS (Homebrew)
brew install k6

# Windows (Chocolatey)
choco install k6

# Linux (Debian/Ubuntu)
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

---

## 🐳 Option 1: Docker Setup (Recommended)

### 1. Clone or Navigate to Project

```bash
cd d:\KK\benchmark
```

### 2. Start All Services

```bash
docker-compose up -d
```

This will start:
- ✅ MongoDB (port 27017)
- ✅ Backend API (port 3000)
- ✅ Frontend UI (port 5173)

### 3. Verify Services

```bash
# Check running containers
docker-compose ps

# View logs
docker-compose logs -f
```

### 4. Access the Application

- **Frontend UI**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api-docs (if Swagger UI is enabled)

---

## 💻 Option 2: Local Development Setup

### 1. Install All Dependencies

```bash
npm run install:all
```

This installs dependencies for:
- Root project
- Backend
- Frontend

### 2. Configure Environment

Create `.env` file in `backend/` directory:

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/benchmark
JWT_SECRET=your-secret-key-change-this
LOG_LEVEL=info
```

### 3. Start MongoDB

```bash
# Using Docker
docker run -d -p 27017:27017 --name benchmark-mongo mongo:7

# OR use local MongoDB installation
mongod --dbpath /path/to/data
```

### 4. Start Backend & Frontend

```bash
# From root directory
npm run dev
```

This starts both backend and frontend in parallel.

**OR** start them separately:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

---

## 🎯 Quick Test - Run Your First Benchmark

### Using the CLI

```bash
# Test with Petstore API (example)
npm run cli -- run --spec https://petstore.swagger.io/v2/swagger.json --scenarios load

# Test with local file
npm run cli -- run --spec ./examples/sample-specs/petstore.yaml --scenarios smoke,load

# Auto-discover and test
npm run cli -- run --url https://petstore.swagger.io/v2 --scenarios load
```

### Using the Web UI

1. Open http://localhost:5173
2. Click "New Benchmark"
3. Enter Swagger URL: `https://petstore.swagger.io/v2/swagger.json`
4. Select test scenarios (smoke, load, stress)
5. Click "Run Benchmark"
6. Watch real-time progress
7. View detailed report

### Using the API Directly

```bash
# Parse OpenAPI spec
curl -X POST http://localhost:3000/api/benchmark/parse \
  -H "Content-Type: application/json" \
  -d '{
    "spec": {
      "source": "url",
      "url": "https://petstore.swagger.io/v2/swagger.json"
    }
  }'

# Run benchmark
curl -X POST http://localhost:3000/api/benchmark/run \
  -H "Content-Type: application/json" \
  -d '{
    "spec": {
      "source": "url",
      "url": "https://petstore.swagger.io/v2/swagger.json"
    },
    "config": {
      "name": "Petstore Load Test",
      "scenarios": ["load"],
      "duration": "5m",
      "vus": 100
    }
  }'
```

---

## 📊 Understanding Results

After a benchmark completes, you'll see:

### Performance Grade (A-F)
- **A**: Excellent (p95 < 200ms, errors < 0.5%)
- **B**: Good (p95 < 500ms, errors < 1%)
- **C**: Acceptable (p95 < 1000ms, errors < 5%)
- **D**: Poor (p95 < 2000ms, errors < 10%)
- **F**: Failing (p95 > 2000ms or errors > 10%)

### Key Metrics
- **P95 Latency**: 95% of requests completed within this time
- **RPS**: Requests per second (throughput)
- **Error Rate**: Percentage of failed requests
- **Stability Score**: Overall reliability (0-100)

---

## 🔧 Common CLI Commands

### Run Different Test Scenarios

```bash
# Smoke test (quick validation, 5 VUs, 1 min)
npm run cli -- run --spec ./spec.yaml --scenarios smoke

# Load test (normal load, 100 VUs, 5 min)
npm run cli -- run --spec ./spec.yaml --scenarios load

# Stress test (find breaking point, up to 2000 VUs)
npm run cli -- run --spec ./spec.yaml --scenarios stress

# Spike test (sudden traffic surge)
npm run cli -- run --spec ./spec.yaml --scenarios spike

# Soak test (sustained load, 30 min)
npm run cli -- run --spec ./spec.yaml --scenarios soak

# Multiple scenarios
npm run cli -- run --spec ./spec.yaml --scenarios smoke,load,stress
```

### Custom Configuration

```bash
# Custom VUs and duration
npm run cli -- run \
  --spec ./spec.yaml \
  --scenarios load \
  --vus 200 \
  --duration 10m

# With performance thresholds
npm run cli -- run \
  --spec ./spec.yaml \
  --scenarios load \
  --threshold "p95<500" \
  --fail-on-threshold

# With authentication
npm run cli -- run \
  --spec ./spec.yaml \
  --scenarios load \
  --auth-type bearer \
  --auth-token "your-token-here"
```

### Compare Benchmarks

```bash
# Save benchmark results
npm run cli -- run --spec ./spec.yaml --scenarios load --out baseline.json

# After making changes, run again
npm run cli -- run --spec ./spec.yaml --scenarios load --out current.json

# Compare results
npm run cli -- compare --baseline baseline.json --current current.json
```

### Validate OpenAPI Spec

```bash
npm run cli -- validate --spec ./openapi.yaml
```

---

## 🎨 Using the Frontend UI

### 1. Upload or Enter Spec

- **URL**: Enter Swagger/OpenAPI URL
- **Auto-discover**: Enter base URL, we'll find the spec
- **Upload**: Drag & drop YAML/JSON file

### 2. Configure Test

- Select scenarios (smoke, load, stress, spike, soak)
- Adjust VUs (virtual users)
- Set duration
- Add authentication if needed
- Set performance thresholds (optional)

### 3. Run & Monitor

- Watch real-time progress
- See live metrics (RPS, latency, errors)
- View detailed results when complete

### 4. Analyze Results

- Performance grade and stability score
- Latency distribution charts
- Per-endpoint breakdown
- Error analysis
- Download reports (HTML, JSON, PDF)

### 5. Compare History

- View past benchmarks
- Compare with baseline
- Track performance trends
- Detect regressions

---

## 📁 Project Structure

```
d:\KK\benchmark\
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── parsers/   # OpenAPI parsing
│   │   ├── generators/ # k6 script generation
│   │   ├── runners/   # k6 execution
│   │   ├── models/    # MongoDB models
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
│
├── frontend/          # React + Vite UI
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── cli/               # Command-line tool
│   └── index.js
│
├── examples/          # Sample specs
│   └── sample-specs/
│       └── petstore.yaml
│
├── reports/           # Generated reports (gitignored)
├── docker-compose.yml # Docker setup
└── README.md          # Full documentation
```

---

## 🔥 Next Steps

### For Your Own API

1. **Export your OpenAPI spec** from your API framework:
   - Spring Boot: `/v3/api-docs`
   - NestJS: `/api-json`
   - FastAPI: `/openapi.json`
   - Express (swagger-jsdoc): `/swagger.json`

2. **Run a smoke test** to validate:
   ```bash
   npm run cli -- run --url https://your-api.com --scenarios smoke
   ```

3. **Run a full load test**:
   ```bash
   npm run cli -- run --url https://your-api.com --scenarios load
   ```

4. **Save as baseline** for future comparisons:
   ```bash
   npm run cli -- run --url https://your-api.com --scenarios load --out baseline.json
   ```

### CI/CD Integration

Add to your GitHub Actions:

```yaml
name: API Performance Test

on:
  pull_request:
    branches: [main]

jobs:
  benchmark:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install k6
        run: |
          sudo gpg -k
          sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
          echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
          sudo apt-get update
          sudo apt-get install k6

      - name: Install dependencies
        run: npm install

      - name: Run benchmark
        run: |
          npm run cli -- run \
            --spec ./openapi.yaml \
            --scenarios load \
            --threshold "p95<500" \
            --fail-on-threshold
```

---

## 🆘 Troubleshooting

### k6 not found

```bash
# Check if k6 is installed
k6 version

# If not, install it (see Prerequisites)
brew install k6  # macOS
```

### MongoDB connection failed

```bash
# Check if MongoDB is running
docker ps | grep mongo

# Start MongoDB
docker-compose up -d mongo

# Check logs
docker-compose logs mongo
```

### Port already in use

```bash
# Change ports in docker-compose.yml or .env
# Backend: PORT=3001
# Frontend: change vite.config.ts server.port
```

### Frontend can't connect to backend

Check `frontend/.env` or `vite.config.ts`:

```env
VITE_API_URL=http://localhost:3000/api
```

---

## 📚 Learn More

- **Full Documentation**: [README.md](README.md)
- **Architecture Guide**: [claude.md](claude.md)
- **k6 Documentation**: https://k6.io/docs/
- **OpenAPI Spec**: https://swagger.io/specification/

---

## 🤝 Need Help?

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)
- **Documentation**: [claude.md](claude.md)

---

**Happy Benchmarking! 🚀**
