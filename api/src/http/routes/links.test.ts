import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '@/app';

describe('Rotas de links', () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /links cria link com 201 e retorna 409 em duplicidade', async () => {
    const shortUrl = `route-${Date.now()}`;

    const created = await app.inject({
      method: 'POST',
      url: '/links',
      payload: { originalUrl: 'https://example.com', shortUrl },
    });

    expect(created.statusCode).toBe(201);
    const body = created.json();
    expect(body.shortUrl).toBe(shortUrl);
    expect(body.accessCount).toBe(0);

    const duplicate = await app.inject({
      method: 'POST',
      url: '/links',
      payload: { originalUrl: 'https://example.com/other', shortUrl },
    });

    expect(duplicate.statusCode).toBe(409);
    expect(duplicate.json()).toHaveProperty('message');
  });

  it('POST /links retorna 400 para payload inválido', async () => {
    const invalidUrl = await app.inject({
      method: 'POST',
      url: '/links',
      payload: { originalUrl: 'not-a-url', shortUrl: 'valid-slug' },
    });
    expect(invalidUrl.statusCode).toBe(400);

    const invalidSlug = await app.inject({
      method: 'POST',
      url: '/links',
      payload: { originalUrl: 'https://example.com', shortUrl: 'a' },
    });
    expect(invalidSlug.statusCode).toBe(400);
  });

  it('GET /links, GET /links/:shortUrl e DELETE /links/:id funcionam ponta a ponta', async () => {
    const created = await app.inject({
      method: 'POST',
      url: '/links',
      payload: { originalUrl: 'https://example.com/e2e', shortUrl: 'e2e-link' },
    });
    const { id } = created.json();

    const list = await app.inject({ method: 'GET', url: '/links' });
    expect(list.statusCode).toBe(200);
    expect(list.json().total).toBe(1);

    const resolved = await app.inject({ method: 'GET', url: '/links/e2e-link' });
    expect(resolved.statusCode).toBe(200);
    expect(resolved.json().originalUrl).toBe('https://example.com/e2e');

    const removed = await app.inject({ method: 'DELETE', url: `/links/${id}` });
    expect(removed.statusCode).toBe(204);

    const missing = await app.inject({ method: 'GET', url: '/links/e2e-link' });
    expect(missing.statusCode).toBe(404);
  });
});
