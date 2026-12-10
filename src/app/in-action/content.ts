import { defaultAiSolutionsContent, type AiSolutionsContent } from '@/app/ai-solutions/content';
import type { InActionContent } from '@/lib/ai-solutions-content';

export function migrateInActionSection(section: AiSolutionsContent['inAction']): InActionContent {
  const [featured, ...photos] = section.photos;
  const { src, alt } = featured ?? defaultAiSolutionsContent.inAction.photos[0];
  return { ...section, photos, hero: { src, alt } };
}

export const defaultInActionContent = migrateInActionSection(defaultAiSolutionsContent.inAction);
