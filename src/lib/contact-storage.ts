import 'server-only';
import { requireAdminSession } from '@/lib/admin-session';
import { createServerClient } from '@/lib/supabase/server';
import { ensureStorageBucket, isMissingStorageObject } from './page-storage';
import type { ContactMessage } from './contact';

const inboxBucket = 'contact-messages';
const inboxSize = 20;
const messageByteLimit = 24 * 1024;

type StoredMessage = ContactMessage & { id: string; receivedAt: string };

export async function storeContactMessage(message: ContactMessage) {
  const receivedAt = new Date().toISOString();
  const id = receivedAt.replaceAll(':', '-') + '_' + crypto.randomUUID();
  const storage = createServerClient().storage;
  await ensureStorageBucket(storage, inboxBucket, {
    public: false,
    fileSizeLimit: messageByteLimit,
    allowedMimeTypes: ['application/json'],
  });
  const { error } = await storage.from(inboxBucket).upload(
    id + '.json',
    JSON.stringify({ ...message, id, receivedAt } satisfies StoredMessage),
    { contentType: 'application/json', cacheControl: '0', upsert: false },
  );
  if (error) throw error;
}

export async function readContactInbox(page: number) {
  await requireAdminSession();
  const bucket = createServerClient().storage.from(inboxBucket);
  const { data, error } = await bucket.list('', {
    limit: inboxSize + 1,
    offset: (page - 1) * inboxSize,
    sortBy: { column: 'name', order: 'desc' },
  });
  if (error) {
    if (isMissingStorageObject(error)) return { messages: [], hasNext: false };
    throw error;
  }
  const messages = await Promise.all(data.slice(0, inboxSize).map(async ({ name }) => {
    const { data: file, error: downloadError } = await bucket.download(name, {}, { cache: 'no-store' });
    if (downloadError) throw downloadError;
    return JSON.parse(await file.text()) as StoredMessage;
  }));
  return { messages, hasNext: data.length > inboxSize };
}
