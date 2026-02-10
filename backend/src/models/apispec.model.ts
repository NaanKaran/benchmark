/**
 * API Spec Model
 * MongoDB model for storing parsed OpenAPI specifications
 */

import { model, Schema, Document } from 'mongoose';

export interface ApiSpecDocument extends Document {
  name: string;
  version: string;
  description?: string;
  baseUrl?: string;
  servers?: string[];
  spec: any; // Full OpenAPI spec
  endpoints: Array<{
    path: string;
    method: string;
    operationId?: string;
    summary?: string;
    tags?: string[];
    requiresAuth: boolean;
  }>;
  securitySchemes?: any;
  userId?: Schema.Types.ObjectId;
  source: {
    type: 'url' | 'file' | 'upload';
    value: string;
  };
  hash: string; // SHA256 hash of spec for deduplication
  createdAt: Date;
  updatedAt: Date;
}

const apiSpecSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    version: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    baseUrl: {
      type: String,
      trim: true,
    },
    servers: [String],
    spec: {
      type: Schema.Types.Mixed,
      required: true,
    },
    endpoints: [
      {
        path: {
          type: String,
          required: true,
        },
        method: {
          type: String,
          required: true,
          uppercase: true,
        },
        operationId: String,
        summary: String,
        tags: [String],
        requiresAuth: {
          type: Boolean,
          default: false,
        },
      },
    ],
    securitySchemes: Schema.Types.Mixed,
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    source: {
      type: {
        type: String,
        enum: ['url', 'file', 'upload'],
        required: true,
      },
      value: {
        type: String,
        required: true,
      },
    },
    hash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
apiSpecSchema.index({ userId: 1, createdAt: -1 });
apiSpecSchema.index({ name: 1, version: 1 });
apiSpecSchema.index({ hash: 1 }, { unique: true });

// Virtual for endpoint count
apiSpecSchema.virtual('endpointCount').get(function () {
  return this.endpoints?.length || 0;
});

// Method to check if spec has authentication
apiSpecSchema.methods.hasAuthentication = function (): boolean {
  return !!(this.securitySchemes && Object.keys(this.securitySchemes).length > 0);
};

// Method to get authentication types
apiSpecSchema.methods.getAuthTypes = function (): string[] {
  if (!this.securitySchemes) return [];

  return Object.values(this.securitySchemes).map((scheme: any) => scheme.type || 'unknown');
};

export const ApiSpecModel = model<ApiSpecDocument>('ApiSpec', apiSpecSchema);
