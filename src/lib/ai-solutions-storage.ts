import 'server-only';
import { defaultAiSolutionsContent } from '@/app/ai-solutions/content';
import { AI_SOLUTIONS_LIMIT, parseAiSolutionsContent } from './ai-solutions-content';
import { createPageStore } from './page-storage';

export const AI_SOLUTIONS_CONTENT_TAG = 'published-ai-solutions-page';
export const AI_SOLUTIONS_CONTENT_BUCKET = 'ai-solutions-content';

export const { read: readAiSolutionsContent, readPublished: getPublishedAiSolutions, write: writeAiSolutionsContent } = createPageStore({
  bucket: AI_SOLUTIONS_CONTENT_BUCKET, path: 'ai-solutions-v1.json', tag: AI_SOLUTIONS_CONTENT_TAG, limit: AI_SOLUTIONS_LIMIT,
  defaults: defaultAiSolutionsContent, parse: parseAiSolutionsContent,
});
