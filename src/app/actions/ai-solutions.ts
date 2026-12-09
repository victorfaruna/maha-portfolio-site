'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { isAdminSession } from '@/lib/admin-session';
import { AI_SOLUTIONS_LIMIT, parseAiSolutionsContent } from '@/lib/ai-solutions-content';
import { AI_SOLUTIONS_CONTENT_TAG, writeAiSolutionsContent } from '@/lib/ai-solutions-storage';
import type { PageSaveState } from '@/lib/page-editor-state';

export async function saveAiSolutionsContent(_previous: PageSaveState, form: FormData): Promise<PageSaveState> {
  if (!(await isAdminSession())) return { error: 'Sign in again before publishing AI Solutions changes.' };
  const value = form.get('content');
  if (typeof value !== 'string' || Buffer.byteLength(value) > AI_SOLUTIONS_LIMIT) {
    return { error: 'The AI Solutions content is missing or too large.' };
  }

  let content;
  try {
    content = parseAiSolutionsContent(JSON.parse(value));
  } catch (error) {
    return { error: error instanceof Error && !(error instanceof SyntaxError) ? error.message : 'The AI Solutions content could not be read.' };
  }

  try {
    await writeAiSolutionsContent(content);
  } catch (error) {
    console.error('AI Solutions page publish failed:', error);
    return { error: 'AI Solutions could not be published. Your edits are still in the form. Try again.' };
  }

  updateTag(AI_SOLUTIONS_CONTENT_TAG);
  revalidatePath('/ai-solutions');
  return { saved: true };
}
