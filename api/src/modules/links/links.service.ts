import { asc, count, desc, eq, ilike, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { links } from '@/db/schema';
import { ConflictError, NotFoundError } from '@/http/errors';

export const createLinkSchema = z.object({
  originalUrl: z.string().url({ message: 'Informe uma URL válida' }),
  shortUrl: z
    .string()
    .min(3, { message: 'O link curto deve ter pelo menos 3 caracteres' })
    .max(50, { message: 'O link curto deve ter no máximo 50 caracteres' })
    .regex(/^[a-zA-Z0-9_-]+$/, {
      message: 'Use apenas letras, números, _ e -',
    }),
});

export const listLinksSchema = z.object({
  searchQuery: z.string().optional(),
  sortBy: z.enum(['createdAt', 'accessCount']).optional(),
  sortDirection: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().optional().default(1).pipe(z.number().min(1)),
  pageSize: z.coerce.number().int().optional().default(20).pipe(z.number().min(1)),
});

export type CreateLinkInput = z.input<typeof createLinkSchema>;
export type ListLinksInput = z.input<typeof listLinksSchema>;

export async function createLink(input: CreateLinkInput) {
  const { originalUrl, shortUrl } = createLinkSchema.parse(input);

  const [existing] = await db
    .select({ id: links.id })
    .from(links)
    .where(eq(links.shortUrl, shortUrl))
    .limit(1);

  if (existing) {
    throw new ConflictError('Esse link curto já está em uso.', 'SHORT_URL_ALREADY_EXISTS');
  }

  const [created] = await db
    .insert(links)
    .values({ originalUrl, shortUrl })
    .returning();

  return created;
}

export async function listLinks(input: ListLinksInput) {
  const { searchQuery, sortBy, sortDirection, page, pageSize } =
    listLinksSchema.parse(input);

  const filter = searchQuery ? ilike(links.shortUrl, `%${searchQuery}%`) : undefined;

  const [items, [{ total }]] = await Promise.all([
    db
      .select({
        id: links.id,
        originalUrl: links.originalUrl,
        shortUrl: links.shortUrl,
        accessCount: links.accessCount,
        createdAt: links.createdAt,
      })
      .from(links)
      .where(filter)
      .orderBy((fields) => {
        if (sortBy) {
          return sortDirection === 'asc' ? asc(fields[sortBy]) : desc(fields[sortBy]);
        }
        return desc(fields.createdAt);
      })
      .offset((page - 1) * pageSize)
      .limit(pageSize),

    db.select({ total: count(links.id) }).from(links).where(filter),
  ]);

  return { links: items, total, page, pageSize };
}

export async function resolveLink(shortUrl: string) {
  if (!shortUrl.trim()) {
    throw new NotFoundError('Link não encontrado.');
  }

  const [updated] = await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.shortUrl, shortUrl))
    .returning({ originalUrl: links.originalUrl });

  if (!updated) {
    throw new NotFoundError('Link não encontrado.');
  }

  return { originalUrl: updated.originalUrl };
}

export async function deleteLink(id: string) {
  if (!id.trim()) {
    throw new NotFoundError('Link não encontrado.');
  }

  const [removed] = await db
    .delete(links)
    .where(eq(links.id, id))
    .returning({ id: links.id });

  if (!removed) {
    throw new NotFoundError('Link não encontrado.');
  }

  return { success: true as const };
}
