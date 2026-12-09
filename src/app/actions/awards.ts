'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { isAdminSession } from '@/lib/admin-session';
import { AWARDS_CONTENT_LIMIT, parseAwardsContent } from '@/lib/awards-content';
import { AWARDS_CONTENT_TAG, writeAwardsContent } from '@/lib/awards-storage';
import type { PageSaveState } from '@/lib/page-editor-state';

export async function saveAwardsContent(_previous: PageSaveState, form: FormData): Promise<PageSaveState> {
  if (!(await isAdminSession())) return { error: 'Sign in again before publishing Awards & Fellowships changes.' };
  const value = form.get('content');
  if (typeof value !== 'string' || Buffer.byteLength(value) > AWARDS_CONTENT_LIMIT) {
    return { error: 'The Awards & Fellowships content is missing or too large.' };
  }

  let content;
  try {
    content = parseAwardsContent(JSON.parse(value));
  } catch (error) {
    return { error: error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'The Awards & Fellowships content could not be read.' };
  }

  try {
    await writeAwardsContent(content);
  } catch (error) {
    console.error('Awards & Fellowships page publish failed:', error);
    return { error: 'Awards & Fellowships could not be published. Your edits are still in the form. Try again.' };
  }

  updateTag(AWARDS_CONTENT_TAG);
  revalidatePath('/awards');
  return { saved: true };
}
