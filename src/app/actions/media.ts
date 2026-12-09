'use server';

import { readMediaLibrary } from '@/lib/media-storage';

export async function browseMediaLibrary() {
  return readMediaLibrary();
}
