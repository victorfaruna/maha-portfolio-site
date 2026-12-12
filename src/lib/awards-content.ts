import { defaultAwardsContent, type AwardsContent, type FeaturedRecognition, type Recognition } from '@/app/awards/content';
import { isHomeUrl } from './home-content';
import type { PageContentField } from './page-editor-state';

export const AWARDS_CONTENT_LIMIT = 150_000;
export const AWARDS_ENTRY_LIMIT = 24;
export const FEATURED_ENTRY_LIMIT = 12;

const focusHint = 'Enter 0 for the top, 50 for the centre, or 100 for the bottom.';
const sourceHint = 'Fill in the destination and label together, or leave both empty.';

export const awardsFields = {
  hero: {
    eyebrow: { label: 'Hero label' }, title: { label: 'Hero title', kind: 'area' }, description: { label: 'Introduction', kind: 'area' },
    portrait: { label: 'Hero portrait', kind: 'image' }, portraitAlt: { label: 'Portrait description' }, portraitFocus: { label: 'Portrait crop focus', hint: focusHint },
    caption: { label: 'Portrait caption', optional: true }, recognitionLink: { label: 'Awards jump-link label' }, fellowshipsLink: { label: 'Fellowships jump-link label' },
  },
  lead: {
    eyebrow: { label: 'Award label' }, title: { label: 'Award title', kind: 'area' }, description: { label: 'Award summary', kind: 'area' },
    context: { label: 'Award details', kind: 'area', optional: true },
    ceremonyLabel: { label: 'Ceremony field label' }, ceremony: { label: 'Ceremony date', optional: true },
    locationLabel: { label: 'Location field label' }, location: { label: 'Location', optional: true },
    href: { label: 'Winner profile link', kind: 'link', optional: true, hint: sourceHint }, linkLabel: { label: 'Winner link label', optional: true },
    image: { label: 'Winner graphic', kind: 'image' }, imageAlt: { label: 'Graphic description' }, caption: { label: 'Graphic caption', optional: true },
  },
  section: { heading: { label: 'Section heading', kind: 'area' }, description: { label: 'Section introduction', kind: 'area' } },
  item: {
    title: { label: 'Entry title' }, role: { label: 'Role or recognition' }, period: { label: 'Period', optional: true },
    initiative: { label: 'Initiative', optional: true }, description: { label: 'Entry description', kind: 'area' },
    href: { label: 'Source link', kind: 'link', optional: true, hint: sourceHint }, linkLabel: { label: 'Source link label', optional: true },
  },
  image: {
    src: { label: 'Entry photo', kind: 'image' }, alt: { label: 'Photo description' }, focus: { label: 'Photo crop focus', hint: focusHint },
  },
} as const satisfies Record<string, Record<string, PageContentField>>;

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Awards & Fellowships has an invalid section.');
  return value as Record<string, unknown>;
}

function text(value: unknown, label: string, max = 250, optional = false) {
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.length > max) {
    throw new Error(`${label} ${optional ? 'is optional and allows at most' : 'is required and allows at most'} ${max.toLocaleString('en')} characters.`);
  }
  return value.trim();
}

function fields<T extends Record<string, PageContentField>>(data: Record<string, unknown>, schema: T) {
  return Object.fromEntries(Object.entries(schema).map(([key, field]) => {
    const isUrl = field.kind === 'image' || field.kind === 'link';
    const value = text(data[key], field.label, isUrl ? 2000 : field.kind === 'area' ? 8000 : 250, field.optional);
    if (isUrl && value && !isHomeUrl(value)) throw new Error(`${field.label} must use an HTTPS URL or a path on this site.`);
    return [key, value];
  })) as Record<keyof T, string>;
}

function verifyLink(item: { href: string; linkLabel: string }, label: string) {
  if (Boolean(item.href) !== Boolean(item.linkLabel)) throw new Error(`Complete both source link fields for ${label}, or clear both.`);
}

function verifyFocus(value: string, label: string) {
  if (!/^(?:100|[1-9]?\d)$/.test(value)) throw new Error(`${label} must be a number from 0 to 100.`);
}

function recognition(data: Record<string, unknown>): Recognition {
  const item = { id: text(data.id, 'Entry identifier', 80), ...fields(data, awardsFields.item) };
  verifyLink(item, item.title);
  return item;
}

function featuredRecognition(entry: Record<string, unknown>): FeaturedRecognition {
  const image = record(entry.image);
  const copy = fields(image, awardsFields.image);
  const fit = image.fit;
  if (fit !== 'contain' && fit !== 'cover') throw new Error('Choose a valid image fit for the featured entry.');
  verifyFocus(copy.focus, 'Photo crop focus');
  return { ...recognition(entry), image: { ...copy, fit } };
}

function entries<T extends Recognition>(data: unknown, label: string, max: number, parse: (entry: Record<string, unknown>) => T) {
  if (!Array.isArray(data) || data.length > max) throw new Error(`Use at most ${max} entries in ${label}.`);
  const items = data.map(item => parse(record(item)));
  if (new Set(items.map(item => item.id)).size !== items.length) throw new Error(`${label} contains duplicate entries.`);
  return items;
}

export function parseAwardsContent(value: unknown): AwardsContent {
  const data = record(value);
  const awards = record(data.recognition);
  const fellowships = record(data.fellowships);
  const hero = fields(record(data.hero), awardsFields.hero);
  const lead = fields(record(awards.lead), awardsFields.lead);
  verifyFocus(hero.portraitFocus, 'Portrait crop focus');
  verifyLink(lead, 'the featured award');

  return {
    hero,
    recognition: {
      heading: text(awards.heading, 'Awards section heading'),
      lead,
      featured: entries(
        awards.featured === undefined ? defaultAwardsContent.recognition.featured : awards.featured,
        'Featured recognition',
        FEATURED_ENTRY_LIMIT,
        featuredRecognition,
      ),
      items: entries(awards.items, 'Awards & recognition', AWARDS_ENTRY_LIMIT, recognition),
    },
    fellowships: {
      ...fields(fellowships, awardsFields.section),
      featured: entries(fellowships.featured, 'Featured fellowships', FEATURED_ENTRY_LIMIT, featuredRecognition),
      items: entries(fellowships.items, 'Fellowships & leadership', AWARDS_ENTRY_LIMIT, recognition),
    },
  };
}
