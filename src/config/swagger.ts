import swaggerJSDoc from 'swagger-jsdoc';
import { OpenAPIRegistry, OpenApiGeneratorV3, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { registerBodySchema, loginBodySchema } from '@modules/auth/dto';
import { createPaymentBodySchema, listPaymentsQuerySchema } from '@modules/payments/dto';

const registry = new OpenAPIRegistry();

extendZodWithOpenApi(z);

registry.register('AuthRegisterRequest', registerBodySchema);
registry.register('AuthLoginRequest', loginBodySchema);
registry.register('PaymentCreateRequest', createPaymentBodySchema);
registry.register('PaymentListQuery', listPaymentsQuerySchema);

const generator = new OpenApiGeneratorV3(registry.definitions);

const manualSchemas: Record<string, unknown> = {
  ApiResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean' },
      data: {},
      meta: { type: 'object', additionalProperties: true }
    }
  },
  ErrorResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      error: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          code: { type: 'string' }
        }
      }
    }
  },
  AuthLoginResponse: {
    type: 'object',
    properties: {
      user: { $ref: '#/components/schemas/User' },
      accessToken: { type: 'string' }
    }
  },
  AuthRefreshResponse: {
    type: 'object',
    properties: {
      accessToken: { type: 'string' }
    }
  },
  User: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      email: { type: 'string', format: 'email' },
      role: { type: 'string', enum: ['SUPER_ADMIN', 'ADMIN', 'AUDITOR'] },
      isActive: { type: 'boolean' },
      createdAt: { type: 'string', format: 'date-time' }
    }
  },
  Payment: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      amount: { type: 'number' },
      currency: { type: 'string' },
      description: { type: 'string', nullable: true },
      status: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] },
      createdById: { type: 'string', format: 'uuid' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  PaymentListResponse: {
    type: 'object',
    properties: {
      items: { type: 'array', items: { $ref: '#/components/schemas/Payment' } },
      total: { type: 'integer' },
      page: { type: 'integer' },
      pageSize: { type: 'integer' }
    }
  },
  Transaction: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      paymentId: { type: 'string', format: 'uuid' },
      action: { type: 'string' },
      performedBy: { type: 'string', format: 'uuid' },
      metadata: { type: 'object', nullable: true },
      createdAt: { type: 'string', format: 'date-time' }
    }
  },
  AuditLog: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      userId: { type: 'string', format: 'uuid' },
      action: { type: 'string' },
      entity: { type: 'string' },
      entityId: { type: 'string', nullable: true },
      metadata: { type: 'object', nullable: true },
      createdAt: { type: 'string', format: 'date-time' }
    }
  }
};

const baseDocument = generator.generateDocument({
  openapi: '3.0.0',
  info: {
    title: 'Payment Admin API',
    version: '1.0.0'
  },
  security: [{ bearerAuth: [] }]
});

const documentWithComponents = baseDocument as typeof baseDocument & {
  components?: {
    securitySchemes?: Record<string, unknown>;
    schemas?: Record<string, unknown>;
  };
};

documentWithComponents.components = documentWithComponents.components || {};
documentWithComponents.components.securitySchemes = {
  bearerAuth: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT'
  }
};
documentWithComponents.components.schemas = {
  ...(documentWithComponents.components.schemas || {}),
  ...manualSchemas
} as Record<string, any>;

export const swaggerSpec = swaggerJSDoc({
  definition: documentWithComponents,
  apis: ['src/modules/**/routes.ts']
});
