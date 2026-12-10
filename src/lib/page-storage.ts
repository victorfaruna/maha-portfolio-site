import 'server-only';
import { unstable_cache } from 'next/cache';
import { createServerClient } from '@/lib/supabase/server';

export function isMissingStorageObject(error: { status?: number; statusCode?: string }) {
  return error.status === 404 || error.statusCode === '404' || error.statusCode === 'NoSuchKey' || error.statusCode === 'NoSuchBucket';
}

export async function ensureStorageBucket(storage: ReturnType<typeof createServerClient>['storage'], name: string, options: {
  public: boolean;
  fileSizeLimit: number;
  allowedMimeTypes: string[];
}) {
  const existing = await storage.getBucket(name);
  if (existing.error) {
    if (!isMissingStorageObject(existing.error)) throw existing.error;
    const created = await storage.createBucket(name, options);
    if (!created.error) return;

    // Another request may have created the bucket between lookup and creation.
    const retry = await storage.getBucket(name);
    if (retry.error || retry.data.public !== options.public) throw created.error;
  } else if (existing.data.public !== options.public) {
    throw new Error(`Unexpected visibility for ${name}.`);
  }
}

export function createPageStore<T>({ bucket, path, tag, limit, defaults, parse, readMissing }: {
  bucket: string;
  path: string;
  tag: string;
  limit: number;
  defaults: T;
  parse: (value: unknown) => T;
  readMissing?: (timeout: number) => Promise<T>;
}) {
  async function read(timeout = 10_000): Promise<T> {
    const { data, error } = await createServerClient().storage.from(bucket).download(path, {}, {
      cache: 'no-store', signal: AbortSignal.timeout(timeout),
    });
    if (error) {
      if (isMissingStorageObject(error)) return readMissing ? readMissing(timeout) : defaults;
      throw error;
    }
    if (data.size > limit) throw new Error('Page content exceeds the storage limit.');
    return parse(JSON.parse(await data.text()));
  }

  const cached = unstable_cache(() => read(4000), [tag], { tags: [tag], revalidate: 300 });

  async function readPublished() {
    try {
      return await cached();
    } catch {
      return defaults;
    }
  }

  async function write(content: T) {
    const storage = createServerClient().storage;
    await ensureStorageBucket(storage, bucket, { public: false, fileSizeLimit: limit, allowedMimeTypes: ['application/json'] });
    const { error } = await storage.from(bucket).upload(path, JSON.stringify(content), {
      cacheControl: '0', contentType: 'application/json', upsert: true,
    });
    if (error) throw error;
  }

  return { read, readPublished, write };
}
