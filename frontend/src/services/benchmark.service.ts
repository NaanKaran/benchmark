/**
 * Benchmark Service
 * API calls for benchmarking operations
 */

import apiService from './api.service';
import type {
  SpecSource,
  BenchmarkConfig,
  CreateBenchmarkRequest,
  ParsedSpec,
  BenchmarkProgress,
  BenchmarkResult,
  ApiResponse
} from '../types/benchmark.types';

class BenchmarkService {
  /**
   * Parse OpenAPI spec
   */
  async parseSpec(spec: SpecSource): Promise<ParsedSpec> {
    const response = await apiService.post<ApiResponse<ParsedSpec>>('/benchmark/parse', { spec });
    return response.data;
  }

  /**
   * Create and run benchmark
   */
  async runBenchmark(request: CreateBenchmarkRequest): Promise<BenchmarkResult> {
    const response = await apiService.post<ApiResponse<BenchmarkResult>>('/benchmark/run', request);
    return response.data;
  }

  /**
   * Get benchmark by ID
   */
  async getBenchmark(id: string): Promise<BenchmarkResult> {
    const response = await apiService.get<ApiResponse<BenchmarkResult>>(`/benchmark/${id}`);
    return response.data;
  }

  /**
   * Get benchmark progress
   */
  async getProgress(id: string): Promise<BenchmarkProgress> {
    const response = await apiService.get<ApiResponse<BenchmarkProgress>>(`/benchmark/${id}/progress`);
    return response.data;
  }

  /**
   * List all benchmarks
   */
  async listBenchmarks(limit = 20): Promise<BenchmarkResult[]> {
    const response = await apiService.get<ApiResponse<BenchmarkResult[]>>(`/benchmark?limit=${limit}`);
    return response.data;
  }

  /**
   * Delete benchmark
   */
  async deleteBenchmark(id: string): Promise<void> {
    await apiService.delete(`/benchmark/${id}`);
  }

  /**
   * Compare benchmarks
   */
  async compareBenchmarks(benchmarkId1: string, benchmarkId2: string): Promise<any> {
    const response = await apiService.post<ApiResponse<any>>('/benchmark/compare', {
      benchmarkId1,
      benchmarkId2,
    });
    return response.data;
  }

  /**
   * Validate OpenAPI spec
   */
  async validateSpec(spec: any): Promise<{ valid: boolean; errors?: string[] }> {
    const response = await apiService.post<ApiResponse<{ valid: boolean; errors?: string[] }>>('/benchmark/validate', { spec });
    return response.data;
  }

  /**
   * Poll benchmark until completed
   */
  async pollUntilComplete(id: string, onProgress?: (progress: BenchmarkProgress) => void): Promise<BenchmarkResult> {
    return new Promise((resolve, reject) => {
      const interval = setInterval(async () => {
        try {
          const progress = await this.getProgress(id);

          if (onProgress) {
            onProgress(progress);
          }

          if (progress.status === 'completed') {
            clearInterval(interval);
            const result = await this.getBenchmark(id);
            resolve(result);
          } else if (progress.status === 'failed') {
            clearInterval(interval);
            reject(new Error(progress.error || 'Benchmark failed'));
          }
        } catch (error) {
          clearInterval(interval);
          reject(error);
        }
      }, 2000); // Poll every 2 seconds
    });
  }
}

export default new BenchmarkService();
