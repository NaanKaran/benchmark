/**
 * Payload Generator
 * Generates sample request payloads from OpenAPI schemas
 */

import { OpenAPIV3, OpenAPIV3_1 } from 'openapi-types';
import { logger } from '@utils/logger';

type SchemaObject = OpenAPIV3.SchemaObject | OpenAPIV3_1.SchemaObject;

export class PayloadGenerator {
  /**
   * Generate sample payload from OpenAPI schema
   */
  generateFromSchema(schema: SchemaObject, depth: number = 0): any {
    if (depth > 10) {
      logger.warn('Max depth reached in schema generation');
      return null;
    }

    if (!schema || typeof schema !== 'object') {
      return null;
    }

    // Handle $ref (already dereferenced by swagger-parser)
    if ('$ref' in schema) {
      return null; // Should be resolved by parser
    }

    // Handle oneOf, anyOf, allOf
    if ('oneOf' in schema && schema.oneOf) {
      return this.generateFromSchema(schema.oneOf[0] as SchemaObject, depth + 1);
    }

    if ('anyOf' in schema && schema.anyOf) {
      return this.generateFromSchema(schema.anyOf[0] as SchemaObject, depth + 1);
    }

    if ('allOf' in schema && schema.allOf) {
      // Merge all schemas
      const merged = schema.allOf.reduce((acc, s) => {
        return { ...acc, ...this.generateFromSchema(s as SchemaObject, depth + 1) };
      }, {});
      return merged;
    }

    const { type, format, example, default: defaultValue, enum: enumValues } = schema;

    // Use example if provided
    if (example !== undefined) {
      return example;
    }

    // Use default if provided
    if (defaultValue !== undefined) {
      return defaultValue;
    }

    // Use enum value if provided
    if (enumValues && enumValues.length > 0) {
      return enumValues[0];
    }

    // Generate based on type
    switch (type) {
      case 'string':
        return this.generateString(format as string, schema);

      case 'number':
      case 'integer':
        return this.generateNumber(type, format as string, schema);

      case 'boolean':
        return true;

      case 'array':
        return this.generateArray(schema, depth);

      case 'object':
        return this.generateObject(schema, depth);

      case 'null':
        return null;

      default:
        // If no type specified, try to infer from properties
        if ('properties' in schema) {
          return this.generateObject(schema, depth);
        }
        return null;
    }
  }

  /**
   * Generate string value based on format
   */
  private generateString(format?: string, schema?: SchemaObject): string {
    switch (format) {
      case 'email':
        return 'user@example.com';

      case 'uri':
      case 'url':
        return 'https://example.com';

      case 'date':
        return new Date().toISOString().split('T')[0];

      case 'date-time':
        return new Date().toISOString();

      case 'uuid':
        return '123e4567-e89b-12d3-a456-426614174000';

      case 'hostname':
        return 'example.com';

      case 'ipv4':
        return '192.168.1.1';

      case 'ipv6':
        return '2001:0db8:85a3:0000:0000:8a2e:0370:7334';

      case 'password':
        return 'P@ssw0rd123';

      case 'binary':
        return 'SGVsbG8gV29ybGQ='; // Base64 "Hello World"

      default:
        // Check for pattern or minLength/maxLength
        if (schema?.pattern) {
          return this.generateFromPattern(schema.pattern);
        }

        const minLength = (schema?.minLength as number) || 1;
        const maxLength = (schema?.maxLength as number) || 20;
        const length = Math.min(maxLength, Math.max(minLength, 10));

        return 'sample_string'.slice(0, length);
    }
  }

  /**
   * Generate value from regex pattern (simplified)
   */
  private generateFromPattern(pattern: string): string {
    // Very basic pattern matching - can be enhanced with a library like randexp
    if (pattern.includes('@')) return 'user@example.com';
    if (pattern.includes('[0-9]')) return '123456';
    return 'sample';
  }

  /**
   * Generate number value
   */
  private generateNumber(type: 'number' | 'integer', format?: string, schema?: SchemaObject): number {
    const minimum = (schema?.minimum as number) || 0;
    const maximum = (schema?.maximum as number) || 100;

    let value: number;

    switch (format) {
      case 'int32':
        value = Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
        break;

      case 'int64':
        value = Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
        break;

      case 'float':
      case 'double':
        value = Math.random() * (maximum - minimum) + minimum;
        break;

      default:
        value = type === 'integer' ? Math.floor(Math.random() * (maximum - minimum + 1)) + minimum : Math.random() * (maximum - minimum) + minimum;
    }

    // Apply multipleOf if specified
    if (schema?.multipleOf) {
      value = Math.round(value / schema.multipleOf) * schema.multipleOf;
    }

    return value;
  }

  /**
   * Generate array value
   */
  private generateArray(schema: SchemaObject, depth: number): any[] {
    const items = (schema as any).items;

    if (!items) {
      return [];
    }

    const minItems = (schema.minItems as number) || 1;
    const maxItems = (schema.maxItems as number) || 3;
    const length = Math.min(maxItems, Math.max(minItems, 2));

    const array = [];
    for (let i = 0; i < length; i++) {
      array.push(this.generateFromSchema(items, depth + 1));
    }

    return array;
  }

  /**
   * Generate object value
   */
  private generateObject(schema: SchemaObject, depth: number): any {
    const properties = (schema as any).properties || {};
    const required = (schema as any).required || [];

    const obj: any = {};

    // Generate required properties
    for (const prop of required) {
      if (properties[prop]) {
        obj[prop] = this.generateFromSchema(properties[prop], depth + 1);
      }
    }

    // Generate some optional properties (50% chance)
    for (const [key, propSchema] of Object.entries(properties)) {
      if (!required.includes(key) && Math.random() > 0.5) {
        obj[key] = this.generateFromSchema(propSchema as SchemaObject, depth + 1);
      }
    }

    return obj;
  }

  /**
   * Generate query parameters from parameter definitions
   */
  generateQueryParams(parameters: any[]): Record<string, any> {
    const queryParams: Record<string, any> = {};

    for (const param of parameters) {
      if (param.in !== 'query') continue;

      if (param.required || Math.random() > 0.5) {
        queryParams[param.name] = this.generateFromSchema(param.schema || param);
      }
    }

    return queryParams;
  }

  /**
   * Generate path parameters from parameter definitions
   */
  generatePathParams(parameters: any[]): Record<string, any> {
    const pathParams: Record<string, any> = {};

    for (const param of parameters) {
      if (param.in !== 'path') continue;

      pathParams[param.name] = this.generateFromSchema(param.schema || param);
    }

    return pathParams;
  }

  /**
   * Generate headers from parameter definitions
   */
  generateHeaders(parameters: any[]): Record<string, string> {
    const headers: Record<string, string> = {};

    for (const param of parameters) {
      if (param.in !== 'header') continue;

      if (param.required || Math.random() > 0.5) {
        const value = this.generateFromSchema(param.schema || param);
        headers[param.name] = String(value);
      }
    }

    return headers;
  }

  /**
   * Generate request body from requestBody definition
   */
  generateRequestBody(requestBody: any): any {
    if (!requestBody) return null;

    // Get content type (prefer JSON)
    const content = requestBody.content;
    if (!content) return null;

    const jsonContent = content['application/json'] || content['application/vnd.api+json'] || Object.values(content)[0];

    if (!jsonContent?.schema) return null;

    return this.generateFromSchema(jsonContent.schema);
  }
}

export default new PayloadGenerator();
