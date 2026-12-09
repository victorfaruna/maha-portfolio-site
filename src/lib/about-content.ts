import { defaultAboutContent } from './about-defaults';
import { isHomeUrl } from './home-content';

export type AboutContent = typeof defaultAboutContent;
export type AboutPhoto = AboutContent['hero'];
export const ABOUT_CONTENT_LIMIT = 200_000;
export const ABOUT_MILESTONE_LIMIT = 30;
export const ABOUT_EDUCATION_LIMIT = 25;
export const ABOUT_PHOTO_LIMIT = 8;

function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('The About page has an invalid section.');
  return input as Record<string, unknown>;
}

function text(input: unknown, label: string, max = 220, optional = false) {
  if (typeof input !== 'string' || (!optional && !input.trim()) || input.length > max) {
    throw new Error(`${label} ${optional ? 'is optional and allows at most' : 'is required and allows at most'} ${max.toLocaleString('en')} characters.`);
  }
  return input.trim();
}

function photo(input: unknown, label: string): AboutPhoto {
  const item = record(input);
  const src = text(item.src, `${label} URL`, 2000);
  const focus = text(item.focus, `${label} crop focus`, 3);
  if (!isHomeUrl(src)) throw new Error(`${label} must use an HTTPS URL or a site image path.`);
  if (!/^(?:100|[1-9]?\d)$/.test(focus)) throw new Error(`${label} crop focus must be from 0 to 100.`);
  return { id: text(item.id, 'Photo ID', 200), src, alt: text(item.alt, `${label} description`, 300), focus };
}

function list<T extends { id: string }>(input: unknown, label: string, limit: number, parse: (entry: unknown, label: string) => T): T[] {
  if (!Array.isArray(input) || input.length > limit) throw new Error(`Use at most ${limit} entries in ${label}.`);
  const entries = input.map((entry, index) => parse(entry, `${label} ${index + 1}`));
  if (new Set(entries.map(entry => entry.id)).size !== entries.length) throw new Error(`${label} contains duplicate entries.`);
  return entries;
}

export function parseAboutContent(input: unknown): AboutContent {
  const data = record(input);
  const bio = record(data.bio);
  const journey = record(data.journey);
  const academia = record(data.academia);

  return {
    hero: photo(data.hero, 'Hero photo'),
    bio: {
      body: text(bio.body, 'Biography', 14_000), books: photo(bio.books, 'Books photo'),
      storyHeading: text(bio.storyHeading, 'Story heading'), story: text(bio.story, 'Story text', 8000),
      recognition: text(bio.recognition, 'Recognition text', 8000), quote: text(bio.quote, 'Recognition quote', 2000, true),
    },
    journey: {
      heading: text(journey.heading, 'Journey heading'), subtitle: text(journey.subtitle, 'Journey subtitle'),
      intro: text(journey.intro, 'Journey introduction', 8000), emphasis: text(journey.emphasis, 'Journey emphasis', 500, true),
      introductoryPhotos: list(journey.introductoryPhotos, 'Introductory photos', ABOUT_PHOTO_LIMIT, photo),
      milestones: list(journey.milestones, 'Timeline milestone', ABOUT_MILESTONE_LIMIT, (input, label) => {
        const item = record(input);
        return {
          id: text(item.id, 'Milestone ID', 100), period: text(item.period, `${label} period`, 100),
          title: text(item.title, `${label} title`), body: text(item.body, `${label} description`, 8000),
          photos: list(item.photos, `${label} photos`, ABOUT_PHOTO_LIMIT, photo),
        };
      }),
      gallery: list(journey.gallery, 'Gallery photos', ABOUT_PHOTO_LIMIT, photo),
      outlookHeading: text(journey.outlookHeading, 'Looking Ahead heading'), outlook: text(journey.outlook, 'Looking Ahead text', 8000),
      quote: text(journey.quote, 'Looking Ahead quote', 2000, true),
    },
    academia: {
      heading: text(academia.heading, 'Education heading'), photo: photo(academia.photo, 'Education photo'),
      entries: list(academia.entries, 'Education entry', ABOUT_EDUCATION_LIMIT, (input, label) => {
        const item = record(input);
        return {
          id: text(item.id, 'Education ID', 100), institution: text(item.institution, `${label} institution`),
          degree: text(item.degree, `${label} qualification`, 4000), year: text(item.year, `${label} year`, 100),
        };
      }),
    },
  };
}
