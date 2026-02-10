/**
 * Benchmark Types
 * Shared types for benchmark operations
 */

export interface SpecSource {
  source: 'url' | 'file' | 'object' | 'auto-discover';
  url?: string;
  filePath?: string;
  data?: any;
}

export interface EndpointInfo {
  path: string;
  method: string;
  summary?: string;
  operationId?: string;
  tags?: string[];
}

export interface BenchmarkConfig {
  name?: string;
  scenarios: string[];
  duration?: string;
  vus?: number;
  rampUp?: string;
  baseUrl?: string; // Override the base URL from the spec
  thresholds?: Record<string, string[]>;
  selectedEndpoints?: string[]; // Array of "METHOD /path" strings
  auth?: {
    type: 'bearer' | 'apiKey' | 'basic' | 'oauth2';
    token?: string;
    apiKey?: string;
    header?: string;
    username?: string;
    password?: string;
  };
}

export interface CreateBenchmarkRequest {
  spec: SpecSource;
  config: BenchmarkConfig;
}

export interface ParsedSpec {
  id: string;
  name: string;
  version: string;
  description?: string;
  baseUrl?: string;
  servers?: string[];
  endpointCount: number;
  hasAuthentication: boolean;
  authTypes: string[];
  endpoints?: EndpointInfo[];
}

export interface BenchmarkProgress {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  error?: string;
}

export interface BenchmarkResult {
  _id: string;
  name: string;
  status: string;
  progress: number;
  config: BenchmarkConfig;
  results?: {
    success: boolean;
    duration: number;
    summary: {
      totalRequests: number;
      avgLatency: number;
      p50Latency: number;
      p90Latency: number;
      p95Latency: number;
      p99Latency: number;
      minLatency: number;
      maxLatency: number;
      errorRate: number;
      errorCount: number;
      successRate: number;
      rps: number;
      vus: number;
      iterations: number;
      dataReceived: number;
      dataSent: number;
    };
    endpoints?: Array<{
      path: string;
      method: string;
      avgLatency: number;
      p95: number;
      errorRate: number;
      requestCount: number;
    }>;
    thresholdsPassed: boolean;
    failedThresholds?: string[];
  };
  performanceGrade?: 'A' | 'B' | 'C' | 'D' | 'F';
  stabilityScore?: number;
  reportUrls?: {
    html?: string;
    json?: string;
    pdf?: string;
  };
  createdAt: string;
  completedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}