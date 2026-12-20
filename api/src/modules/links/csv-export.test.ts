import { eq } from 'drizzle-orm';
import { describe, expect, it, vi } from 'vitest';
import { db } from '@/db';
import { links } from '@/db/schema';
import { ServiceUnavailableError } from '@/http/errors';
import { exportLinksCsv } from './csv-export';
import { createLink } from './links.service';

async function streamToString(stream: NodeJS.ReadableStream) {
  const chunks: string[] = [];
  for await (const chunk of stream) {
    chunks.push(String(chunk));
  }
  return chunks.join('');
}

describe('csv-export', () => {
  it('falha com ServiceUnavailableError quando o R2 não está configurado', async () => {
    const uploadSpy = vi.fn();

    await expect(
      exportLinksCsv({
        isStorageConfigured: () => false,
        uploadCsv: uploadSpy,
      })
    ).rejects.toBeInstanceOf(ServiceUnavailableError);

    expect(uploadSpy).not.toHaveBeenCalled();
  });

  it('gera CSV com os links cadastrados e retorna a URL pública', async () => {
    const first = await createLink({
      originalUrl: 'https://example.com/first',
      shortUrl: `export-first-${Date.now()}`,
    });
    const second = await createLink({
      originalUrl: 'https://example.com/second',
      shortUrl: `export-second-${Date.now()}`,
    });

    await db
      .update(links)
      .set({ accessCount: 3 })
      .where(eq(links.id, second.id));

    let capturedCsv = '';

    const result = await exportLinksCsv({
      isStorageConfigured: () => true,
      uploadCsv: async ({ fileKey, body }) => {
        capturedCsv = await streamToString(body);
        return { fileUrl: `https://cdn.example.com/${fileKey}` };
      },
    });

    expect(result.fileKey).toMatch(/^exports\/links-.*\.csv$/);
    expect(result.fileUrl).toContain(result.fileKey);
    expect(capturedCsv).toContain('original_url,short_url,access_count,created_at');
    expect(capturedCsv).toContain(first.shortUrl);
    expect(capturedCsv).toContain(second.shortUrl);
    expect(capturedCsv).toContain(',3,');
  });
});
