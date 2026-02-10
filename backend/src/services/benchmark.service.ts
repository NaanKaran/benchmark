/**
 * Benchmark Service
 * Orchestrates the entire benchmarking workflow
 */

import { Service } from 'typedi';
import { BenchmarkModel, BenchmarkDocument } from '@/models/benchmark.model';
import { ApiSpecModel, ApiSpecDocument } from '@/models/apispec.model';
import OpenAPIParser, { ParsedSpec } from '@/parsers/openapi.parser';
import K6ScriptGenerator, { K6Config, TestScenario } from '@/generators/k6.script.generator';
import K6Runner from '@/runners/k6.runner';
import { logger } from '@utils/logger';
import * as crypto from 'crypto';

export interface BenchmarkRequest {
  spec: {
    source: 'url' | 'file' | 'object' | 'auto-discover';
    url?: string;
    filePath?: string;
    data?: any;
  };
  config: {
    name?: string;
    scenarios: string[];
    duration?: string;
    vus?: number;
    rampUp?: string;
    baseUrl?: string;
    selectedEndpoints?: string[];
    thresholds?: Record<string, string[]>;
    auth?: K6Config['auth'];
  };
  userId?: string;
}

@Service()
export class BenchmarkService {
  /**
   * Parse OpenAPI spec
   */
  async parseSpec(request: BenchmarkRequest['spec'], userId?: string): Promise<ApiSpecDocument> {
    logger.info('Parsing OpenAPI spec');

    let parsedSpec: ParsedSpec;

    switch (request.source) {
      case 'url':
        if (!request.url) throw new Error('URL is required for source type "url"');
        parsedSpec = await OpenAPIParser.parse(request.url);
        break;

      case 'file':
        if (!request.filePath) throw new Error('File path is required for source type "file"');
        parsedSpec = await OpenAPIParser.parse(request.filePath);
        break;

      case 'object':
        if (!request.data) throw new Error('Data is required for source type "object"');
        parsedSpec = await OpenAPIParser.parse(request.data);
        break;

      case 'auto-discover':
        if (!request.url) throw new Error('Base URL is required for auto-discovery');
        const discovered = await OpenAPIParser.autoDiscover(request.url);
        if (!discovered) throw new Error('Could not auto-discover OpenAPI spec');
        parsedSpec = discovered;
        break;

      default:
        throw new Error(`Unknown source type: ${request.source}`);
    }

    // Calculate hash for deduplication
    const hash = this.calculateSpecHash(parsedSpec.rawSpec);

    // Check if spec already exists
    let apiSpec = await ApiSpecModel.findOne({ hash });

    if (!apiSpec) {
      // Create new spec record
      apiSpec = await ApiSpecModel.create({
        name: parsedSpec.title,
        version: parsedSpec.version,
        description: parsedSpec.description,
        baseUrl: parsedSpec.baseUrl,
        servers: parsedSpec.servers,
        spec: parsedSpec.rawSpec,
        endpoints: parsedSpec.endpoints.map(e => ({
          path: e.path,
          method: e.method,
          operationId: e.operationId,
          summary: e.summary,
          tags: e.tags,
          requiresAuth: e.requiresAuth,
        })),
        securitySchemes: parsedSpec.securitySchemes,
        userId,
        source: {
          type: request.source === 'auto-discover' ? 'url' : request.source,
          value: request.url || request.filePath || 'uploaded',
        },
        hash,
      });

      logger.info(`Created new API spec: ${apiSpec._id}`);
    } else {
      logger.info(`Using existing API spec: ${apiSpec._id}`);
    }

    return apiSpec;
  }

  /**
   * Create and run benchmark
   */
  async runBenchmark(request: BenchmarkRequest): Promise<BenchmarkDocument> {
    logger.info('Starting benchmark');

    // Parse spec
    const apiSpec = await this.parseSpec(request.spec, request.userId);

    // Create benchmark record
    const benchmark = await BenchmarkModel.create({
      specId: apiSpec._id,
      userId: request.userId,
      name: request.config.name || `Benchmark - ${apiSpec.name}`,
      status: 'pending',
      config: {
        scenarios: request.config.scenarios,
        duration: request.config.duration,
        vus: request.config.vus,
        thresholds: request.config.thresholds,
        auth: request.config.auth,
      },
      progress: 0,
    });

    logger.info(`Created benchmark record: ${benchmark._id}`);

    // Run benchmark in background
    this.executeBenchmark(benchmark._id.toString(), apiSpec, request.config).catch(error => {
      logger.error(`Benchmark ${benchmark._id} failed:`, error);
    });

    return benchmark;
  }

  /**
   * Execute benchmark (async)
   */
  private async executeBenchmark(benchmarkId: string, apiSpec: ApiSpecDocument, config: BenchmarkRequest['config']): Promise<void> {
    try {
      // Update status to running
      await BenchmarkModel.findByIdAndUpdate(benchmarkId, {
        status: 'running',
        startedAt: new Date(),
        progress: 5,
      });

      // Parse full spec
      const parsedSpec = await OpenAPIParser.parse(apiSpec.spec);

      // Generate k6 script
      const k6Config: K6Config = {
        scenarios: this.buildScenarios(config.scenarios),
        thresholds: config.thresholds,
        baseUrl: config.baseUrl || apiSpec.baseUrl || apiSpec.servers?.[0] || '',
        selectedEndpoints: config.selectedEndpoints,
        auth: config.auth,
      };

      const script = K6ScriptGenerator.generate(parsedSpec, k6Config);

      logger.info(`Generated k6 script for benchmark ${benchmarkId}`);

      // Update progress
      await BenchmarkModel.findByIdAndUpdate(benchmarkId, { progress: 10 });

      // Run k6 test
      const result = await K6Runner.run(script, {
        onProgress: async (progress, metrics) => {
          await BenchmarkModel.findByIdAndUpdate(benchmarkId, {
            progress: 10 + Math.floor(progress * 0.8), // 10% to 90%
          });
        },
      });

      // Process results
      const processedResults = {
        success: result.success,
        duration: result.duration,
        summary: {
          totalRequests: result.metrics.http_reqs,
          avgLatency: result.metrics.http_req_duration.avg,
          p50Latency: result.metrics.http_req_duration.med,
          p90Latency: result.metrics.http_req_duration.p90,
          p95Latency: result.metrics.http_req_duration.p95,
          p99Latency: result.metrics.http_req_duration.p99,
          minLatency: result.metrics.http_req_duration.min,
          maxLatency: result.metrics.http_req_duration.max,
          errorRate: result.metrics.http_req_failed.rate,
          errorCount: result.metrics.http_req_failed.count,
          successRate: 1 - result.metrics.http_req_failed.rate,
          rps: result.metrics.http_reqs / (result.duration / 1000),
          vus: result.metrics.vus_max,
          iterations: result.metrics.iterations,
          dataReceived: result.metrics.data_received,
          dataSent: result.metrics.data_sent,
        },
        endpoints: result.endpoints || [],
        thresholdsPassed: result.success,
        failedThresholds: [], // TODO: Extract from k6 output
      };

      // Update benchmark with results
      const updatedBenchmark = await BenchmarkModel.findByIdAndUpdate(
        benchmarkId,
        {
          status: 'completed',
          progress: 100,
          results: processedResults,
          completedAt: new Date(),
        },
        { new: true },
      );

      // Calculate performance metrics
      if (updatedBenchmark) {
        updatedBenchmark.performanceGrade = updatedBenchmark.calculatePerformanceGrade();
        updatedBenchmark.stabilityScore = updatedBenchmark.calculateStabilityScore();
        await updatedBenchmark.save();
      }

      logger.info(`Benchmark ${benchmarkId} completed successfully`);
    } catch (error) {
      logger.error(`Benchmark ${benchmarkId} failed:`, error);

      await BenchmarkModel.findByIdAndUpdate(benchmarkId, {
        status: 'failed',
        error: error.message,
        completedAt: new Date(),
      });
    }
  }

  /**
   * Build test scenarios from scenario names
   */
  private buildScenarios(scenarioNames: string[]): TestScenario[] {
    const scenarios: TestScenario[] = [];

    for (const name of scenarioNames) {
      switch (name) {
        case 'smoke':
          scenarios.push({ name: 'smoke', executor: 'constant-vus' });
          break;
        case 'load':
          scenarios.push({ name: 'load', executor: 'ramping-vus' });
          break;
        case 'stress':
          scenarios.push({ name: 'stress', executor: 'ramping-vus' });
          break;
        case 'spike':
          scenarios.push({ name: 'spike', executor: 'ramping-vus' });
          break;
        case 'soak':
          scenarios.push({ name: 'soak', executor: 'constant-vus' });
          break;
      }
    }

    return scenarios;
  }

  /**
   * Get benchmark by ID
   */
  async getBenchmark(benchmarkId: string): Promise<BenchmarkDocument | null> {
    return BenchmarkModel.findById(benchmarkId).populate('specId');
  }

  /**
   * List benchmarks
   */
  async listBenchmarks(userId?: string, limit = 20): Promise<BenchmarkDocument[]> {
    const query = userId ? { userId } : {};
    return BenchmarkModel.find(query).sort({ createdAt: -1 }).limit(limit).populate('specId');
  }

  /**
   * Delete benchmark
   */
  async deleteBenchmark(benchmarkId: string): Promise<boolean> {
    const result = await BenchmarkModel.findByIdAndDelete(benchmarkId);
    return !!result;
  }

  /**
   * Compare two benchmarks
   */
  async compareBenchmarks(benchmarkId1: string, benchmarkId2: string): Promise<any> {
    const [bench1, bench2] = await Promise.all([BenchmarkModel.findById(benchmarkId1), BenchmarkModel.findById(benchmarkId2)]);

    if (!bench1 || !bench2) {
      throw new Error('One or both benchmarks not found');
    }

    if (!bench1.results || !bench2.results) {
      throw new Error('One or both benchmarks have no results');
    }

    const comparison = {
      benchmark1: {
        id: bench1._id,
        name: bench1.name,
        date: bench1.createdAt,
        results: bench1.results.summary,
      },
      benchmark2: {
        id: bench2._id,
        name: bench2.name,
        date: bench2.createdAt,
        results: bench2.results.summary,
      },
      differences: {
        avgLatency: this.calculatePercentageDiff(bench1.results.summary.avgLatency, bench2.results.summary.avgLatency),
        p95Latency: this.calculatePercentageDiff(bench1.results.summary.p95Latency, bench2.results.summary.p95Latency),
        errorRate: this.calculatePercentageDiff(bench1.results.summary.errorRate, bench2.results.summary.errorRate),
        rps: this.calculatePercentageDiff(bench1.results.summary.rps, bench2.results.summary.rps),
      },
      regression: this.detectRegression(bench1.results.summary, bench2.results.summary),
    };

    return comparison;
  }

  /**
   * Calculate percentage difference
   */
  private calculatePercentageDiff(value1: number, value2: number): number {
    if (value1 === 0) return 0;
    return ((value2 - value1) / value1) * 100;
  }

  /**
   * Detect performance regression
   */
  private detectRegression(baseline: any, current: any): { hasRegression: boolean; details: string[] } {
    const details: string[] = [];
    let hasRegression = false;

    // Check latency regression (> 10% increase)
    if (current.p95Latency > baseline.p95Latency * 1.1) {
      hasRegression = true;
      details.push(`P95 latency increased by ${this.calculatePercentageDiff(baseline.p95Latency, current.p95Latency).toFixed(2)}%`);
    }

    // Check error rate regression (> 50% increase)
    if (current.errorRate > baseline.errorRate * 1.5) {
      hasRegression = true;
      details.push(`Error rate increased by ${this.calculatePercentageDiff(baseline.errorRate, current.errorRate).toFixed(2)}%`);
    }

    // Check RPS regression (> 10% decrease)
    if (current.rps < baseline.rps * 0.9) {
      hasRegression = true;
      details.push(`RPS decreased by ${Math.abs(this.calculatePercentageDiff(baseline.rps, current.rps)).toFixed(2)}%`);
    }

    return { hasRegression, details };
  }

  /**
   * Calculate spec hash for deduplication
   */
  private calculateSpecHash(spec: any): string {
    const specString = JSON.stringify(spec);
    return crypto.createHash('sha256').update(specString).digest('hex');
  }

  /**
   * Validate OpenAPI spec
   */
  async validateSpec(spec: any): Promise<{ valid: boolean; errors?: string[] }> {
    try {
      const isValid = await OpenAPIParser.validate(spec);
      return { valid: isValid };
    } catch (error) {
      return {
        valid: false,
        errors: [error.message],
      };
    }
  }
}

export default BenchmarkService;
