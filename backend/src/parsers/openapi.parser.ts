/**
 * OpenAPI/Swagger Parser
 * Parses and validates OpenAPI 2.0/3.0/3.1 specifications
 */

import SwaggerParser from '@apidevtools/swagger-parser';
import { OpenAPI, OpenAPIV2, OpenAPIV3, OpenAPIV3_1 } from 'openapi-types';
import axios from 'axios';
import * as yaml from 'js-yaml';
import * as fs from 'fs';
import { logger } from '@utils/logger';

export interface ParsedEndpoint {
  path: string;
  method: string;
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  parameters?: any[];
  requestBody?: any;
  responses?: any;
  security?: any[];
  requiresAuth: boolean;
}

export interface ParsedSpec {
  version: string; // '2.0' | '3.0' | '3.1'
  title: string;
  description?: string;
  baseUrl?: string;
  servers?: string[];
  endpoints: ParsedEndpoint[];
  securitySchemes?: any;
  rawSpec: OpenAPI.Document;
}

export class OpenAPIParser {
  /**
   * Parse OpenAPI spec from various sources
   */
  async parse(source: string | object): Promise<ParsedSpec> {
    try {
      let spec: OpenAPI.Document;

      if (typeof source === 'string') {
        if (source.startsWith('http://') || source.startsWith('https://')) {
          // Parse from URL
          spec = await this.parseFromUrl(source);
        } else {
          // Parse from file path
          spec = await this.parseFromFile(source);
        }
      } else {
        // Parse from object
        spec = await SwaggerParser.validate(source as any);
      }

      return this.extractSpecData(spec);
    } catch (error) {
      logger.error('Failed to parse OpenAPI spec:', error);
      throw new Error(`OpenAPI parsing failed: ${error.message}`);
    }
  }

  /**
   * Parse OpenAPI spec from URL
   */
  private async parseFromUrl(url: string): Promise<OpenAPI.Document> {
    try {
      const response = await axios.get(url);
      const data = response.data;

      // If string (YAML), parse it
      if (typeof data === 'string') {
        const parsed = yaml.load(data);
        return await SwaggerParser.validate(parsed as any);
      }

      // If JSON object, validate directly
      return await SwaggerParser.validate(data);
    } catch (error) {
      throw new Error(`Failed to fetch spec from URL: ${error.message}`);
    }
  }

  /**
   * Parse OpenAPI spec from file
   */
  private async parseFromFile(filePath: string): Promise<OpenAPI.Document> {
    try {
      const content = fs.readFileSync(filePath, 'utf8');

      // Determine if YAML or JSON
      const isYaml = filePath.endsWith('.yaml') || filePath.endsWith('.yml');

      let parsed;
      if (isYaml) {
        parsed = yaml.load(content);
      } else {
        parsed = JSON.parse(content);
      }

      return await SwaggerParser.validate(parsed as any);
    } catch (error) {
      throw new Error(`Failed to read spec from file: ${error.message}`);
    }
  }

  /**
   * Extract structured data from parsed spec
   */
  private extractSpecData(spec: OpenAPI.Document): ParsedSpec {
    const version = this.getVersion(spec);
    const title = this.getTitle(spec);
    const description = this.getDescription(spec);
    const servers = this.getServers(spec);
    const baseUrl = servers[0] || '';
    const securitySchemes = this.getSecuritySchemes(spec);
    const endpoints = this.extractEndpoints(spec);

    return {
      version,
      title,
      description,
      baseUrl,
      servers,
      endpoints,
      securitySchemes,
      rawSpec: spec,
    };
  }

  /**
   * Get OpenAPI version
   */
  private getVersion(spec: OpenAPI.Document): string {
    if ('swagger' in spec) {
      return spec.swagger; // 2.0
    }
    if ('openapi' in spec) {
      return spec.openapi; // 3.0.x or 3.1.x
    }
    return 'unknown';
  }

  /**
   * Get API title
   */
  private getTitle(spec: OpenAPI.Document): string {
    return spec.info?.title || 'Untitled API';
  }

  /**
   * Get API description
   */
  private getDescription(spec: OpenAPI.Document): string | undefined {
    return spec.info?.description;
  }

  /**
   * Get server URLs
   */
  private getServers(spec: OpenAPI.Document): string[] {
    // OpenAPI 3.x
    if ('servers' in spec && spec.servers) {
      return spec.servers.map(server => {
        if (typeof server === 'string') return server;
        return server.url;
      });
    }

    // Swagger 2.0
    if ('host' in spec && spec.host) {
      const scheme = spec.schemes?.[0] || 'https';
      const basePath = spec.basePath || '';
      return [`${scheme}://${spec.host}${basePath}`];
    }

    return [];
  }

  /**
   * Get security schemes
   */
  private getSecuritySchemes(spec: OpenAPI.Document): any {
    // OpenAPI 3.x
    if ('components' in spec && spec.components?.securitySchemes) {
      return spec.components.securitySchemes;
    }

    // Swagger 2.0
    if ('securityDefinitions' in spec) {
      return spec.securityDefinitions;
    }

    return {};
  }

  /**
   * Extract all endpoints from the spec
   */
  private extractEndpoints(spec: OpenAPI.Document): ParsedEndpoint[] {
    const endpoints: ParsedEndpoint[] = [];
    const paths = spec.paths || {};

    for (const [path, pathItem] of Object.entries(paths)) {
      if (!pathItem) continue;

      const methods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];

      for (const method of methods) {
        const operation = pathItem[method];
        if (!operation) continue;

        const endpoint: ParsedEndpoint = {
          path,
          method: method.toUpperCase(),
          operationId: operation.operationId,
          summary: operation.summary,
          description: operation.description,
          tags: operation.tags,
          parameters: this.normalizeParameters(operation.parameters, pathItem.parameters),
          requestBody: this.getRequestBody(operation),
          responses: operation.responses,
          security: operation.security || spec.security,
          requiresAuth: this.checkIfRequiresAuth(operation.security, spec.security),
        };

        endpoints.push(endpoint);
      }
    }

    return endpoints;
  }

  /**
   * Normalize parameters (merge path-level and operation-level)
   */
  private normalizeParameters(operationParams?: any[], pathParams?: any[]): any[] {
    const params = [...(pathParams || []), ...(operationParams || [])];

    // Remove duplicates (operation-level takes precedence)
    const seen = new Set();
    return params.filter(param => {
      const key = `${param.name}-${param.in}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  /**
   * Get request body (OpenAPI 3.x)
   */
  private getRequestBody(operation: any): any {
    if ('requestBody' in operation) {
      return operation.requestBody;
    }

    // For Swagger 2.0, body is in parameters
    const bodyParam = operation.parameters?.find((p: any) => p.in === 'body');
    return bodyParam?.schema;
  }

  /**
   * Check if endpoint requires authentication
   */
  private checkIfRequiresAuth(operationSecurity?: any[], globalSecurity?: any[]): boolean {
    const security = operationSecurity || globalSecurity;
    return !!(security && security.length > 0);
  }

  /**
   * Auto-discover OpenAPI spec from base URL
   */
  async autoDiscover(baseUrl: string): Promise<ParsedSpec | null> {
    const commonPaths = [
      '/swagger.json',
      '/swagger.yaml',
      '/openapi.json',
      '/openapi.yaml',
      '/api-docs',
      '/api/swagger.json',
      '/api/openapi.json',
      '/v2/api-docs', // Spring Boot
      '/v3/api-docs', // Spring Boot OpenAPI 3
    ];

    for (const path of commonPaths) {
      try {
        const url = `${baseUrl.replace(/\/$/, '')}${path}`;
        logger.info(`Trying to discover spec at: ${url}`);

        const spec = await this.parseFromUrl(url);
        logger.info(`Successfully discovered spec at: ${url}`);

        return this.extractSpecData(spec);
      } catch (error) {
        // Continue to next path
        continue;
      }
    }

    logger.warn(`Could not auto-discover OpenAPI spec at ${baseUrl}`);
    return null;
  }

  /**
   * Validate if a spec is valid OpenAPI
   */
  async validate(spec: any): Promise<boolean> {
    try {
      await SwaggerParser.validate(spec);
      return true;
    } catch (error) {
      logger.error('Validation failed:', error);
      return false;
    }
  }
}

export default new OpenAPIParser();
