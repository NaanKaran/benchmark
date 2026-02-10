/**
 * Comparison Service
 * Compare multiple API benchmarks across performance, reliability, and cost metrics
 */

import { Service } from 'typedi';
import { BenchmarkModel, BenchmarkDocument } from '@/models/benchmark.model';
import { ComparisonMetrics, ComparisonResult, EndpointComparison } from '@/dtos/comparison.dto';
import { logger } from '@utils/logger';

@Service()
export class ComparisonService {
  /**
   * Compare multiple benchmarks
   */
  async compareBenchmarks(
    benchmarkIds: string[],
    name?: string,
    description?: string,
  ): Promise<ComparisonResult> {
    if (benchmarkIds.length < 2) {
      throw new Error('At least 2 benchmarks are required for comparison');
    }

    logger.info(`Comparing ${benchmarkIds.length} benchmarks`);

    // Fetch all benchmarks
    const benchmarks = await BenchmarkModel.find({
      _id: { $in: benchmarkIds },
      status: 'completed',
    });

    if (benchmarks.length !== benchmarkIds.length) {
      throw new Error('One or more benchmarks not found or not completed');
    }

    // Verify all benchmarks have results
    const benchmarksWithResults = benchmarks.filter(b => b.results?.summary);
    if (benchmarksWithResults.length !== benchmarks.length) {
      throw new Error('All benchmarks must have completed results');
    }

    // Extract metrics from each benchmark
    const metricsArray: ComparisonMetrics[] = benchmarks.map(b => this.extractMetrics(b));

    // Determine winners in each category
    const winner = this.determineWinners(metricsArray);

    // Calculate differences vs baseline (first benchmark)
    const baseline = metricsArray[0];
    const differences = metricsArray.slice(1).map(metric => ({
      benchmarkId: metric.benchmarkId,
      vsBaseline: {
        latencyDiff: this.calculatePercentageDiff(baseline.p95Latency, metric.p95Latency),
        rpsDiff: this.calculatePercentageDiff(baseline.rps, metric.rps),
        errorRateDiff: this.calculatePercentageDiff(baseline.errorRate, metric.errorRate),
      },
    }));

    // Generate recommendations
    const recommendations = this.generateRecommendations(metricsArray, winner);

    return {
      id: `comparison_${Date.now()}`,
      name: name || `Comparison of ${benchmarks.length} APIs`,
      description,
      benchmarks: metricsArray,
      winner,
      differences,
      recommendations,
      createdAt: new Date(),
    };
  }

  /**
   * Compare specific endpoints across benchmarks
   */
  async compareEndpoints(benchmarkIds: string[]): Promise<EndpointComparison[]> {
    const benchmarks = await BenchmarkModel.find({
      _id: { $in: benchmarkIds },
      status: 'completed',
    });

    if (benchmarks.length < 2) {
      throw new Error('At least 2 benchmarks required');
    }

    // Build a map of all unique endpoints
    const endpointMap = new Map<string, EndpointComparison>();

    benchmarks.forEach(benchmark => {
      const endpoints = benchmark.results?.endpoints || [];

      endpoints.forEach(endpoint => {
        const key = `${endpoint.method}:${endpoint.path}`;

        if (!endpointMap.has(key)) {
          endpointMap.set(key, {
            path: endpoint.path,
            method: endpoint.method,
            benchmarks: [],
            winner: '',
          });
        }

        endpointMap.get(key)!.benchmarks.push({
          benchmarkId: benchmark._id.toString(),
          avgLatency: endpoint.avgLatency,
          p95: endpoint.p95,
          errorRate: endpoint.errorRate,
          requestCount: endpoint.requestCount,
        });
      });
    });

    // Determine winner for each endpoint
    const endpointComparisons: EndpointComparison[] = [];

    endpointMap.forEach(comparison => {
      if (comparison.benchmarks.length > 1) {
        // Find benchmark with best p95 latency
        const bestBenchmark = comparison.benchmarks.reduce((best, current) =>
          current.p95 < best.p95 ? current : best,
        );
        comparison.winner = bestBenchmark.benchmarkId;
        endpointComparisons.push(comparison);
      }
    });

    return endpointComparisons;
  }

  /**
   * Extract metrics from a benchmark document
   */
  private extractMetrics(benchmark: BenchmarkDocument): ComparisonMetrics {
    const summary = benchmark.results!.summary;

    return {
      benchmarkId: benchmark._id.toString(),
      benchmarkName: benchmark.name,
      createdAt: benchmark.createdAt,

      // Latency metrics
      p50Latency: summary.p50Latency,
      p90Latency: summary.p90Latency,
      p95Latency: summary.p95Latency,
      p99Latency: summary.p99Latency,
      avgLatency: summary.avgLatency,
      minLatency: summary.minLatency,
      maxLatency: summary.maxLatency,

      // Throughput
      rps: summary.rps,
      totalRequests: summary.totalRequests,

      // Reliability
      errorRate: summary.errorRate,
      successRate: summary.successRate,
      errorCount: summary.errorCount,

      // Resource usage
      vus: summary.vus,
      iterations: summary.iterations,
      dataReceived: summary.dataReceived,
      dataSent: summary.dataSent,

      // Scores
      performanceGrade: benchmark.performanceGrade,
      stabilityScore: benchmark.stabilityScore,
    };
  }

  /**
   * Determine winners in each category
   */
  private determineWinners(metrics: ComparisonMetrics[]): {
    overall: string;
    latency: string;
    throughput: string;
    reliability: string;
  } {
    // Best latency (lowest p95)
    const bestLatency = metrics.reduce((best, current) =>
      current.p95Latency < best.p95Latency ? current : best,
    );

    // Best throughput (highest RPS)
    const bestThroughput = metrics.reduce((best, current) => (current.rps > best.rps ? current : best));

    // Best reliability (lowest error rate)
    const bestReliability = metrics.reduce((best, current) =>
      current.errorRate < best.errorRate ? current : best,
    );

    // Overall winner (best stability score)
    const overall = metrics.reduce((best, current) => {
      const bestScore = best.stabilityScore || 0;
      const currentScore = current.stabilityScore || 0;
      return currentScore > bestScore ? current : best;
    });

    return {
      overall: overall.benchmarkId,
      latency: bestLatency.benchmarkId,
      throughput: bestThroughput.benchmarkId,
      reliability: bestReliability.benchmarkId,
    };
  }

  /**
   * Calculate percentage difference
   */
  private calculatePercentageDiff(baseline: number, current: number): number {
    if (baseline === 0) return 0;
    return ((current - baseline) / baseline) * 100;
  }

  /**
   * Generate recommendations based on comparison
   */
  private generateRecommendations(metrics: ComparisonMetrics[], winner: any): string[] {
    const recommendations: string[] = [];

    // Find the overall winner
    const overallWinner = metrics.find(m => m.benchmarkId === winner.overall);
    const latencyWinner = metrics.find(m => m.benchmarkId === winner.latency);
    const throughputWinner = metrics.find(m => m.benchmarkId === winner.throughput);
    const reliabilityWinner = metrics.find(m => m.benchmarkId === winner.reliability);

    // Overall recommendation
    if (overallWinner) {
      recommendations.push(
        `🏆 **Overall Winner**: ${overallWinner.benchmarkName} with stability score of ${overallWinner.stabilityScore}/100`,
      );
    }

    // Latency insights
    if (latencyWinner) {
      const latencyDiff = metrics.map(m => m.p95Latency);
      const maxLatency = Math.max(...latencyDiff);
      const minLatency = Math.min(...latencyDiff);
      const improvement = ((maxLatency - minLatency) / maxLatency) * 100;

      if (improvement > 20) {
        recommendations.push(
          `⚡ ${latencyWinner.benchmarkName} has ${improvement.toFixed(0)}% better P95 latency (${latencyWinner.p95Latency.toFixed(2)}ms vs ${maxLatency.toFixed(2)}ms)`,
        );
      }
    }

    // Throughput insights
    if (throughputWinner) {
      const rpsDiff = metrics.map(m => m.rps);
      const maxRps = Math.max(...rpsDiff);
      const minRps = Math.min(...rpsDiff);
      const improvement = ((maxRps - minRps) / minRps) * 100;

      if (improvement > 20) {
        recommendations.push(
          `🚀 ${throughputWinner.benchmarkName} handles ${improvement.toFixed(0)}% more requests per second (${throughputWinner.rps.toFixed(0)} RPS)`,
        );
      }
    }

    // Reliability insights
    if (reliabilityWinner) {
      const hasHighErrorRate = metrics.some(m => m.errorRate > 0.05);
      if (hasHighErrorRate) {
        recommendations.push(
          `✅ ${reliabilityWinner.benchmarkName} has the best reliability with ${(reliabilityWinner.errorRate * 100).toFixed(2)}% error rate`,
        );
      }
    }

    // Resource efficiency
    const mostEfficient = metrics.reduce((best, current) => {
      const bestRatio = best.rps / best.vus;
      const currentRatio = current.rps / current.vus;
      return currentRatio > bestRatio ? current : best;
    });

    recommendations.push(
      `💰 ${mostEfficient.benchmarkName} is most resource-efficient with ${(mostEfficient.rps / mostEfficient.vus).toFixed(2)} RPS per virtual user`,
    );

    // Cost-benefit analysis
    const baseline = metrics[0];
    metrics.slice(1).forEach(metric => {
      const latencyImprovement = ((baseline.p95Latency - metric.p95Latency) / baseline.p95Latency) * 100;
      const rpsImprovement = ((metric.rps - baseline.rps) / baseline.rps) * 100;

      if (Math.abs(latencyImprovement) > 30 || Math.abs(rpsImprovement) > 30) {
        recommendations.push(
          `📊 Switching from ${baseline.benchmarkName} to ${metric.benchmarkName} would ${latencyImprovement > 0 ? 'improve' : 'degrade'} latency by ${Math.abs(latencyImprovement).toFixed(0)}% and ${rpsImprovement > 0 ? 'increase' : 'decrease'} throughput by ${Math.abs(rpsImprovement).toFixed(0)}%`,
        );
      }
    });

    return recommendations;
  }

  /**
   * Get comparison summary statistics
   */
  getSummaryStats(metrics: ComparisonMetrics[]): {
    latency: { min: number; max: number; avg: number; spread: number };
    throughput: { min: number; max: number; avg: number; spread: number };
    reliability: { min: number; max: number; avg: number };
  } {
    const latencies = metrics.map(m => m.p95Latency);
    const throughputs = metrics.map(m => m.rps);
    const reliabilities = metrics.map(m => m.successRate);

    return {
      latency: {
        min: Math.min(...latencies),
        max: Math.max(...latencies),
        avg: latencies.reduce((a, b) => a + b, 0) / latencies.length,
        spread: Math.max(...latencies) - Math.min(...latencies),
      },
      throughput: {
        min: Math.min(...throughputs),
        max: Math.max(...throughputs),
        avg: throughputs.reduce((a, b) => a + b, 0) / throughputs.length,
        spread: Math.max(...throughputs) - Math.min(...throughputs),
      },
      reliability: {
        min: Math.min(...reliabilities),
        max: Math.max(...reliabilities),
        avg: reliabilities.reduce((a, b) => a + b, 0) / reliabilities.length,
      },
    };
  }
}

export default ComparisonService;
