import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import scalar from '@scalar/fastify-api-reference';
import fastify from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { errorHandler } from '@/http/errors';
import { routes } from '@/http/routes';

export const app = fastify().withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(swagger, {
  openapi: {
    info: {
      title: 'Brev.ly API',
      description: 'API de encurtamento e gerenciamento de links',
      version: '1.0.0',
    },
  },
  transform: jsonSchemaTransform,
});

app.register(cors, {
  origin: true,
});

app.setErrorHandler(errorHandler);

app.register(routes);

app.get('/docs/json', async () => app.swagger());

app.register(scalar, {
  routePrefix: '/docs',
  configuration: {
    url: '/docs/json',
  },
});
