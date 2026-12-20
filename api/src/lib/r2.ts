import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { Readable } from 'node:stream';
import { z } from 'zod';
import { env } from '@/env';

export type UploadCsvInput = {
  fileKey: string;
  body: Readable;
};

const r2EnvSchema = z.object({
  accountId: z.string().min(1),
  accessKeyId: z.string().min(1),
  secretAccessKey: z.string().min(1),
  bucket: z.string().min(1),
  publicUrl: z.string().url().min(1),
});

function getR2Config() {
  const parsed = r2EnvSchema.safeParse({
    accountId: env.CLOUDFLARE_ACCOUNT_ID,
    accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
    secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY,
    bucket: env.CLOUDFLARE_BUCKET,
    publicUrl: env.CLOUDFLARE_PUBLIC_URL?.replace(/\/+$/, ''),
  });

  return parsed.success ? parsed.data : null;
}

export function isR2Configured() {
  return getR2Config() !== null;
}

async function streamToBuffer(stream: Readable) {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  return Buffer.concat(chunks);
}

export async function uploadCsvToR2(input: UploadCsvInput) {
  const config = getR2Config();
  if (!config) {
    throw new Error('Armazenamento Cloudflare R2 não configurado');
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });

  const body = await streamToBuffer(input.body);

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: input.fileKey,
      Body: body,
      ContentLength: body.length,
      ContentType: 'text/csv; charset=utf-8',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );

  return {
    fileUrl: `${config.publicUrl}/${input.fileKey}`,
  };
}
