/**
 * Benchmark Controller
 * Handles HTTP requests for benchmarking operations
 */

import { NextFunction, Request, Response } from 'express';
import { Container } from 'typedi';
import { BenchmarkService } from '@/services/benchmark.service';
import { ComparisonService } from '@/services/comparison.service';
import { CreateBenchmarkDto, ValidateSpecDto, CompareBenchmarksDto } from '@/dtos/benchmark.dto';
import { CreateComparisonDto } from '@/dtos/comparison.dto';
import { logger } from '@utils/logger';

export class BenchmarkController {
  public benchmarkService = Container.get(BenchmarkService);
  public comparisonService = Container.get(ComparisonService);

  /**
   * Parse OpenAPI spec
   * POST /api/benchmark/parse
   */
  public parseSpec = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { spec } = req.body;
      const userId = (req as any).user?.id;

      const apiSpec = await this.benchmarkService.parseSpec(spec, userId);

      res.status(200).json({
        success: true,
        data: {
          id: apiSpec._id,
          name: apiSpec.name,
          version: apiSpec.version,
          description: apiSpec.description,
          baseUrl: apiSpec.baseUrl,
          servers: apiSpec.servers,
          endpointCount: apiSpec.endpoints.length,
          hasAuthentication: apiSpec.hasAuthentication(),
          authTypes: apiSpec.getAuthTypes(),
          endpoints: apiSpec.endpoints.map(ep => ({
            path: ep.path,
            method: ep.method,
            summary: ep.summary,
            operationId: ep.operationId,
            tags: ep.tags,
          })),
        },
        message: 'Spec parsed successfully',
      });
    } catch (error) {
      logger.error('Parse spec error:', error);
      next(error);
    }
  };

  /**
   * Create and run benchmark
   * POST /api/benchmark/run
   */
  public runBenchmark = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const benchmarkData: CreateBenchmarkDto = req.body;
      const userId = (req as any).user?.id;

      const benchmark = await this.benchmarkService.runBenchmark({
        ...benchmarkData,
        userId,
      });

      res.status(202).json({
        success: true,
        data: {
          id: benchmark._id,
          name: benchmark.name,
          status: benchmark.status,
          progress: benchmark.progress,
        },
        message: 'Benchmark started successfully',
      });
    } catch (error) {
      logger.error('Run benchmark error:', error);
      next(error);
    }
  };

  /**
   * Get benchmark by ID
   * GET /api/benchmark/:id
   */
  public getBenchmark = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const benchmark = await this.benchmarkService.getBenchmark(id);

      if (!benchmark) {
        res.status(404).json({
          success: false,
          message: 'Benchmark not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: benchmark,
      });
    } catch (error) {
      logger.error('Get benchmark error:', error);
      next(error);
    }
  };

  /**
   * List all benchmarks
   * GET /api/benchmark
   */
  public listBenchmarks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      const limit = parseInt(req.query.limit as string) || 20;

      const benchmarks = await this.benchmarkService.listBenchmarks(userId, limit);

      res.status(200).json({
        success: true,
        data: benchmarks,
        count: benchmarks.length,
      });
    } catch (error) {
      logger.error('List benchmarks error:', error);
      next(error);
    }
  };

  /**
   * Delete benchmark
   * DELETE /api/benchmark/:id
   */
  public deleteBenchmark = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const deleted = await this.benchmarkService.deleteBenchmark(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Benchmark not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Benchmark deleted successfully',
      });
    } catch (error) {
      logger.error('Delete benchmark error:', error);
      next(error);
    }
  };

  /**
   * Compare two benchmarks
   * POST /api/benchmark/compare
   */
  public compareBenchmarks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { benchmarkId1, benchmarkId2 }: CompareBenchmarksDto = req.body;

      const comparison = await this.benchmarkService.compareBenchmarks(benchmarkId1, benchmarkId2);

      res.status(200).json({
        success: true,
        data: comparison,
      });
    } catch (error) {
      logger.error('Compare benchmarks error:', error);
      next(error);
    }
  };

  /**
   * Validate OpenAPI spec
   * POST /api/benchmark/validate
   */
  public validateSpec = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { spec }: ValidateSpecDto = req.body;

      const validation = await this.benchmarkService.validateSpec(spec);

      res.status(200).json({
        success: true,
        data: validation,
      });
    } catch (error) {
      logger.error('Validate spec error:', error);
      next(error);
    }
  };

  /**
   * Get benchmark progress
   * GET /api/benchmark/:id/progress
   */
  public getProgress = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const benchmark = await this.benchmarkService.getBenchmark(id);

      if (!benchmark) {
        res.status(404).json({
          success: false,
          message: 'Benchmark not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          id: benchmark._id,
          status: benchmark.status,
          progress: benchmark.progress,
          error: benchmark.error,
        },
      });
    } catch (error) {
      logger.error('Get progress error:', error);
      next(error);
    }
  };

  /**
   * Compare multiple benchmarks
   * POST /api/benchmark/compare-multiple
   */
  public compareMultiple = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { benchmarkIds, name, description }: CreateComparisonDto = req.body;

      const comparison = await this.comparisonService.compareBenchmarks(benchmarkIds, name, description);

      res.status(200).json({
        success: true,
        data: comparison,
      });
    } catch (error) {
      logger.error('Compare multiple benchmarks error:', error);
      next(error);
    }
  };

  /**
   * Compare endpoints across benchmarks
   * POST /api/benchmark/compare-endpoints
   */
  public compareEndpoints = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { benchmarkIds } = req.body;

      const comparison = await this.comparisonService.compareEndpoints(benchmarkIds);

      res.status(200).json({
        success: true,
        data: comparison,
      });
    } catch (error) {
      logger.error('Compare endpoints error:', error);
      next(error);
    }
  };
}
