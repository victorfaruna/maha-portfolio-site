import 'server-only';
import { requireAdminSession } from '@/lib/admin-session';
import { createServerClient } from '@/lib/supabase/server';
import { HOME_MEDIA_BUCKET } from './home-storage';
import { mediaFileName, type MediaImage } from './media';

const sources = new Map([
  [HOME_MEDIA_BUCKET, 'Page images'],
  ['publication-images', 'Publications'],
  ['media-gallery', 'Media gallery'],
  ['book-covers', 'Book covers'],
  ['speaking-media', 'Speaking & media'],
  ['testimonial-photos', 'Testimonials'],
]);

const imageExtension = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;
const pageSize = 100;

export async function readMediaLibrary() {
  await requireAdminSession();
  const storage = createServerClient().storage;
  const { data, error } = await storage.listBuckets();
  if (error) throw error;
  const results = await Promise.allSettled(data.flatMap(({ name, public: isPublic }) => {
    const source = sources.get(name);
    return isPublic && source ? [readBucket(name, source)] : [];
  }));
  const images = results.flatMap(result => result.status === 'fulfilled' ? result.value : []);
  images.sort((a, b) => b.addedAt.localeCompare(a.addedAt) || a.name.localeCompare(b.name));
  return { images, incomplete: results.some(result => result.status === 'rejected') };

  async function readBucket(name: string, source: string) {
    const bucket = storage.from(name);
    const images: MediaImage[] = [];
    const folders = [''];

    for (const folder of folders) {
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await bucket.list(folder, { limit: pageSize, offset, sortBy: { column: 'name', order: 'asc' } });
        if (error) throw error;

        for (const file of data) {
          const path = folder ? folder + '/' + file.name : file.name;
          if (!file.id) {
            folders.push(path);
          } else if (imageExtension.test(file.name)) {
            images.push({ url: bucket.getPublicUrl(path).data.publicUrl, name: mediaFileName(file.name), source, addedAt: file.created_at ?? '' });
          }
        }
        if (data.length < pageSize) break;
      }
    }
    return images;
  }
}
