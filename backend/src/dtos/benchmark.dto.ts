/**
 * Benchmark DTOs
 * Data transfer objects for benchmark API
 */

import { IsString, IsArray, IsOptional, IsObject, IsEnum, ValidateNested, IsNumber, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class SpecSourceDto {
  @IsEnum(['url', 'file', 'object', 'auto-discover'])
  source: 'url' | 'file' | 'object' | 'auto-discover';

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  filePath?: string;

  @IsOptional()
  @IsObject()
  data?: any;
}

export class AuthConfigDto {
  @IsEnum(['bearer', 'apiKey', 'basic', 'oauth2'])
  type: 'bearer' | 'apiKey' | 'basic' | 'oauth2';

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  apiKey?: string;

  @IsOptional()
  @IsString()
  header?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  password?: string;
}

export class BenchmarkConfigDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsArray()
  @IsString({ each: true })
  scenarios: string[];

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsNumber()
  vus?: number;

  @IsOptional()
  @IsString()
  rampUp?: string;

  @IsOptional()
  @IsString()
  baseUrl?: string;

  @IsOptional()
  @IsObject()
  thresholds?: Record<string, string[]>;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  selectedEndpoints?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => AuthConfigDto)
  auth?: AuthConfigDto;
}

export class CreateBenchmarkDto {
  @ValidateNested()
  @Type(() => SpecSourceDto)
  spec: SpecSourceDto;

  @ValidateNested()
  @Type(() => BenchmarkConfigDto)
  config: BenchmarkConfigDto;

  @IsOptional()
  @IsString()
  userId?: string;
}

export class ValidateSpecDto {
  @IsObject()
  spec: any;
}

export class CompareBenchmarksDto {
  @IsString()
  benchmarkId1: string;

  @IsString()
  benchmarkId2: string;
}
