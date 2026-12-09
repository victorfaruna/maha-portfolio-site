import 'server-only';
import { createServerClient } from '@/lib/supabase/server';
import { defaultHomeContent, HOME_CONTENT_LIMIT, HOME_IMAGE_LIMIT, HOME_IMAGE_TYPES, parseHomeContent } from './home-content';
import { createPageStore, ensureStorageBucket } from './page-storage';

export const HOME_CONTENT_TAG = 'published-homepage';
export const HOME_MEDIA_BUCKET = 'homepage-media';

export const { read: readHomeContent, readPublished: getPublishedHome, write: writeHomeContent } = createPageStore({
  bucket: 'homepage-content', path: 'home-v1.json', tag: HOME_CONTENT_TAG, limit: HOME_CONTENT_LIMIT,
  defaults: defaultHomeContent, parse: parseHomeContent,
});

export async function writeHomeImage(path: string, bytes: Uint8Array, type: string) {
  const storage = createServerClient().storage;
  await ensureStorageBucket(storage, HOME_MEDIA_BUCKET, { public: true, fileSizeLimit: HOME_IMAGE_LIMIT, allowedMimeTypes: [...HOME_IMAGE_TYPES] });
  const bucket = storage.from(HOME_MEDIA_BUCKET);
  const { error } = await bucket.upload(path, bytes, { cacheControl: '31536000', contentType: type });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
