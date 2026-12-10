import type { AiGalleryPhoto, AiSolutionsContent } from '@/app/ai-solutions/content';
import { isHomeUrl } from './home-content';

export const AI_SOLUTIONS_LIMIT = 150_000;
export const AI_SERVICE_LIMIT = 12;
export const AI_INITIATIVE_LIMIT = 8;
export const AI_PHOTO_LIMIT = 16;

export type AiContentField = { label: string; kind?: 'area' | 'image' | 'link'; optional?: boolean };
export type InActionContent = AiSolutionsContent['inAction'] & { hero: Pick<AiGalleryPhoto, 'src' | 'alt'> };

export const aiFields = {
  hero: {
    label: { label: 'Hero label' }, headline: { label: 'Headline', kind: 'area' }, subheading: { label: 'Subheading', optional: true },
    description: { label: 'Hero description', kind: 'area' }, expertiseLabel: { label: 'Expertise button label' }, initiativesLabel: { label: 'Initiatives button label' },
    portrait: { label: 'Hero artwork', kind: 'image' }, portraitAlt: { label: 'Hero artwork description' },
    portraitNote: { label: 'Artwork label', optional: true }, caption: { label: 'Artwork caption', optional: true }, region: { label: 'Artwork region', optional: true },
  },
  expertise: {
    label: { label: 'Expertise label' }, heading: { label: 'Expertise heading', kind: 'area' }, description: { label: 'Expertise description', kind: 'area' },
    ctaLabel: { label: 'Expertise button label' }, ctaHref: { label: 'Expertise button destination', kind: 'link' },
  },
  service: { title: { label: 'Service title' }, description: { label: 'Service description', kind: 'area' } },
  initiativesIntro: {
    label: { label: 'Initiatives label' }, heading: { label: 'Initiatives heading' }, description: { label: 'Initiatives introduction', kind: 'area' },
  },
  initiative: {
    name: { label: 'Initiative name' }, category: { label: 'Category' }, title: { label: 'Initiative title' },
    subtitle: { label: 'Subtitle', optional: true }, eyebrow: { label: 'Label above the title', optional: true },
    description: { label: 'Initiative description', kind: 'area' }, caption: { label: 'Logo caption', optional: true },
    framework: { label: 'Framework statement', kind: 'area', optional: true }, frameworkNote: { label: 'Framework note', kind: 'area', optional: true },
    logo: { label: 'Initiative logo', kind: 'image' }, logoAlt: { label: 'Logo description' },
    href: { label: 'Initiative button destination', kind: 'link', optional: true }, cta: { label: 'Initiative button label', optional: true },
  },
  galleryPhoto: { src: { label: 'Gallery photo', kind: 'image' }, alt: { label: 'Gallery photo description' } },
  closing: {
    label: { label: 'Closing section label' }, quote: { label: 'Closing quote', kind: 'area' }, emphasis: { label: 'Highlighted ending', optional: true },
    name: { label: 'Quote attribution' }, photo: { label: 'Closing photo', kind: 'image' }, photoAlt: { label: 'Closing photo description' },
    ctaLabel: { label: 'Closing button label' }, ctaHref: { label: 'Closing button destination', kind: 'link' },
  },
} as const satisfies Record<string, Record<string, AiContentField>>;

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('The AI Solutions page has an invalid section.');
  return value as Record<string, unknown>;
}

function text(value: unknown, label: string, limit = 250, optional = false) {
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.length > limit) {
    throw new Error(`${label} ${optional ? 'is optional and allows at most' : 'is required and allows at most'} ${limit.toLocaleString('en')} characters.`);
  }
  return value.trim();
}

function fields<T extends Record<string, AiContentField>>(value: unknown, schema: T) {
  const data = record(value);
  return Object.fromEntries(Object.entries(schema).map(([key, field]) => {
    const isUrl = field.kind === 'image' || field.kind === 'link';
    const result = text(data[key], field.label, isUrl ? 2000 : field.kind === 'area' ? 8000 : 250, field.optional);
    if (isUrl && result && !isHomeUrl(result, field.kind === 'link')) {
      throw new Error(`${field.label} must use an HTTPS URL or a path on this site.`);
    }
    return [key, result];
  })) as Record<keyof T, string>;
}

function lines(value: unknown, label: string, min = 1, max = 20) {
  if (!Array.isArray(value) || value.length > max + 20) throw new Error(`Use between ${min} and ${max} entries for ${label}.`);
  const result = value.map(item => text(item, label, 3000, true)).filter(Boolean);
  if (result.length < min || result.length > max) throw new Error(`Use between ${min} and ${max} entries for ${label}.`);
  return result;
}

function items<T extends { id: string }>(value: unknown, label: string, min: number, max: number, parse: (item: Record<string, unknown>) => T) {
  if (!Array.isArray(value) || value.length < min || value.length > max) throw new Error(`Use between ${min} and ${max} ${label}.`);
  const result = value.map(item => parse(record(item)));
  if (new Set(result.map(item => item.id)).size !== result.length) throw new Error(`Each entry in ${label} must be unique.`);
  return result;
}

function itemId(value: unknown) {
  const id = text(value, 'Item identifier', 64);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('An item identifier is invalid.');
  return id;
}

function galleryPhotoUrl(src: string) {
  return src.replace(
    /^(\/images\/images(?: |%20)for(?: |%20)in(?: |%20)focus\/[a-f0-9-]{36})\.jfif$/i,
    '$1.jpeg',
  );
}

function parseInActionSection(value: unknown): AiSolutionsContent['inAction'] {
  const section = record(value);
  return {
    title: text(section.title, 'In Action heading'),
    lead: lines(section.lead, 'In Action opening', 0, 6),
    paragraphs: lines(section.paragraphs, 'In Action paragraphs', 1, 16),
    photos: items(section.photos, 'gallery photos', 0, AI_PHOTO_LIMIT, (item): AiGalleryPhoto => {
      const layout = item.layout;
      if (layout !== 'lead' && layout !== 'portrait' && layout !== 'landscape') throw new Error('Choose a valid gallery photo layout.');
      const { src, alt } = fields(item, aiFields.galleryPhoto);
      return { id: itemId(item.id), src: galleryPhotoUrl(src), alt, layout };
    }),
  };
}

export function parseInActionContent(value: unknown): InActionContent {
  const data = record(value);
  const hero = fields(data.hero, {
    src: { label: 'Hero photo', kind: 'image' },
    alt: { label: 'Hero photo description' },
  });
  return { ...parseInActionSection(data), hero: { ...hero, src: galleryPhotoUrl(hero.src) } };
}

export function parseAiSolutionsContent(value: unknown): AiSolutionsContent {
  const data = record(value);
  return {
    hero: fields(data.hero, aiFields.hero), principles: lines(data.principles, 'principles', 1, 12),
    expertise: fields(data.expertise, aiFields.expertise),
    services: items(data.services, 'services', 1, AI_SERVICE_LIMIT, item => ({
      id: itemId(item.id), ...fields(item, aiFields.service), items: lines(item.items, 'service points', 0),
    })),
    initiativesIntro: fields(data.initiativesIntro, aiFields.initiativesIntro),
    initiatives: items(data.initiatives, 'initiatives', 1, AI_INITIATIVE_LIMIT, item => {
      const id = itemId(item.id);
      if (['expertise', 'initiatives', 'in-action'].includes(id) || id.startsWith('service-') || id.endsWith('-heading')) {
        throw new Error('An initiative identifier conflicts with a page section.');
      }
      const copy = fields(item, aiFields.initiative);
      if (Boolean(copy.href) !== Boolean(copy.cta)) throw new Error(`Complete both button fields for ${copy.name}, or clear both.`);
      return { id, ...copy, items: lines(item.items, 'initiative points', 0) };
    }),
    inAction: parseInActionSection(data.inAction),
    closing: fields(data.closing, aiFields.closing),
  };
}
