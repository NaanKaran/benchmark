/**
 * Comparison DTOs
 * Data transfer objects for API comparison operations
 */

import { IsString, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateComparisonDto {
  @IsArray()
  @IsString({ each: true })
  benchmarkIds: string[];

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class ComparisonMetrics {
  benchmarkId: string;
  benchmarkName: string;
  createdAt: Date;

  // Performance metrics
  p50Latency: number;
  p90Latency: number;
  p95Latency: number;
  p99Latency: number;
  avgLatency: number;
  minLatency: number;
  maxLatency: number;

  // Throughput
  rps: number;
  totalRequests: number;

  // Reliability
  errorRate: number;
  successRate: number;
  errorCount: number;

  // Resource usage (if available)
  vus: number;
  iterations: number;
  dataReceived: number;
  dataSent: number;

  // Scores
  performanceGrade?: string;
  stabilityScore?: number;
}

export class ComparisonResult {
  id: string;
  name: string;
  description?: string;
  benchmarks: ComparisonMetrics[];
  winner: {
    overall: string; // benchmarkId of overall winner
    latency: string; // Best latency
    throughput: string; // Best RPS
    reliability: string; // Best success rate
  };
  differences: {
    benchmarkId: string;
    vsBaseline: {
      latencyDiff: number; // Percentage difference
      rpsDiff: number;
      errorRateDiff: number;
    };
  }[];
  recommendations: string[];
  createdAt: Date;
}

export class EndpointComparison {
  path: string;
  method: string;
  benchmarks: {
    benchmarkId: string;
    avgLatency: number;
    p95: number;
    errorRate: number;
    requestCount: number;
  }[];
  winner: string; // benchmarkId with best performance
}
