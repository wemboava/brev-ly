import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  createLink,
  createLinkSchema,
  deleteLink,
  listLinks,
  listLinksSchema,
  resolveLink,
} from '@/modules/links/links.service';

const linkResponseSchema = z.object({
  id: z.string(),
  originalUrl: z.string(),
  shortUrl: z.string(),
  accessCount: z.number(),
  createdAt: z.date(),
});

const errorMessageSchema = z.object({
  message: z.string(),
});

export async function linksRoutes(app: FastifyInstance) {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();

  typedApp.get(
    '/links',
    {
      schema: {
        querystring: listLinksSchema,
        response: {
          200: z.object({
            links: z.array(linkResponseSchema),
            total: z.number(),
            page: z.number(),
            pageSize: z.number(),
          }),
        },
      },
    },
    async (request, reply) => {
      const result = await listLinks(request.query);
      return reply.status(200).send(result);
    }
  );

  typedApp.post(
    '/links',
    {
      schema: {
        body: createLinkSchema,
        response: {
          201: linkResponseSchema,
          409: errorMessageSchema,
        },
      },
    },
    async (request, reply) => {
      const link = await createLink(request.body);
      return reply.status(201).send(link);
    }
  );

  typedApp.get(
    '/links/:shortUrl',
    {
      schema: {
        params: z.object({
          shortUrl: z.string(),
        }),
        response: {
          200: z.object({
            originalUrl: z.string(),
          }),
          404: errorMessageSchema,
        },
      },
    },
    async (request, reply) => {
      const link = await resolveLink(request.params.shortUrl);
      return reply.status(200).send(link);
    }
  );

  typedApp.delete(
    '/links/:id',
    {
      schema: {
        params: z.object({
          id: z.string(),
        }),
        response: {
          204: z.null().describe('Link removido com sucesso'),
          404: errorMessageSchema,
        },
      },
    },
    async (request, reply) => {
      await deleteLink(request.params.id);
      return reply.status(204).send(null);
    }
  );
}
