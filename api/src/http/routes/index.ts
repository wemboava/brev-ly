import { FastifyInstance } from 'fastify';
import { exportRoutes } from './export';
import { healthRoutes } from './health';
import { linksRoutes } from './links';

export async function routes(app: FastifyInstance) {
  await app.register(healthRoutes);
  await app.register(exportRoutes);
  await app.register(linksRoutes);
}
