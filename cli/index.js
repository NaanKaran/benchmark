#!/usr/bin/env node

/**
 * API Benchmark Pro CLI
 * Command-line interface for running API benchmarks
 */

const { program } = require('commander');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');

const API_URL = process.env.API_BENCHMARK_URL || 'http://localhost:3000/api';

program.name('api-benchmark').description('Automated REST API benchmarking tool').version('1.0.0');

/**
 * Run benchmark command
 */
program
  .command('run')
  .description('Run API benchmark from OpenAPI spec')
  .option('-s, --spec <spec>', 'OpenAPI spec URL or file path')
  .option('-u, --url <url>', 'Base URL for auto-discovery')
  .option('--scenarios <scenarios>', 'Test scenarios (comma-separated)', 'load')
  .option('--duration <duration>', 'Test duration (e.g., 5m, 30s)')
  .option('--vus <vus>', 'Virtual users', parseInt)
  .option('--threshold <threshold>', 'Performance thresholds (e.g., p95<500)')
  .option('--auth-type <type>', 'Authentication type (bearer, apiKey, basic)')
  .option('--auth-token <token>', 'Authentication token')
  .option('--auth-header <header>', 'Authentication header name')
  .option('-o, --out <output>', 'Output file path')
  .option('--fail-on-threshold', 'Fail if thresholds are exceeded')
  .action(async options => {
    const spinner = ora('Starting benchmark...').start();

    try {
      // Validate inputs
      if (!options.spec && !options.url) {
        spinner.fail('Either --spec or --url is required');
        process.exit(1);
      }

      // Build spec source
      let specSource;
      if (options.url) {
        specSource = {
          source: 'auto-discover',
          url: options.url,
        };
      } else if (options.spec.startsWith('http')) {
        specSource = {
          source: 'url',
          url: options.spec,
        };
      } else {
        // File path
        const specPath = path.resolve(options.spec);
        if (!fs.existsSync(specPath)) {
          spinner.fail(`Spec file not found: ${specPath}`);
          process.exit(1);
        }
        const specData = fs.readFileSync(specPath, 'utf8');
        const spec = specPath.endsWith('.json') ? JSON.parse(specData) : require('js-yaml').load(specData);

        specSource = {
          source: 'object',
          data: spec,
        };
      }

      // Build config
      const scenarios = options.scenarios.split(',').map(s => s.trim());
      const config = {
        scenarios,
        duration: options.duration,
        vus: options.vus,
      };

      // Add thresholds if provided
      if (options.threshold) {
        config.thresholds = {
          http_req_duration: [options.threshold],
        };
      }

      // Add auth if provided
      if (options.authType) {
        config.auth = {
          type: options.authType,
          token: options.authToken,
          header: options.authHeader,
        };
      }

      spinner.text = 'Creating benchmark...';

      // Create benchmark
      const response = await axios.post(`${API_URL}/benchmark/run`, {
        spec: specSource,
        config,
      });

      const benchmarkId = response.data.data.id;

      spinner.text = 'Running benchmark...';

      // Poll for completion
      let completed = false;
      let lastProgress = 0;

      while (!completed) {
        await sleep(2000); // Poll every 2 seconds

        const progressResponse = await axios.get(`${API_URL}/benchmark/${benchmarkId}/progress`);
        const { status, progress, error } = progressResponse.data.data;

        if (progress !== lastProgress) {
          spinner.text = `Running benchmark... ${progress}%`;
          lastProgress = progress;
        }

        if (status === 'completed') {
          completed = true;
          spinner.succeed('Benchmark completed!');
        } else if (status === 'failed') {
          spinner.fail(`Benchmark failed: ${error}`);
          process.exit(1);
        }
      }

      // Get full results
      const resultsResponse = await axios.get(`${API_URL}/benchmark/${benchmarkId}`);
      const benchmark = resultsResponse.data.data;

      // Display results
      displayResults(benchmark);

      // Save results if output specified
      if (options.out) {
        const outputPath = path.resolve(options.out);
        const outputData = {
          id: benchmark._id,
          name: benchmark.name,
          status: benchmark.status,
          results: benchmark.results,
          performanceGrade: benchmark.performanceGrade,
          stabilityScore: benchmark.stabilityScore,
          createdAt: benchmark.createdAt,
          completedAt: benchmark.completedAt,
        };

        fs.writeFileSync(outputPath, JSON.stringify(outputData, null, 2));
        console.log(chalk.green(`\nResults saved to: ${outputPath}`));
      }

      // Fail if thresholds exceeded and flag set
      if (options.failOnThreshold && !benchmark.results.thresholdsPassed) {
        console.log(chalk.red('\n❌ Performance thresholds exceeded!'));
        process.exit(1);
      }
    } catch (error) {
      spinner.fail('Benchmark failed');
      console.error(chalk.red(error.message));
      if (error.response?.data) {
        console.error(chalk.red(JSON.stringify(error.response.data, null, 2)));
      }
      process.exit(1);
    }
  });

/**
 * Compare benchmarks command
 */
program
  .command('compare')
  .description('Compare two benchmark results')
  .option('--baseline <file>', 'Baseline benchmark JSON file')
  .option('--current <file>', 'Current benchmark JSON file')
  .option('--regression-threshold <threshold>', 'Regression threshold percentage', '10')
  .action(async options => {
    try {
      if (!options.baseline || !options.current) {
        console.error(chalk.red('Both --baseline and --current are required'));
        process.exit(1);
      }

      const baseline = JSON.parse(fs.readFileSync(options.baseline, 'utf8'));
      const current = JSON.parse(fs.readFileSync(options.current, 'utf8'));

      console.log(chalk.bold('\n📊 Benchmark Comparison\n'));

      console.log(chalk.blue('Baseline:'), baseline.name, chalk.gray(`(${new Date(baseline.createdAt).toLocaleString()})`));
      console.log(chalk.blue('Current: '), current.name, chalk.gray(`(${new Date(current.createdAt).toLocaleString()})`));

      console.log(chalk.bold('\n📈 Metrics Comparison:\n'));

      const metrics = [
        { name: 'Avg Latency', key: 'avgLatency', unit: 'ms' },
        { name: 'P95 Latency', key: 'p95Latency', unit: 'ms' },
        { name: 'P99 Latency', key: 'p99Latency', unit: 'ms' },
        { name: 'Error Rate', key: 'errorRate', unit: '%', multiplier: 100 },
        { name: 'RPS', key: 'rps', unit: '' },
      ];

      let hasRegression = false;

      for (const metric of metrics) {
        const baseValue = baseline.results.summary[metric.key];
        const currValue = current.results.summary[metric.key];
        const multiplier = metric.multiplier || 1;
        const diff = ((currValue - baseValue) / baseValue) * 100;

        const baseDisplay = (baseValue * multiplier).toFixed(2);
        const currDisplay = (currValue * multiplier).toFixed(2);

        let diffColor = chalk.gray;
        let symbol = '→';

        if (Math.abs(diff) > parseFloat(options.regressionThreshold)) {
          if (metric.key === 'rps') {
            // For RPS, decrease is bad
            if (diff < 0) {
              diffColor = chalk.red;
              symbol = '↓';
              hasRegression = true;
            } else {
              diffColor = chalk.green;
              symbol = '↑';
            }
          } else {
            // For latency and error rate, increase is bad
            if (diff > 0) {
              diffColor = chalk.red;
              symbol = '↑';
              hasRegression = true;
            } else {
              diffColor = chalk.green;
              symbol = '↓';
            }
          }
        }

        console.log(
          `${metric.name.padEnd(15)} ${baseDisplay.padStart(10)}${metric.unit} ${symbol} ${currDisplay.padStart(10)}${metric.unit} ${diffColor(
            `(${diff > 0 ? '+' : ''}${diff.toFixed(2)}%)`,
          )}`,
        );
      }

      console.log(chalk.bold('\n📊 Performance Grade:\n'));
      console.log(`Baseline: ${getGradeColor(baseline.performanceGrade)}`);
      console.log(`Current:  ${getGradeColor(current.performanceGrade)}`);

      if (hasRegression) {
        console.log(chalk.red.bold('\n⚠️  Performance regression detected!'));
        process.exit(1);
      } else {
        console.log(chalk.green.bold('\n✅ No significant performance regression'));
      }
    } catch (error) {
      console.error(chalk.red('Comparison failed:', error.message));
      process.exit(1);
    }
  });

/**
 * Validate spec command
 */
program
  .command('validate')
  .description('Validate OpenAPI spec')
  .option('-s, --spec <spec>', 'OpenAPI spec file path')
  .action(async options => {
    const spinner = ora('Validating spec...').start();

    try {
      const specPath = path.resolve(options.spec);
      if (!fs.existsSync(specPath)) {
        spinner.fail(`Spec file not found: ${specPath}`);
        process.exit(1);
      }

      const specData = fs.readFileSync(specPath, 'utf8');
      const spec = specPath.endsWith('.json') ? JSON.parse(specData) : require('js-yaml').load(specData);

      const response = await axios.post(`${API_URL}/benchmark/validate`, { spec });

      if (response.data.data.valid) {
        spinner.succeed('Spec is valid!');
      } else {
        spinner.fail('Spec is invalid');
        console.log(chalk.red('Errors:'));
        response.data.data.errors.forEach(err => console.log(chalk.red(`  - ${err}`)));
        process.exit(1);
      }
    } catch (error) {
      spinner.fail('Validation failed');
      console.error(chalk.red(error.message));
      process.exit(1);
    }
  });

// Helper functions

function displayResults(benchmark) {
  const results = benchmark.results.summary;

  console.log(chalk.bold('\n📊 Benchmark Results\n'));

  console.log(chalk.blue('Name:         '), benchmark.name);
  console.log(chalk.blue('Status:       '), getStatusColor(benchmark.status));
  console.log(chalk.blue('Grade:        '), getGradeColor(benchmark.performanceGrade));
  console.log(chalk.blue('Stability:    '), `${benchmark.stabilityScore}/100`);

  console.log(chalk.bold('\n⏱️  Latency:\n'));
  console.log(`  Average:    ${results.avgLatency.toFixed(2)} ms`);
  console.log(`  P50:        ${results.p50Latency.toFixed(2)} ms`);
  console.log(`  P90:        ${results.p90Latency.toFixed(2)} ms`);
  console.log(`  P95:        ${results.p95Latency.toFixed(2)} ms`);
  console.log(`  P99:        ${results.p99Latency.toFixed(2)} ms`);
  console.log(`  Min:        ${results.minLatency.toFixed(2)} ms`);
  console.log(`  Max:        ${results.maxLatency.toFixed(2)} ms`);

  console.log(chalk.bold('\n📈 Throughput:\n'));
  console.log(`  Total Requests: ${results.totalRequests}`);
  console.log(`  RPS:            ${results.rps.toFixed(2)}`);
  console.log(`  Iterations:     ${results.iterations}`);

  console.log(chalk.bold('\n❌ Errors:\n'));
  console.log(`  Error Rate:  ${(results.errorRate * 100).toFixed(2)}%`);
  console.log(`  Error Count: ${results.errorCount}`);
  console.log(`  Success Rate: ${(results.successRate * 100).toFixed(2)}%`);

  console.log(chalk.bold('\n🎯 Thresholds:\n'));
  console.log(`  Passed: ${results.thresholdsPassed ? chalk.green('✓ Yes') : chalk.red('✗ No')}`);
}

function getStatusColor(status) {
  const colors = {
    pending: chalk.yellow,
    running: chalk.blue,
    completed: chalk.green,
    failed: chalk.red,
  };
  return (colors[status] || chalk.gray)(status);
}

function getGradeColor(grade) {
  const colors = {
    A: chalk.green.bold,
    B: chalk.green,
    C: chalk.yellow,
    D: chalk.red,
    F: chalk.red.bold,
  };
  return (colors[grade] || chalk.gray)(grade);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

program.parse();
