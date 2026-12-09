import 'server-only';
import { defaultAboutContent } from './about-defaults';
import { ABOUT_CONTENT_LIMIT, parseAboutContent } from './about-content';
import { createPageStore } from './page-storage';

export const ABOUT_CONTENT_TAG = 'published-about-page';

export const { read: readAboutContent, readPublished: getPublishedAbout, write: writeAboutContent } = createPageStore({
  bucket: 'about-page-content', path: 'about-v1.json', tag: ABOUT_CONTENT_TAG, limit: ABOUT_CONTENT_LIMIT,
  defaults: defaultAboutContent, parse: parseAboutContent,
});
