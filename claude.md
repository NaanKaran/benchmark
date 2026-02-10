# 🤖 Claude Code - API Benchmark Pro Feature Reference

> Comprehensive feature documentation for Claude Code agents working on this project

## 📋 Project Overview

**API Benchmark Pro** is an automated REST API benchmarking tool that:
- Parses OpenAPI/Swagger specifications
- Auto-generates comprehensive performance test scenarios
- Executes load tests using k6
- Generates detailed HTML/PDF/JSON reports
- Tracks performance over time (historical comparison)
- Provides CI/CD integration for automated performance regression detection

## 🎯 Core Philosophy

**"For any project I create, I should have a benchmark report"**

This tool acts as your **Performance CI/CD Pipeline** - just like you run unit tests, you run performance benchmarks automatically to ensure your APIs don't degrade over time.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INPUT                               │
│  (Swagger URL | OpenAPI File | Base URL + Auto-discovery)       │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                    API SPEC PARSER                               │
│  • Validates OpenAPI 2.0/3.0/3.1                                │
│  • Resolves $ref and extracts endpoints                         │
│  • Identifies auth requirements (JWT, API Key, OAuth)           │
│  • Generates sample payloads from schemas                       │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                  TEST PLAN GENERATOR                             │
│  • Smoke Tests (1-5 VUs, 1min)                                  │
│  • Load Tests (50-500 VUs, 5min)                                │
│  • Stress Tests (500-2000 VUs, 10min)                           │
│  • Spike Tests (0-1000 VUs instant, 3min)                       │
│  • Soak Tests (100 VUs sustained, 30min)                        │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                    K6 TEST RUNNER                                │
│  • Executes generated k6 scripts                                │
│  • Collects real-time metrics                                   │
│  • Handles authentication flows                                 │
│  • Manages virtual users and scenarios                          │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                   METRICS ANALYZER                               │
│  • Aggregates results (avg, p90, p95, p99 latency)             │
│  • Calculates RPS, error rates, throughput                      │
│  • Identifies bottlenecks and slow endpoints                    │
│  • Generates stability scores                                   │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                  REPORT GENERATOR                                │
│  • HTML reports with interactive charts                         │
│  • JSON reports for CI/CD integration                           │
│  • PDF reports for stakeholders                                 │
│  • Historical comparison graphs                                 │
└────────────────────────┬────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│              HISTORICAL TRACKING (MongoDB)                       │
│  • Store all benchmark results                                  │
│  • Compare performance across versions                          │
│  • Detect performance regressions                               │
│  • Track trends over time                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
api-benchmark-pro/
├── backend/                          # Node.js + Express + TypeScript backend
│   ├── src/
│   │   ├── parsers/                  # 🔍 OpenAPI/Swagger parsers
│   │   │   ├── openapi.parser.ts     # Main OpenAPI parser (swagger-parser)
│   │   │   ├── endpoint.extractor.ts # Extract endpoints, methods, params
│   │   │   └── payload.generator.ts  # Generate sample request payloads
│   │   │
│   │   ├── generators/               # ⚙️ Test plan generators
│   │   │   ├── k6.script.generator.ts # Generate k6 JavaScript test scripts
│   │   │   ├── scenario.builder.ts   # Build test scenarios (smoke/load/stress)
│   │   │   └── auth.handler.ts       # Handle auth in test scripts
│   │   │
│   │   ├── runners/                  # 🚀 Test execution
│   │   │   ├── k6.runner.ts          # Execute k6 tests
│   │   │   ├── metrics.collector.ts  # Real-time metrics collection
│   │   │   └── executor.service.ts   # Manage test execution lifecycle
│   │   │
│   │   ├── analyzers/                # 📊 Result analysis
│   │   │   ├── metrics.analyzer.ts   # Analyze k6 output metrics
│   │   │   ├── bottleneck.detector.ts # Identify slow endpoints
│   │   │   └── score.calculator.ts   # Calculate stability scores
│   │   │
│   │   ├── reporters/                # 📄 Report generation
│   │   │   ├── html.reporter.ts      # Generate HTML reports
│   │   │   ├── pdf.reporter.ts       # Generate PDF (Puppeteer)
│   │   │   ├── json.reporter.ts      # Generate JSON reports
│   │   │   └── chart.generator.ts    # Create charts (Chart.js)
│   │   │
│   │   ├── models/                   # 🗄️ MongoDB models
│   │   │   ├── users.model.ts        # (Existing) User model
│   │   │   ├── benchmark.model.ts    # NEW: Benchmark run records
│   │   │   ├── api-spec.model.ts     # NEW: Stored API specifications
│   │   │   └── threshold.model.ts    # NEW: Performance thresholds
│   │   │
│   │   ├── controllers/              # 🎮 Route controllers
│   │   │   ├── auth.controller.ts    # (Existing) Auth endpoints
│   │   │   ├── users.controller.ts   # (Existing) User management
│   │   │   └── benchmark.controller.ts # NEW: Benchmark endpoints
│   │   │
│   │   ├── routes/                   # 🛣️ API routes
│   │   │   ├── auth.route.ts         # (Existing) Auth routes
│   │   │   ├── users.route.ts        # (Existing) User routes
│   │   │   └── benchmark.route.ts    # NEW: Benchmark routes
│   │   │
│   │   ├── services/                 # 🔧 Business logic
│   │   │   ├── auth.service.ts       # (Existing) Auth service
│   │   │   ├── users.service.ts      # (Existing) User service
│   │   │   └── benchmark.service.ts  # NEW: Orchestration service
│   │   │
│   │   ├── dtos/                     # 📦 Data transfer objects
│   │   │   ├── users.dto.ts          # (Existing) User DTOs
│   │   │   └── benchmark.dto.ts      # NEW: Benchmark DTOs
│   │   │
│   │   ├── interfaces/               # 📝 TypeScript interfaces
│   │   ├── middlewares/              # 🛡️ Express middlewares
│   │   ├── utils/                    # 🔨 Utility functions
│   │   ├── config/                   # ⚙️ Configuration
│   │   ├── database/                 # 🗄️ MongoDB connection
│   │   └── app.ts                    # Express app setup
│   │
│   ├── tests/                        # 🧪 Backend tests
│   ├── Dockerfile                    # Docker for backend
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                         # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── benchmark/
│   │   │   │   ├── SpecUploader.tsx  # Upload OpenAPI spec
│   │   │   │   ├── TestConfigurator.tsx # Configure test parameters
│   │   │   │   ├── LiveMetrics.tsx   # Real-time test metrics
│   │   │   │   ├── ReportViewer.tsx  # View generated reports
│   │   │   │   └── HistoryChart.tsx  # Historical comparison
│   │   │   └── common/               # Shared components
│   │   │
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx         # Main dashboard
│   │   │   ├── NewBenchmark.tsx      # Create new benchmark
│   │   │   ├── BenchmarkHistory.tsx  # View past benchmarks
│   │   │   └── Reports.tsx           # Report gallery
│   │   │
│   │   ├── services/
│   │   │   ├── api.service.ts        # Axios API client
│   │   │   └── benchmark.service.ts  # Benchmark API calls
│   │   │
│   │   ├── utils/                    # Utility functions
│   │   ├── hooks/                    # Custom React hooks
│   │   └── main.tsx                  # App entry point
│   │
│   ├── public/                       # Static assets
│   ├── Dockerfile                    # Docker for frontend
│   ├── package.json
│   └── vite.config.ts
│
├── cli/                              # 🖥️ Command-line interface
│   ├── index.js                      # Main CLI entry
│   ├── commands/
│   │   ├── run.js                    # Run benchmark command
│   │   ├── compare.js                # Compare benchmarks
│   │   └── validate.js               # Validate spec
│   └── package.json
│
├── docker/                           # 🐳 Docker configuration
│   ├── docker-compose.yml            # Multi-service setup
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── Dockerfile.k6                 # k6 container
│
├── examples/                         # 📚 Example files
│   ├── sample-specs/
│   │   ├── petstore.yaml             # Petstore API spec
│   │   ├── stripe.yaml               # Stripe API spec
│   │   └── github.yaml               # GitHub API spec
│   ├── configs/
│   │   └── benchmark.config.json     # Example config
│   └── reports/                      # Sample reports
│
├── reports/                          # 📊 Generated reports (gitignored)
├── .env.example                      # Environment variables template
├── .gitignore
├── README.md                         # Main documentation
├── claude.md                         # This file
└── package.json                      # Root package.json
```

---

## 🔑 Key Features

### 1. **Multi-Format Spec Support**
- ✅ OpenAPI 3.0, 3.1
- ✅ Swagger 2.0
- ✅ Auto-discovery from base URL (e.g., `/swagger.json`, `/openapi.yaml`)
- ✅ Local file upload (YAML/JSON)
- ✅ Remote URL fetching

### 2. **Automatic Test Scenarios**

| Test Type | Purpose | Default Config | When to Use |
|-----------|---------|----------------|-------------|
| **Smoke** | Verify basic functionality | 1-5 VUs, 1min | Quick sanity check |
| **Load** | Test under expected traffic | 50-500 VUs, 5min | Normal operations |
| **Stress** | Find breaking point | 500-2000 VUs, 10min | Capacity planning |
| **Spike** | Handle sudden traffic surges | 0-1000 VUs instant, 3min | Black Friday, launches |
| **Soak** | Sustained load stability | 100 VUs, 30min | Memory leaks, resource exhaustion |

### 3. **Comprehensive Metrics**

**Response Time Metrics:**
- Average latency
- p50, p90, p95, p99 latency
- Min/Max response times

**Throughput Metrics:**
- Requests per second (RPS)
- Bytes transferred
- Request/response sizes

**Error Metrics:**
- HTTP error rates (4xx, 5xx)
- Timeout rates
- Connection failures

**Endpoint Analysis:**
- Slowest endpoints ranking
- Endpoints with highest error rates
- Resource-intensive operations

### 4. **Smart Payload Generation**

The parser automatically generates realistic request payloads from OpenAPI schemas:

```typescript
// From OpenAPI schema
{
  "type": "object",
  "properties": {
    "email": { "type": "string", "format": "email" },
    "age": { "type": "integer", "minimum": 18 }
  }
}

// Generated payload
{
  "email": "test@example.com",
  "age": 25
}
```

### 5. **Authentication Support**

- **API Key** (header, query param)
- **Bearer Token** (JWT)
- **Basic Auth**
- **OAuth 2.0** (client credentials flow)
- Custom headers

### 6. **Report Types**

**HTML Report:**
- Interactive charts (latency, RPS, errors)
- Endpoint breakdown tables
- Color-coded performance grades
- Responsive design

**JSON Report:**
- Machine-readable format
- CI/CD integration
- Programmatic analysis

**PDF Report:**
- Executive summaries
- Stakeholder presentations
- Archival purposes

### 7. **Historical Tracking**

Store all benchmark results in MongoDB to:
- Track performance trends over time
- Compare before/after deployments
- Detect regressions automatically
- Generate trend graphs

### 8. **Performance Budgets**

Set thresholds and fail builds if exceeded:

```json
{
  "thresholds": {
    "http_req_duration": ["p95<500", "p99<1000"],
    "http_req_failed": ["rate<0.01"],
    "http_reqs": ["rate>100"]
  }
}
```

---

## 🔄 Complete Workflow

### Option A: Web UI Workflow

1. **Upload Spec**
   - User uploads OpenAPI file or provides URL
   - Frontend sends to `/api/benchmark/parse`

2. **Configure Test**
   - User selects test scenarios (smoke/load/stress)
   - Adjusts parameters (duration, VUs, ramp-up)
   - Sets authentication if needed

3. **Run Benchmark**
   - Frontend calls `/api/benchmark/run`
   - Backend generates k6 script
   - k6 executes test
   - Real-time metrics stream via WebSocket/SSE

4. **View Report**
   - Backend generates HTML/JSON/PDF
   - Frontend displays interactive report
   - Option to download or share

5. **Historical Comparison**
   - View past benchmarks
   - Compare with current run
   - Identify regressions

### Option B: CLI Workflow

```bash
# Quick run
npm run cli -- run --spec https://api.example.com/swagger.json

# Advanced configuration
npm run cli -- run \
  --spec ./openapi.yaml \
  --scenarios load,stress \
  --duration 10m \
  --vus 200 \
  --threshold "p95<500" \
  --out ./reports/my-api-$(date +%s).html

# Compare with previous
npm run cli -- compare \
  --current ./reports/latest.json \
  --baseline ./reports/baseline.json
```

### Option C: CI/CD Integration

**GitHub Actions Example:**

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

      - name: Run API Benchmark
        run: |
          npm install
          npm run cli -- run \
            --spec ./api-spec.yaml \
            --threshold "p95<500" \
            --out report.json

      - name: Check Performance Budget
        run: |
          # Fail if thresholds exceeded
          if grep -q "\"failed\":true" report.json; then
            echo "Performance budget exceeded!"
            exit 1
          fi
```

---

## 🚀 API Endpoints

### Backend Routes

```
POST   /api/benchmark/parse          # Parse OpenAPI spec
POST   /api/benchmark/run            # Run benchmark
GET    /api/benchmark/:id            # Get benchmark result
GET    /api/benchmark/               # List all benchmarks
DELETE /api/benchmark/:id            # Delete benchmark
GET    /api/benchmark/:id/report     # Download report (HTML/PDF/JSON)
POST   /api/benchmark/compare        # Compare two benchmarks
GET    /api/benchmark/:id/metrics    # Get detailed metrics
POST   /api/benchmark/validate       # Validate spec without running
```

### Request/Response Examples

**POST /api/benchmark/run**

```json
{
  "spec": {
    "source": "url",
    "url": "https://petstore.swagger.io/v2/swagger.json"
  },
  "config": {
    "scenarios": ["smoke", "load"],
    "duration": "5m",
    "vus": 100,
    "rampUp": "1m",
    "thresholds": {
      "http_req_duration": ["p95<500"]
    },
    "auth": {
      "type": "bearer",
      "token": "${API_TOKEN}"
    }
  }
}
```

**Response:**

```json
{
  "id": "bench_abc123",
  "status": "running",
  "progress": 45,
  "metrics": {
    "currentRPS": 120,
    "avgLatency": 245,
    "errorRate": 0.02
  },
  "estimatedCompletion": "2025-01-20T10:35:00Z"
}
```

---

## 💾 Database Models

### Benchmark Model

```typescript
{
  _id: ObjectId,
  specId: ObjectId,              // Reference to API spec
  status: 'pending' | 'running' | 'completed' | 'failed',
  config: {
    scenarios: string[],
    duration: string,
    vus: number,
    thresholds: object
  },
  results: {
    summary: {
      totalRequests: number,
      avgLatency: number,
      p95Latency: number,
      errorRate: number,
      rps: number
    },
    endpoints: [{
      path: string,
      method: string,
      avgLatency: number,
      p95: number,
      errorRate: number,
      rps: number
    }],
    charts: {
      latencyGraph: string,      // Base64 or URL
      rpsGraph: string,
      errorGraph: string
    }
  },
  reportUrls: {
    html: string,
    json: string,
    pdf: string
  },
  createdAt: Date,
  completedAt: Date,
  createdBy: ObjectId            // User who ran it
}
```

### API Spec Model

```typescript
{
  _id: ObjectId,
  name: string,
  version: string,
  spec: object,                  // Full OpenAPI spec
  endpoints: [{
    path: string,
    method: string,
    summary: string,
    requiresAuth: boolean
  }],
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🎨 Frontend Components

### Key React Components

**SpecUploader.tsx**
- Drag-and-drop file upload
- URL input
- Auto-discovery option
- Validation feedback

**TestConfigurator.tsx**
- Scenario selection (checkboxes)
- Duration slider
- VUs input
- Threshold builder

**LiveMetrics.tsx**
- Real-time RPS gauge
- Latency line chart
- Error rate indicator
- Progress bar

**ReportViewer.tsx**
- Tabbed interface (Summary, Endpoints, Charts, Raw)
- Download buttons (HTML, PDF, JSON)
- Share link generator

**HistoryChart.tsx**
- Line chart showing latency trends
- Comparison selector
- Regression highlights

---

## 🧪 Testing Strategy

### Backend Tests

```
backend/src/test/
├── parsers.test.ts          # Test OpenAPI parsing
├── generators.test.ts       # Test k6 script generation
├── runners.test.ts          # Test k6 execution
├── analyzers.test.ts        # Test metrics analysis
└── integration.test.ts      # End-to-end tests
```

### Frontend Tests

```
frontend/src/__tests__/
├── components/              # Component tests
└── services/                # Service tests
```

---

## 🐳 Docker Setup

**docker-compose.yml:**

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/benchmark
    depends_on:
      - mongo
      - k6

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend

  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

  k6:
    image: grafana/k6:latest
    volumes:
      - ./reports:/reports

volumes:
  mongo-data:
```

---

## 📊 Metrics Calculation Logic

### Stability Score (0-100)

```typescript
function calculateStabilityScore(results) {
  const reliabilityScore = 100 - (results.errorRate * 100);
  const performanceScore = results.p95 < 500 ? 100 : 100 - ((results.p95 - 500) / 10);
  const consistencyScore = 100 - (results.stdDev / results.avg * 100);

  return (reliabilityScore + performanceScore + consistencyScore) / 3;
}
```

### Performance Grade (A-F)

```typescript
function getPerformanceGrade(score: number): string {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}
```

---

## 🔧 Configuration Files

### benchmark.config.json

```json
{
  "defaults": {
    "duration": "5m",
    "vus": 100,
    "rampUp": "1m"
  },
  "thresholds": {
    "http_req_duration": ["p95<500", "p99<1000"],
    "http_req_failed": ["rate<0.01"]
  },
  "scenarios": {
    "smoke": {
      "executor": "constant-vus",
      "vus": 5,
      "duration": "1m"
    },
    "load": {
      "executor": "ramping-vus",
      "stages": [
        { "duration": "2m", "target": 100 },
        { "duration": "5m", "target": 100 },
        { "duration": "2m", "target": 0 }
      ]
    }
  },
  "reporting": {
    "formats": ["html", "json"],
    "includeCharts": true,
    "saveHistory": true
  }
}
```

---

## 🚀 Bonus Features (Future Enhancements)

### Phase 2: Advanced Testing
- [ ] GraphQL API support
- [ ] WebSocket testing
- [ ] gRPC testing
- [ ] Multi-region testing (simulate traffic from different geos)

### Phase 3: Integration
- [ ] APM integration (New Relic, Datadog, Prometheus)
- [ ] Slack/Discord notifications
- [ ] GitHub/GitLab CI plugins
- [ ] Kubernetes load testing

### Phase 4: Intelligence
- [ ] AI-powered bottleneck detection
- [ ] Auto-tuning recommendations
- [ ] Predictive performance modeling
- [ ] Cost optimization suggestions (cloud resources)

### Phase 5: Security
- [ ] OWASP API Security testing
- [ ] Rate limit detection
- [ ] Authentication bypass detection
- [ ] Sensitive data exposure scanning

---

## 📝 Usage Examples

### Example 1: Quick Benchmark

```bash
npm run cli -- run --spec https://petstore.swagger.io/v2/swagger.json
```

### Example 2: Custom Configuration

```bash
npm run cli -- run \
  --spec ./api-spec.yaml \
  --scenarios load,stress \
  --duration 10m \
  --vus 200 \
  --threshold "p95<500" \
  --auth bearer:${TOKEN}
```

### Example 3: CI/CD Integration

```bash
# Run and fail if thresholds exceeded
npm run cli -- run \
  --spec ./openapi.yaml \
  --threshold "p95<500,p99<1000,error_rate<0.01" \
  --fail-on-threshold
```

### Example 4: Compare Benchmarks

```bash
npm run cli -- compare \
  --baseline ./reports/v1.0.0.json \
  --current ./reports/v1.1.0.json \
  --regression-threshold 10%
```

---

## 🎯 Success Criteria

A successful benchmark report should include:

✅ **Summary Section**
- Total endpoints tested
- Overall performance grade (A-F)
- Average latency, p95, p99
- Total requests, RPS
- Error rate

✅ **Detailed Metrics**
- Per-endpoint breakdown
- Latency distribution graphs
- Error analysis
- Slowest endpoints ranking

✅ **Visual Charts**
- Latency over time
- RPS over time
- Error rate spikes
- Virtual users ramping

✅ **Historical Comparison** (if available)
- Performance trends
- Regression detection
- Version comparison

✅ **Recommendations**
- Identified bottlenecks
- Optimization suggestions
- Scaling recommendations

---

## 🤝 Contributing Guide for Claude Agents

When working on this project:

1. **Always check existing structure** before adding new files
2. **Follow TypeScript conventions** - use interfaces, proper types
3. **Update this claude.md** if you add major features
4. **Write tests** for new functionality
5. **Keep the architecture clean** - parsers don't run tests, runners don't generate reports
6. **Use the todo list** to track progress
7. **Document new endpoints** in this file
8. **Update README.md** for user-facing changes

---

## 📚 Key Dependencies

**Backend:**
- `swagger-parser` - Parse and validate OpenAPI specs
- `k6` - Load testing tool (external binary)
- `mongoose` - MongoDB ODM
- `handlebars` - HTML template engine
- `puppeteer` - PDF generation
- `chartjs-node-canvas` - Server-side chart generation

**Frontend:**
- `react` + `react-router-dom` - UI framework
- `axios` - HTTP client
- `chart.js` / `recharts` - Data visualization
- `tailwindcss` - Styling

---

## 🔗 Useful Links

- [k6 Documentation](https://k6.io/docs/)
- [OpenAPI Specification](https://swagger.io/specification/)
- [swagger-parser GitHub](https://github.com/APIDevTools/swagger-parser)
- [Express Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)

---

## 🎓 Learning Resources

**For understanding k6:**
- k6 load testing guide: https://k6.io/docs/test-types/load-testing/
- k6 script examples: https://k6.io/docs/examples/

**For OpenAPI:**
- OpenAPI 3.0 tutorial: https://swagger.io/docs/specification/about/
- Swagger Editor: https://editor.swagger.io/

---

**Last Updated:** 2025-01-20
**Maintained by:** Claude Code Agents
