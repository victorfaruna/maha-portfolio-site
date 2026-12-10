'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { isAdminSession } from '@/lib/admin-session';
import { AI_SOLUTIONS_LIMIT, parseInActionContent } from '@/lib/ai-solutions-content';
import { IN_ACTION_CONTENT_TAG, writeInActionContent } from '@/lib/in-action-storage';
import type { PageSaveState } from '@/lib/page-editor-state';

export async function saveInActionContent(_previous: PageSaveState, form: FormData): Promise<PageSaveState> {
  if (!(await isAdminSession())) return { error: 'Sign in again before publishing In Action changes.' };
  const value = form.get('content');
  if (typeof value !== 'string' || Buffer.byteLength(value) > AI_SOLUTIONS_LIMIT) {
    return { error: 'The In Action content is missing or too large.' };
  }

  let content;
  try {
    content = parseInActionContent(JSON.parse(value));
  } catch (error) {
    return { error: error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'The In Action content could not be read.' };
  }

  try {
    await writeInActionContent(content);
  } catch (error) {
    console.error('In Action page publish failed:', error);
    return { error: 'In Action could not be published. Your edits are still in the form. Try again.' };
  }

  updateTag(IN_ACTION_CONTENT_TAG);
  revalidatePath('/in-action');
  return { saved: true };
}
