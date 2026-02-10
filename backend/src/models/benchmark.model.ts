/**
 * Benchmark Model
 * MongoDB model for storing benchmark test results
 */

import { model, Schema, Document } from 'mongoose';

export interface BenchmarkDocument extends Document {
  specId: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  config: {
    scenarios: string[];
    duration?: string;
    vus?: number;
    thresholds?: Record<string, string[]>;
    auth?: any;
  };
  progress: number;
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
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const benchmarkSchema = new Schema(
  {
    specId: {
      type: Schema.Types.ObjectId,
      ref: 'ApiSpec',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Allow anonymous benchmarks
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed'],
      default: 'pending',
      required: true,
    },
    config: {
      scenarios: {
        type: [String],
        required: true,
        default: ['load'],
      },
      duration: String,
      vus: Number,
      thresholds: Schema.Types.Mixed,
      auth: Schema.Types.Mixed,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    results: {
      success: Boolean,
      duration: Number,
      summary: {
        totalRequests: Number,
        avgLatency: Number,
        p50Latency: Number,
        p90Latency: Number,
        p95Latency: Number,
        p99Latency: Number,
        minLatency: Number,
        maxLatency: Number,
        errorRate: Number,
        errorCount: Number,
        successRate: Number,
        rps: Number,
        vus: Number,
        iterations: Number,
        dataReceived: Number,
        dataSent: Number,
      },
      endpoints: [
        {
          path: String,
          method: String,
          avgLatency: Number,
          p95: Number,
          errorRate: Number,
          requestCount: Number,
        },
      ],
      thresholdsPassed: Boolean,
      failedThresholds: [String],
    },
    performanceGrade: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'F'],
    },
    stabilityScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    reportUrls: {
      html: String,
      json: String,
      pdf: String,
    },
    error: String,
    startedAt: Date,
    completedAt: Date,
  },
  {
    timestamps: true,
  },
);

// Indexes
benchmarkSchema.index({ specId: 1, createdAt: -1 });
benchmarkSchema.index({ userId: 1, createdAt: -1 });
benchmarkSchema.index({ status: 1 });

// Virtual for duration
benchmarkSchema.virtual('testDuration').get(function () {
  if (this.startedAt && this.completedAt) {
    return this.completedAt.getTime() - this.startedAt.getTime();
  }
  return null;
});

// Method to calculate performance grade
benchmarkSchema.methods.calculatePerformanceGrade = function (): 'A' | 'B' | 'C' | 'D' | 'F' {
  if (!this.results?.summary) return 'F';

  const { p95Latency, errorRate, successRate } = this.results.summary;

  let score = 100;

  // Latency scoring (40% weight)
  if (p95Latency > 2000) score -= 40;
  else if (p95Latency > 1000) score -= 30;
  else if (p95Latency > 500) score -= 20;
  else if (p95Latency > 200) score -= 10;

  // Error rate scoring (40% weight)
  if (errorRate > 0.1) score -= 40;
  else if (errorRate > 0.05) score -= 30;
  else if (errorRate > 0.01) score -= 20;
  else if (errorRate > 0.005) score -= 10;

  // Success rate scoring (20% weight)
  if (successRate < 0.9) score -= 20;
  else if (successRate < 0.95) score -= 10;
  else if (successRate < 0.99) score -= 5;

  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

// Method to calculate stability score
benchmarkSchema.methods.calculateStabilityScore = function (): number {
  if (!this.results?.summary) return 0;

  const { p95Latency, avgLatency, errorRate, successRate } = this.results.summary;

  // Reliability score (0-100)
  const reliabilityScore = successRate * 100;

  // Performance score (0-100)
  const targetLatency = 500; // ms
  const performanceScore = Math.max(0, 100 - (p95Latency / targetLatency) * 50);

  // Consistency score (0-100)
  const variance = p95Latency - avgLatency;
  const consistencyScore = Math.max(0, 100 - (variance / avgLatency) * 100);

  // Weighted average
  const stabilityScore = reliabilityScore * 0.4 + performanceScore * 0.4 + consistencyScore * 0.2;

  return Math.round(Math.min(100, Math.max(0, stabilityScore)));
};

export const BenchmarkModel = model<BenchmarkDocument>('Benchmark', benchmarkSchema);
