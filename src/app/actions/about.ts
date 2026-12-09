'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { isAdminSession } from '@/lib/admin-session';
import { ABOUT_CONTENT_LIMIT, parseAboutContent, type AboutContent } from '@/lib/about-content';
import { ABOUT_CONTENT_TAG, writeAboutContent } from '@/lib/about-storage';
import type { PageSaveState } from '@/lib/page-editor-state';

export async function saveAboutContent(_previous: PageSaveState, form: FormData): Promise<PageSaveState> {
  if (!(await isAdminSession())) return { error: 'Sign in again before publishing About page changes.' };
  const value = form.get('content');
  if (typeof value !== 'string' || Buffer.byteLength(value) > ABOUT_CONTENT_LIMIT) {
    return { error: 'The About page content is missing or too large.' };
  }

  let content: AboutContent;
  try {
    content = parseAboutContent(JSON.parse(value));
  } catch (error) {
    return { error: error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'The About page content could not be read.' };
  }

  try {
    await writeAboutContent(content);
  } catch (error) {
    console.error('About page publish failed:', error);
    return { error: 'The About page could not be published. Your edits are still in the form. Try again.' };
  }

  updateTag(ABOUT_CONTENT_TAG);
  revalidatePath('/about');
  return { saved: true };
}
