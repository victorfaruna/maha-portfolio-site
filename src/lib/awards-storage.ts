import 'server-only';
import { defaultAwardsContent } from '@/app/awards/content';
import { AWARDS_CONTENT_LIMIT, parseAwardsContent } from './awards-content';
import { createPageStore } from './page-storage';

export const AWARDS_CONTENT_TAG = 'published-awards-page-v2';

export const { read: readAwardsContent, readPublished: getPublishedAwards, write: writeAwardsContent } = createPageStore({
  bucket: 'awards-page-content', path: 'awards-v1.json', tag: AWARDS_CONTENT_TAG, limit: AWARDS_CONTENT_LIMIT,
  defaults: defaultAwardsContent, parse: parseAwardsContent,
});
