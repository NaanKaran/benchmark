/**
 * Benchmark Routes
 * API routes for benchmarking operations
 */

import { Router } from 'express';
import { BenchmarkController } from '@/controllers/benchmark.controller';
import { Routes } from '@/interfaces/routes.interface';
import { ValidationMiddleware } from '@/middlewares/validation.middleware';
import { CreateBenchmarkDto, ValidateSpecDto, CompareBenchmarksDto } from '@/dtos/benchmark.dto';
import { CreateComparisonDto } from '@/dtos/comparison.dto';

export class BenchmarkRoute implements Routes {
  public path = '/benchmark';
  public router = Router();
  public benchmark = new BenchmarkController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // Parse OpenAPI spec
    this.router.post(`${this.path}/parse`, this.benchmark.parseSpec);

    // Run benchmark
    this.router.post(`${this.path}/run`, ValidationMiddleware(CreateBenchmarkDto), this.benchmark.runBenchmark);

    // Validate spec
    this.router.post(`${this.path}/validate`, ValidationMiddleware(ValidateSpecDto), this.benchmark.validateSpec);

    // Compare benchmarks (legacy - 2 benchmarks only)
    this.router.post(`${this.path}/compare`, ValidationMiddleware(CompareBenchmarksDto), this.benchmark.compareBenchmarks);

    // Compare multiple benchmarks - MUST BE BEFORE /:id ROUTES
    this.router.post(`${this.path}/compare-multiple`, ValidationMiddleware(CreateComparisonDto), this.benchmark.compareMultiple);

    // Compare endpoints across benchmarks
    this.router.post(`${this.path}/compare-endpoints`, this.benchmark.compareEndpoints);

    // List all benchmarks (must be before /:id routes)
    this.router.get(`${this.path}`, this.benchmark.listBenchmarks);

    // Get benchmark progress - MUST BE BEFORE /:id
    this.router.get(`${this.path}/:id/progress`, this.benchmark.getProgress);

    // Get benchmark by ID
    this.router.get(`${this.path}/:id`, this.benchmark.getBenchmark);

    // Delete benchmark
    this.router.delete(`${this.path}/:id`, this.benchmark.deleteBenchmark);
  }
}
