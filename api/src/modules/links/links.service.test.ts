import { describe, expect, it } from 'vitest';
import { ConflictError, NotFoundError } from '@/http/errors';
import { createLink, deleteLink, listLinks, resolveLink } from './links.service';

describe('links.service', () => {
  it('cria e lista links com paginação e filtro', async () => {
    await createLink({ originalUrl: 'https://example.com/1', shortUrl: 'alpha-1' });
    await createLink({ originalUrl: 'https://example.com/2', shortUrl: 'beta-2' });

    const all = await listLinks({ page: 1, pageSize: 10 });
    expect(all.total).toBe(2);
    expect(all.links).toHaveLength(2);

    const filtered = await listLinks({ searchQuery: 'alpha', page: 1, pageSize: 10 });
    expect(filtered.total).toBe(1);
    expect(filtered.links[0]?.shortUrl).toBe('alpha-1');
  });

  it('lança ConflictError ao tentar criar link curto duplicado', async () => {
    await createLink({ originalUrl: 'https://example.com/a', shortUrl: 'duplicado' });

    await expect(
      createLink({ originalUrl: 'https://example.com/b', shortUrl: 'duplicado' })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('incrementa accessCount ao resolver link e lança NotFoundError quando inexistente', async () => {
    const created = await createLink({
      originalUrl: 'https://example.com/alvo',
      shortUrl: 'alvo-1',
    });

    const resolved = await resolveLink('alvo-1');
    expect(resolved.originalUrl).toBe('https://example.com/alvo');

    const { links } = await listLinks({ searchQuery: 'alvo-1', page: 1, pageSize: 10 });
    expect(links[0]?.id).toBe(created.id);
    expect(links[0]?.accessCount).toBe(1);

    await expect(resolveLink('nao-existe')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('remove um link existente e lança NotFoundError ao remover inexistente', async () => {
    const created = await createLink({
      originalUrl: 'https://example.com/del',
      shortUrl: 'para-deletar',
    });

    const result = await deleteLink(created.id);
    expect(result.success).toBe(true);

    await expect(deleteLink(created.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});
