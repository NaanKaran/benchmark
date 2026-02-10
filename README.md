# 🚀 API Benchmark Pro

> Automated REST API benchmarking tool that generates comprehensive performance reports from OpenAPI/Swagger specs

## ✨ Features

- 📊 **Automatic Test Generation** - Parse OpenAPI/Swagger specs and auto-generate test scenarios
- 🔥 **Multiple Test Types** - Smoke, Load, Stress, Spike, and Soak tests
- 📈 **Detailed Reports** - HTML/PDF reports with charts and performance metrics
- 📦 **Historical Tracking** - Compare performance across deployments
- 🎯 **Performance Budgets** - Set thresholds and fail builds on regression
- 🐳 **Docker Ready** - Fully containerized setup
- 🖥️ **Web UI + CLI** - Use via browser or command line

## 🏗️ Architecture

```
User Input (URL/Spec) → Parser → Test Generator → k6 Runner → Analyzer → Report
```

## 📊 Metrics Collected

- Average, p90, p95, p99 latency
- Requests per second (RPS)
- Error rates and types
- Throughput
- Endpoint-specific performance
- Stability scores

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
docker-compose up -d
```

Access the UI at `http://localhost:3000`

### Using CLI

```bash
# Install dependencies
npm install

# Run benchmark
npm run cli -- run --spec https://petstore.swagger.io/v2/swagger.json --out report.html

# Run with custom config
npm run cli -- run --spec ./api-spec.yaml --duration 5m --vus 100
```

## 📖 Usage Examples

### 1. From Swagger URL
```bash
npm run cli -- run --spec https://api.example.com/swagger.json
```

### 2. From Local OpenAPI File
```bash
npm run cli -- run --spec ./openapi.yaml --out ./reports/
```

### 3. From Base URL (Auto-discovery)
```bash
npm run cli -- run --url https://api.example.com
```

### 4. With Custom Parameters
```bash
npm run cli -- run \
  --spec swagger.json \
  --duration 10m \
  --vus 200 \
  --ramp-up 2m \
  --threshold "p95<500"
```

## 🎯 Test Scenarios

| Test Type | Purpose | Default Config |
|-----------|---------|----------------|
| **Smoke** | Verify basic functionality | 1-5 VUs, 1min |
| **Load** | Test under expected load | 50-500 VUs, 5min |
| **Stress** | Find breaking point | 500-2000 VUs, 10min |
| **Spike** | Handle sudden traffic | 0-1000 VUs instant, 3min |
| **Soak** | Sustained load stability | 100 VUs, 30min |

## 📊 Report Format

### Summary
- Total endpoints tested
- Overall performance grade (A-F)
- Average latency, p95, p99
- Error rate
- Requests per second

### Detailed Metrics
- Per-endpoint breakdown
- Latency distribution graphs
- Error analysis
- Slowest endpoints ranking

### Historical Comparison
- Performance trends
- Regression detection
- Version comparison

## 🔧 Configuration

Create `benchmark.config.json`:

```json
{
  "thresholds": {
    "http_req_duration": ["p95<500", "p99<1000"],
    "http_req_failed": ["rate<0.01"]
  },
  "scenarios": {
    "load_test": {
      "executor": "ramping-vus",
      "startVUs": 0,
      "stages": [
        { "duration": "2m", "target": 100 },
        { "duration": "5m", "target": 100 },
        { "duration": "2m", "target": 0 }
      ]
    }
  },
  "reporting": {
    "formats": ["html", "json", "pdf"],
    "comparison": true,
    "charts": true
  }
}
```

## 🛠️ Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Load Testing**: k6
- **Parsing**: swagger-parser, openapi-typescript
- **Frontend**: React, TypeScript, Chart.js, TailwindCSS
- **Reports**: Handlebars, Puppeteer (PDF generation)
- **Database**: MongoDB (historical data)
- **Container**: Docker, Docker Compose

## 📁 Project Structure

```
api-benchmark-pro/
├── backend/
│   ├── src/
│   │   ├── parsers/           # OpenAPI/Swagger parsers
│   │   ├── generators/        # Test plan generators
│   │   ├── runners/           # k6 test execution
│   │   ├── analyzers/         # Result analysis
│   │   ├── reporters/         # Report generation
│   │   ├── database/          # MongoDB models
│   │   └── api/               # REST API endpoints
│   ├── tests/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   └── utils/
│   └── package.json
├── cli/
│   └── index.js               # CLI tool
├── docker/
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── docker-compose.yml
└── examples/
    └── sample-specs/          # Example API specs
```

## 🎯 Roadmap

- [x] OpenAPI 3.0 parsing
- [x] Basic load testing
- [x] HTML report generation
- [ ] GraphQL support
- [ ] WebSocket testing
- [ ] Multi-region testing
- [ ] APM integration (Datadog, New Relic)
- [ ] Performance budgets
- [ ] CI/CD plugins (GitHub Actions, GitLab CI)
- [ ] Real-time monitoring dashboard

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md)

## 📄 License

MIT License - see [LICENSE](LICENSE)

## 🙏 Credits

Built with ❤️ using k6, Node.js, and React
