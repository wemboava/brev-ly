import { randomUUID } from 'node:crypto';
import { PassThrough } from 'node:stream';
import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';
import { AppError, ServiceUnavailableError } from '@/http/errors';
import { isR2Configured, uploadCsvToR2, type UploadCsvInput } from '@/lib/r2';

type ExportCsvDeps = {
  isStorageConfigured(): boolean;
  uploadCsv(input: UploadCsvInput): Promise<{ fileUrl: string }>;
};

const defaultDeps: ExportCsvDeps = {
  isStorageConfigured: isR2Configured,
  uploadCsv: uploadCsvToR2,
};

function escapeCsvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function formatCsvRow(row: {
  originalUrl: string;
  shortUrl: string;
  accessCount: number;
  createdAt: Date;
}) {
  return [
    escapeCsvCell(row.originalUrl),
    escapeCsvCell(row.shortUrl),
    String(row.accessCount),
    escapeCsvCell(row.createdAt.toISOString()),
  ].join(',');
}

function buildExportKey() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `exports/links-${timestamp}-${randomUUID()}.csv`;
}

export async function exportLinksCsv(deps: ExportCsvDeps = defaultDeps) {
  if (!deps.isStorageConfigured()) {
    throw new ServiceUnavailableError(
      'As variáveis de armazenamento Cloudflare R2 não estão configuradas.',
      'STORAGE_NOT_CONFIGURED'
    );
  }

  const fileKey = buildExportKey();
  const csvStream = new PassThrough();

  const writePromise = (async () => {
    csvStream.write('original_url,short_url,access_count,created_at\n');

    const rows = await db
      .select({
        originalUrl: links.originalUrl,
        shortUrl: links.shortUrl,
        accessCount: links.accessCount,
        createdAt: links.createdAt,
      })
      .from(links)
      .orderBy(asc(links.createdAt), asc(links.id));

    for (const row of rows) {
      csvStream.write(`${formatCsvRow(row)}\n`);
    }

    csvStream.end();
  })().catch((error) => {
    csvStream.destroy(error as Error);
    throw error;
  });

  try {
    const [{ fileUrl }] = await Promise.all([
      deps.uploadCsv({ fileKey, body: csvStream }),
      writePromise,
    ]);

    return { fileKey, fileUrl };
  } catch (error) {
    console.error('Falha ao exportar CSV:', error);
    const reason = error instanceof Error ? error.message : 'Erro desconhecido no storage';
    throw new AppError(500, `Falha ao exportar CSV: ${reason}`, 'EXPORT_FAILED');
  }
}
