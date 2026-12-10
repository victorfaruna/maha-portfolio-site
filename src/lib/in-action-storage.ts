import 'server-only';
import { defaultInActionContent, migrateInActionSection } from '@/app/in-action/content';
import { AI_SOLUTIONS_LIMIT, parseInActionContent } from './ai-solutions-content';
import { AI_SOLUTIONS_CONTENT_BUCKET, readAiSolutionsContent } from './ai-solutions-storage';
import { createPageStore } from './page-storage';

export const IN_ACTION_CONTENT_TAG = 'published-in-action-page';

export const { read: readInActionContent, readPublished: getPublishedInAction, write: writeInActionContent } = createPageStore({
  bucket: AI_SOLUTIONS_CONTENT_BUCKET,
  path: 'in-action-v1.json',
  tag: IN_ACTION_CONTENT_TAG,
  limit: AI_SOLUTIONS_LIMIT,
  defaults: defaultInActionContent,
  parse: parseInActionContent,
  readMissing: async timeout => migrateInActionSection((await readAiSolutionsContent(timeout)).inAction),
});
