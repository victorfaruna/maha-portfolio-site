'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath, updateTag } from 'next/cache';
import { isAdminSession } from '@/lib/admin-session';
import { HOME_CONTENT_LIMIT, HOME_IMAGE_LIMIT, parseHomeContent, type HomeContent } from '@/lib/home-content';
import { HOME_CONTENT_TAG, writeHomeContent, writeHomeImage } from '@/lib/home-storage';
import { isValidTestimonialPhoto as isSupportedPhoto } from '@/lib/testimonials';

export type HomeSaveState = { error?: string; saved?: boolean };

export async function saveHomeContent(_previous: HomeSaveState, form: FormData): Promise<HomeSaveState> {
  if (!(await isAdminSession())) return { error: 'Sign in again before publishing homepage changes.' };

  const value = form.get('content');
  if (typeof value !== 'string' || Buffer.byteLength(value) > HOME_CONTENT_LIMIT) {
    return { error: 'The homepage content is missing or too large.' };
  }
  let content: HomeContent;
  try {
    content = parseHomeContent(JSON.parse(value));
  } catch (error) {
    return { error: error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'The homepage content could not be read.' };
  }

  try {
    await writeHomeContent(content);
  } catch (error) {
    console.error('Homepage publish failed:', error);
    return { error: 'The homepage could not be published. Your edits are still in the form. Try again.' };
  }
  updateTag(HOME_CONTENT_TAG);
  revalidatePath('/');
  return { saved: true };
}

const imageExtensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function uploadHomeImage(form: FormData): Promise<{ url?: string; error?: string }> {
  if (!(await isAdminSession())) return { error: 'Sign in again before uploading photos.' };

  const file = form.get('image');
  if (!(file instanceof File) || !file.size || file.size > HOME_IMAGE_LIMIT) {
    return { error: 'Choose an image up to 2 MB.' };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isSupportedPhoto(bytes, file.type)) return { error: 'Choose a valid JPG, PNG, or WebP image.' };

  try {
    const stem = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 64).replace(/^-+|-+$/g, '');
    const path = (stem ? stem + '-' : '') + randomUUID() + '.' + imageExtensions[file.type];
    return { url: await writeHomeImage(path, bytes, file.type) };
  } catch (error) {
    console.error('Homepage image upload failed:', error);
    return { error: 'The image could not be uploaded. Try again or enter an image URL.' };
  }
}
