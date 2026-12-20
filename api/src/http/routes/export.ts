import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { exportLinksCsv } from '@/modules/links/csv-export';

const errorMessageSchema = z.object({
  message: z.string(),
});

export async function exportRoutes(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/links/export',
    {
      schema: {
        response: {
          201: z.object({
            fileKey: z.string(),
            fileUrl: z.string().url(),
          }),
          503: errorMessageSchema,
          500: errorMessageSchema,
        },
      },
    },
    async (_, reply) => {
      const result = await exportLinksCsv();
      return reply.status(201).send(result);
    }
  );
}
