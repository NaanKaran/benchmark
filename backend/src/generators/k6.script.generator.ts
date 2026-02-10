/**
 * K6 Script Generator
 * Generates k6 JavaScript test scripts from parsed OpenAPI specs
 */

import { ParsedSpec, ParsedEndpoint } from '@/parsers/openapi.parser';
import PayloadGenerator from '@/parsers/payload.generator';
import { logger } from '@utils/logger';

export interface TestScenario {
  name: 'smoke' | 'load' | 'stress' | 'spike' | 'soak';
  executor: string;
  vus?: number;
  duration?: string;
  stages?: Array<{ duration: string; target: number }>;
}

export interface K6Config {
  scenarios: TestScenario[];
  thresholds?: Record<string, string[]>;
  duration?: string;
  vus?: number;
  rampUp?: string;
  baseUrl?: string;
  selectedEndpoints?: string[]; // Array of "METHOD /path" strings to filter endpoints
  auth?: {
    type: 'bearer' | 'apiKey' | 'basic' | 'oauth2';
    token?: string;
    apiKey?: string;
    header?: string;
    username?: string;
    password?: string;
  };
}

export class K6ScriptGenerator {
  /**
   * Generate complete k6 test script
   */
  generate(spec: ParsedSpec, config: K6Config): string {
    const script = this.buildScript(spec, config);
    return script;
  }

  /**
   * Build the complete k6 script
   */
  private buildScript(spec: ParsedSpec, config: K6Config): string {
    const imports = this.generateImports();
    const options = this.generateOptions(config);
    const setupFunction = this.generateSetup(config);
    const defaultFunction = this.generateDefaultFunction(spec, config);
    const helperFunctions = this.generateHelpers();

    return `${imports}

${options}

${setupFunction}

${defaultFunction}

${helperFunctions}
`;
  }

  /**
   * Generate imports
   */
  private generateImports(): string {
    return `import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const successRate = new Rate('success');
const requestDuration = new Trend('request_duration');
const requestCount = new Counter('requests_total');`;
  }

  /**
   * Generate k6 options
   */
  private generateOptions(config: K6Config): string {
    const scenarios = this.generateScenarios(config.scenarios);
    const thresholds = this.generateThresholds(config.thresholds);

    return `export const options = {
  scenarios: ${JSON.stringify(scenarios, null, 2)},
  thresholds: ${JSON.stringify(thresholds, null, 2)},
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  noConnectionReuse: false,
  // Enable detailed metrics with tags
  systemTags: ['name', 'method', 'status', 'error', 'url'],
};`;
  }

  /**
   * Generate test scenarios
   */
  private generateScenarios(scenarios: TestScenario[]): any {
    const scenarioConfig: any = {};

    for (const scenario of scenarios) {
      scenarioConfig[scenario.name] = this.buildScenarioConfig(scenario);
    }

    return scenarioConfig;
  }

  /**
   * Build individual scenario configuration
   */
  private buildScenarioConfig(scenario: TestScenario): any {
    const baseConfig = {
      executor: scenario.executor || this.getDefaultExecutor(scenario.name),
      exec: 'runTests',
    };

    switch (scenario.name) {
      case 'smoke':
        return {
          ...baseConfig,
          executor: 'constant-vus',
          vus: 5,
          duration: '1m',
          startTime: '0s',
        };

      case 'load':
        return {
          ...baseConfig,
          executor: 'ramping-vus',
          startVUs: 0,
          stages: [
            { duration: '2m', target: 100 },
            { duration: '5m', target: 100 },
            { duration: '2m', target: 0 },
          ],
          startTime: '0s',
          gracefulRampDown: '30s',
        };

      case 'stress':
        return {
          ...baseConfig,
          executor: 'ramping-vus',
          startVUs: 0,
          stages: [
            { duration: '2m', target: 500 },
            { duration: '5m', target: 1000 },
            { duration: '2m', target: 2000 },
            { duration: '5m', target: 2000 },
            { duration: '3m', target: 0 },
          ],
          startTime: '0s',
          gracefulRampDown: '1m',
        };

      case 'spike':
        return {
          ...baseConfig,
          executor: 'ramping-vus',
          startVUs: 0,
          stages: [
            { duration: '10s', target: 100 },
            { duration: '1m', target: 100 },
            { duration: '10s', target: 1000 }, // Spike
            { duration: '3m', target: 1000 },
            { duration: '10s', target: 100 },
            { duration: '1m', target: 100 },
            { duration: '10s', target: 0 },
          ],
          startTime: '0s',
        };

      case 'soak':
        return {
          ...baseConfig,
          executor: 'constant-vus',
          vus: 100,
          duration: '30m',
          startTime: '0s',
        };

      default:
        return baseConfig;
    }
  }

  /**
   * Get default executor for scenario
   */
  private getDefaultExecutor(scenario: string): string {
    switch (scenario) {
      case 'smoke':
      case 'soak':
        return 'constant-vus';
      case 'load':
      case 'stress':
      case 'spike':
        return 'ramping-vus';
      default:
        return 'constant-vus';
    }
  }

  /**
   * Generate thresholds
   */
  private generateThresholds(customThresholds?: Record<string, string[]>): any {
    const defaultThresholds = {
      http_req_failed: ['rate<0.05'], // Less than 5% errors
      http_req_duration: ['p(95)<500', 'p(99)<1000'], // 95th percentile < 500ms
      errors: ['rate<0.05'],
      success: ['rate>0.95'],
    };

    return { ...defaultThresholds, ...customThresholds };
  }

  /**
   * Generate setup function
   */
  private generateSetup(config: K6Config): string {
    return `export function setup() {
  const baseUrl = '${config.baseUrl || 'https://api.example.com'}';

  const authHeaders = ${this.generateAuthHeaders(config.auth)};

  return {
    baseUrl,
    authHeaders,
  };
}`;
  }

  /**
   * Generate authentication headers
   */
  private generateAuthHeaders(auth?: K6Config['auth']): string {
    if (!auth) {
      return '{}';
    }

    switch (auth.type) {
      case 'bearer':
        return `{ 'Authorization': 'Bearer ${auth.token || '${__ENV.API_TOKEN}'}' }`;

      case 'apiKey':
        return `{ '${auth.header || 'X-API-Key'}': '${auth.apiKey || '${__ENV.API_KEY}'}' }`;

      case 'basic':
        const credentials = Buffer.from(`${auth.username}:${auth.password}`).toString('base64');
        return `{ 'Authorization': 'Basic ${credentials}' }`;

      default:
        return '{}';
    }
  }

  /**
   * Generate default test function
   */
  private generateDefaultFunction(spec: ParsedSpec, config: K6Config): string {
    // Filter endpoints if selectedEndpoints is provided
    let endpointsToTest = spec.endpoints;
    if (config.selectedEndpoints && config.selectedEndpoints.length > 0) {
      endpointsToTest = spec.endpoints.filter(ep => {
        const key = `${ep.method.toUpperCase()} ${ep.path}`;
        return config.selectedEndpoints.includes(key);
      });
      logger.info(`Filtered to ${endpointsToTest.length} of ${spec.endpoints.length} endpoints`);
    }

    const endpointTests = endpointsToTest
      .map(endpoint => this.generateEndpointTest(endpoint, config))
      .join('\n\n  ');

    return `export function runTests(data) {
  const { baseUrl, authHeaders } = data;
  const headers = {
    'Content-Type': 'application/json',
    ...authHeaders,
  };

  ${endpointTests}

  sleep(1); // Think time between iterations
}`;
  }

  /**
   * Generate test for individual endpoint
   */
  private generateEndpointTest(endpoint: ParsedEndpoint, config: K6Config): string {
    const method = endpoint.method.toUpperCase();
    const path = this.replacePathParameters(endpoint.path, endpoint.parameters);
    const payload = this.generatePayload(endpoint);
    const queryParams = this.generateQueryParams(endpoint.parameters);

    let url = `\`\${baseUrl}${path}\``;
    if (queryParams) {
      url = `\`\${baseUrl}${path}?${queryParams}\``;
    }

    const requestCode = this.generateHttpRequest(method, url, payload, endpoint);

    return `group('${endpoint.method} ${endpoint.path}', () => {
    const res = ${requestCode};

    requestCount.add(1);
    requestDuration.add(res.timings.duration);

    const success = check(res, {
      'status is 2xx or 3xx': (r) => r.status >= 200 && r.status < 400,
      'response time < 500ms': (r) => r.timings.duration < 500,
    });

    errorRate.add(!success);
    successRate.add(success);

    if (!success) {
      console.error(\`Request failed: ${method} ${endpoint.path} - Status: \${res.status}\`);
    }
  });`;
  }

  /**
   * Replace path parameters with sample values
   */
  private replacePathParameters(path: string, parameters?: any[]): string {
    if (!parameters) return path;

    let replacedPath = path;

    const pathParams = parameters.filter(p => p.in === 'path');
    for (const param of pathParams) {
      const value = PayloadGenerator.generateFromSchema(param.schema || param);
      replacedPath = replacedPath.replace(`{${param.name}}`, String(value));
    }

    return replacedPath;
  }

  /**
   * Generate query parameters string
   */
  private generateQueryParams(parameters?: any[]): string {
    if (!parameters) return '';

    const queryParams = parameters.filter(p => p.in === 'query');
    if (queryParams.length === 0) return '';

    const params = queryParams.map(p => {
      const value = PayloadGenerator.generateFromSchema(p.schema || p);
      return `${p.name}=${encodeURIComponent(String(value))}`;
    });

    return params.join('&');
  }

  /**
   * Generate request payload
   */
  private generatePayload(endpoint: ParsedEndpoint): string | null {
    if (!endpoint.requestBody) return null;

    const body = PayloadGenerator.generateRequestBody(endpoint.requestBody);
    return body ? JSON.stringify(body, null, 2) : null;
  }

  /**
   * Generate HTTP request code
   */
  private generateHttpRequest(method: string, url: string, payload: string | null, endpoint: ParsedEndpoint): string {
    // k6 uses 'del' instead of 'delete' for DELETE requests
    const httpMethod = method === 'DELETE' ? 'del' : method.toLowerCase();

    // Create tag name for endpoint tracking (format: METHOD_/path)
    const tagName = `${method}_${endpoint.path.replaceAll(/[{}]/g, '')}`;

    // Build params object with headers and tags
    const params = `{ headers, tags: { name: '${tagName}' } }`;

    if (method === 'GET' || method === 'HEAD' || method === 'DELETE') {
      return `http.${httpMethod}(${url}, ${params})`;
    }

    if (payload) {
      return `http.${httpMethod}(${url}, ${payload}, ${params})`;
    }

    return `http.${httpMethod}(${url}, null, ${params})`;
  }

  /**
   * Generate helper functions
   */
  private generateHelpers(): string {
    return `// Helper functions
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomString(length = 10) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}`;
  }
}

export default new K6ScriptGenerator();
