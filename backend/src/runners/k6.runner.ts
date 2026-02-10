/**
 * K6 Test Runner
 * Executes k6 load tests and collects metrics
 */

import { exec, spawn, ChildProcess } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from '@utils/logger';
import { v4 as uuidv4 } from 'uuid';

const execAsync = promisify(exec);

export interface K6Result {
  success: boolean;
  metrics: K6Metrics;
  endpoints: EndpointMetrics[];
  summary: any;
  rawOutput: string;
  duration: number;
}

export interface K6Metrics {
  http_reqs: number;
  http_req_duration: {
    avg: number;
    min: number;
    med: number;
    max: number;
    p90: number;
    p95: number;
    p99: number;
  };
  http_req_failed: {
    rate: number;
    count: number;
  };
  vus: number;
  vus_max: number;
  iterations: number;
  data_received: number;
  data_sent: number;
}

export interface EndpointMetrics {
  path: string;
  method: string;
  avgLatency: number;
  p95: number;
  errorRate: number;
  requestCount: number;
}

export class K6Runner {
  private readonly scriptsDir: string;
  private readonly resultsDir: string;

  constructor() {
    this.scriptsDir = path.join(__dirname, '../../temp/scripts');
    this.resultsDir = path.join(__dirname, '../../temp/results');

    // Ensure directories exist
    this.ensureDirectories();
  }

  /**
   * Ensure temp directories exist
   */
  private ensureDirectories(): void {
    [this.scriptsDir, this.resultsDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  /**
   * Check if k6 is installed
   */
  async checkK6Installation(): Promise<boolean> {
    try {
      await execAsync('k6 version');
      logger.info('k6 is installed');
      return true;
    } catch (error) {
      logger.error('k6 is not installed. Please install k6 from https://k6.io/docs/getting-started/installation/');
      return false;
    }
  }

  /**
   * Run k6 test script
   */
  async run(script: string, options?: {
    onProgress?: (progress: number, metrics: Partial<K6Metrics>) => void;
    onOutput?: (line: string) => void;
  }): Promise<K6Result> {
    const testId = uuidv4();
    const scriptPath = path.join(this.scriptsDir, `test-${testId}.js`);
    const resultPath = path.join(this.resultsDir, `result-${testId}.json`);

    const startTime = Date.now();

    try {
      // Write script to file
      fs.writeFileSync(scriptPath, script);
      logger.info(`Test script written to ${scriptPath}`);

      // Check k6 installation
      const isInstalled = await this.checkK6Installation();
      if (!isInstalled) {
        throw new Error('k6 is not installed');
      }

      // Run k6 test
      const result = await this.executeK6(scriptPath, resultPath, options);

      const duration = Date.now() - startTime;

      // Clean up script file
      this.cleanupFile(scriptPath);

      return {
        success: result.success,
        metrics: result.metrics,
        endpoints: result.endpoints,
        summary: result.summary,
        rawOutput: result.rawOutput,
        duration,
      };
    } catch (error) {
      logger.error('K6 test execution failed:', error);

      // Clean up on error
      this.cleanupFile(scriptPath);
      this.cleanupFile(resultPath);

      throw new Error(`K6 execution failed: ${error.message}`);
    }
  }

  /**
   * Execute k6 command
   */
  private async executeK6(
    scriptPath: string,
    resultPath: string,
    options?: {
      onProgress?: (progress: number, metrics: Partial<K6Metrics>) => void;
      onOutput?: (line: string) => void;
    },
  ): Promise<{ success: boolean; metrics: K6Metrics; endpoints: EndpointMetrics[]; summary: any; rawOutput: string }> {
    return new Promise((resolve, reject) => {
      const args = [
        'run',
        '--out',
        `json=${resultPath}`,
        '--summary-export',
        `${resultPath}.summary.json`,
        scriptPath,
      ];

      const k6Process: ChildProcess = spawn('k6', args);

      let rawOutput = '';
      let errorOutput = '';

      k6Process.stdout?.on('data', data => {
        const output = data.toString();
        rawOutput += output;

        if (options?.onOutput) {
          options.onOutput(output);
        }

        // Parse real-time metrics
        this.parseRealTimeMetrics(output, options?.onProgress);
      });

      k6Process.stderr?.on('data', data => {
        errorOutput += data.toString();
        logger.error(`k6 stderr: ${data}`);
      });

      k6Process.on('close', code => {
        if (code === 0) {
          // Parse final results
          try {
            const summaryPath = `${resultPath}.summary.json`;
            const summary = this.readSummary(summaryPath);
            const metrics = this.extractMetrics(summary);
            const endpoints = this.extractEndpointMetrics(summary);

            // Clean up result files
            this.cleanupFile(resultPath);
            this.cleanupFile(summaryPath);

            resolve({
              success: true,
              metrics,
              endpoints,
              summary,
              rawOutput,
            });
          } catch (error) {
            reject(new Error(`Failed to parse k6 results: ${error.message}`));
          }
        } else {
          reject(new Error(`k6 exited with code ${code}\n${errorOutput}`));
        }
      });

      k6Process.on('error', error => {
        reject(new Error(`Failed to spawn k6: ${error.message}`));
      });
    });
  }

  /**
   * Parse real-time metrics from k6 output
   */
  private parseRealTimeMetrics(output: string, onProgress?: (progress: number, metrics: Partial<K6Metrics>) => void): void {
    if (!onProgress) return;

    // Simple progress parsing - can be enhanced
    const progressMatch = output.match(/(\d+)%/);
    if (progressMatch) {
      const progress = parseInt(progressMatch[1], 10);
      onProgress(progress, {}); // TODO: Parse real-time metrics
    }
  }

  /**
   * Read summary file
   */
  private readSummary(summaryPath: string): any {
    try {
      const content = fs.readFileSync(summaryPath, 'utf8');
      const summary = JSON.parse(content);

      // Log sample metric keys for debugging
      if (summary.metrics) {
        const metricKeys = Object.keys(summary.metrics);
        logger.info(`Summary contains ${metricKeys.length} metrics`);
        logger.debug(`Sample metric keys: ${metricKeys.slice(0, 10).join(', ')}`);
      }

      return summary;
    } catch (error) {
      throw new Error(`Failed to read summary file: ${error.message}`);
    }
  }

  /**
   * Extract metrics from summary
   */
  private extractMetrics(summary: any): K6Metrics {
    const metrics = summary.metrics || {};

    return {
      http_reqs: metrics.http_reqs?.count || 0,
      http_req_duration: {
        avg: metrics.http_req_duration?.avg || 0,
        min: metrics.http_req_duration?.min || 0,
        med: metrics.http_req_duration?.med || 0,
        max: metrics.http_req_duration?.max || 0,
        p90: metrics.http_req_duration?.['p(90)'] || 0,
        p95: metrics.http_req_duration?.['p(95)'] || 0,
        p99: metrics.http_req_duration?.['p(99)'] || 0,
      },
      http_req_failed: {
        rate: metrics.http_req_failed?.rate || 0,
        count: metrics.http_req_failed?.count || 0,
      },
      vus: metrics.vus?.value || 0,
      vus_max: metrics.vus_max?.value || 0,
      iterations: metrics.iterations?.count || 0,
      data_received: metrics.data_received?.count || 0,
      data_sent: metrics.data_sent?.count || 0,
    };
  }

  /**
   * Extract endpoint-level metrics from summary
   * k6 stores metrics with tags like: http_req_duration{name:GET_/api/users}
   */
  private extractEndpointMetrics(summary: any): EndpointMetrics[] {
    const metrics = summary.metrics || {};
    const endpointMap = new Map<string, EndpointMetrics>();

    logger.info(`Extracting endpoint metrics from ${Object.keys(metrics).length} metric keys`);

    // Iterate through all metrics to find endpoint-specific ones
    for (const [metricKey, metricData] of Object.entries(metrics)) {
      // Look for metrics with name tag (format: metric{name:METHOD_/path})
      if (metricKey.includes('{name:')) {
        const nameMatch = metricKey.match(/\{name:([^}]+)\}/);
        if (!nameMatch) continue;

        const endpointName = nameMatch[1];
        logger.debug(`Found tagged metric: ${metricKey} -> ${endpointName}`);

        // Split only on the first underscore to separate method from path
        // Format is: METHOD_/path (e.g., GET_/api/users)
        const firstUnderscoreIndex = endpointName.indexOf('_');
        if (firstUnderscoreIndex === -1) {
          logger.warn(`Invalid endpoint name format (no underscore): ${endpointName}`);
          continue;
        }

        const method = endpointName.substring(0, firstUnderscoreIndex);
        const path = endpointName.substring(firstUnderscoreIndex + 1); // +1 to skip the underscore

        const key = `${method}:${path}`;

        if (!endpointMap.has(key)) {
          endpointMap.set(key, {
            method: method || 'UNKNOWN',
            path: path || '/',
            avgLatency: 0,
            p95: 0,
            errorRate: 0,
            requestCount: 0,
          });
          logger.debug(`Created endpoint entry: ${method} ${path}`);
        }

        const endpoint = endpointMap.get(key)!;

        // Extract metrics based on metric type
        if (metricKey.startsWith('http_req_duration')) {
          const data: any = metricData;
          endpoint.avgLatency = data.avg || 0;
          endpoint.p95 = data['p(95)'] || 0;
        } else if (metricKey.startsWith('http_req_failed')) {
          const data: any = metricData;
          endpoint.errorRate = data.rate || 0;
        } else if (metricKey.startsWith('http_reqs')) {
          const data: any = metricData;
          endpoint.requestCount = data.count || 0;
        }
      }
    }

    const endpointsArray = Array.from(endpointMap.values());
    logger.info(`Extracted ${endpointsArray.length} endpoints with metrics`);

    return endpointsArray;
  }

  /**
   * Clean up temporary file
   */
  private cleanupFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        logger.debug(`Cleaned up file: ${filePath}`);
      }
    } catch (error) {
      logger.warn(`Failed to clean up file ${filePath}:`, error);
    }
  }

  /**
   * Install k6 (helper method with instructions)
   */
  getInstallInstructions(): string {
    return `
K6 is not installed. Please install it:

# macOS (Homebrew)
brew install k6

# Windows (Chocolatey)
choco install k6

# Linux (Debian/Ubuntu)
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6

# Docker
docker pull grafana/k6:latest

More info: https://k6.io/docs/getting-started/installation/
`;
  }
}

export default new K6Runner();
