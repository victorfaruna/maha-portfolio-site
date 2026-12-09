export const HOME_LIST_LIMIT = 12;
export const HOME_CONTENT_LIMIT = 100_000;
export const HOME_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const HOME_IMAGE_LIMIT = 2 * 1024 * 1024;

export const defaultHomeContent = {
  hero: {
    headline: 'Inclusive AI Is',
    accentText: 'Possible',
    accentImage: '/images/possible.svg',
    video: 'https://cdn.chainroll.org/maha/YTDown.com_YouTube_Maha-Jouini_Media_HT9GQdHrycg_001_1080p.mp4#t=26',
  },
  intro: "I'm **Maha Jouini** an AI governance expert, AI solutions developer, speaker, podcaster, cancer survivor, and founder of [HIKMA AI](https://hikmaai.org/) and [CHIFAA](https://www.chifaa.org/). I build responsible, human-centered AI that bridges technology, health, ethics, and culture, amplifying the voices of Africa, the Arab world, and the Global South to shape a wiser and more inclusive future.",
  vision: {
    heading: 'What is my vision?',
    body: 'My vision is to ensure that the **Global South becomes a global architect of responsible artificial intelligence**, contributing not only technology and talent, but also wisdom, ethical leadership, and culturally grounded innovation.\n\nI believe the future of AI should be shaped by many civilizations, languages, and knowledge systems. By bringing together science, philosophy, and public policy, I work to build AI that serves humanity, protects human dignity, and advances sustainable development for all.',
    image: '/images/weeklypodcast.jpg', alt: 'Vision',
    linkLabel: 'Explore My Journey', link: '/about',
  },
  purpose: {
    heading: 'What is my purpose?',
    intro: 'My purpose is to ensure that artificial intelligence serves people, strengthens public institutions, and advances social justice across Africa and the broader Global South.',
    highlight: 'I believe technology alone cannot guarantee justice; AI must be guided by wisdom, human dignity, and lived experience.',
    closing: 'As a researcher, advocate, and cancer survivor, I bridge ethics, public policy, and technology to build community-centered AI solutions like CHIFAA that deliver accessible healthcare and real impact where it is needed most.',
    image: '/images/From Storytelling and Poetry to AI Systems.jpg', alt: 'Maha Jouini',
  },
  approach: {
    heading: 'What is my approach?',
    body: 'My approach is to treat artificial intelligence not merely as an engineering challenge, but as a deeply human and cultural one.\n\nI combine **technology, philosophy, public health, and policy** to build AI systems that are trustworthy, compassionate, and rooted in community wisdom.\n\nThrough **HIKMA AI** and **CHIFAA**, I draw inspiration from timeless civilizational knowledge from Timbuktu to Baghdad to ensure the next generation of AI is defined by empathy, multilingual accessibility, and ethical design.',
    attribution: 'As Rūmī wrote:',
    quote: 'Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.',
    closing: 'I believe that the next generation of AI will not be defined solely by larger models or greater computational power, but by our ability to embed **wisdom, empathy, cultural diversity, and human dignity** into the systems we create.',
    image: '/images/mahaholdingbook.jpeg', alt: 'Maha Jouini holding book',
  },
  mission: {
    video: 'https://res.cloudinary.com/dwwyegu5r/video/upload/moonshot_oufdqz.mp4',
    quote: 'Lived experience is not a footnote to expertise—it is expertise.\nIt transforms knowledge into wisdom, and innovation into impact.',
  },
  movement: {
    heading: 'Join the movement', buttonLabel: 'Learn more',
    cards: [
      { id: 'chifaa', title: 'Discover CHIFAA', image: '/images/chifaa.jpeg', alt: 'Discover CHIFAA', link: 'https://chifaa.org', contain: true },
      { id: 'hikma', title: 'Explore HIKMA AI', image: '/images/hikmaa.png', alt: 'Explore HIKMA AI', link: '#hikma', contain: true },
      { id: 'research', title: 'Read My Research', image: '/images/research.jpg', alt: 'Read My Research', link: '/research', contain: false },
      { id: 'speaking', title: 'Book Me to Speak', image: '/images/event.webp', alt: 'Book Me to Speak', link: '/speaking', contain: false },
    ],
  },
  trusted: {
    heading: 'Trusted By',
    logos: [
      { id: 'unesco', name: 'UNESCO', image: '/images/unesco.png', size: 'small' },
      { id: 'au', name: 'African Union', image: '/images/africanunion.jpg', size: 'regular' },
      { id: 'stanford', name: 'Stanford', image: '/images/scanford.png', size: 'regular' },
      { id: 'microsoft', name: 'Microsoft', image: '/images/microsoft.avif', size: 'wide' },
    ] satisfies { id: string; name: string; image: string; size: 'small' | 'regular' | 'wide' }[],
  },
};

export type HomeContent = typeof defaultHomeContent;

export function isHomeUrl(value: string, allowAnchor = false): boolean {
  if (!value || /[\\\u0000-\u001f\u007f]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  if (allowAnchor && value.startsWith('#')) return value.length > 1;
  if (!value.startsWith('https://')) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function unoptimizedHomeImage(value: string) {
  if (value.startsWith('/')) return false;
  const url = new URL(value);
  return Boolean(url.port) || !/^[a-z0-9-]+\.supabase\.co$/i.test(url.hostname) || !url.pathname.startsWith('/storage/v1/object/public/');
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid homepage section.');
  return value as Record<string, unknown>;
}

function text(value: unknown, label: string, limit = 200, optional = false): string {
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.length > limit) {
    throw new Error(`${label} must ${optional ? 'be' : 'be filled in and be'} ${limit.toLocaleString('en')} characters or fewer.`);
  }
  return value.trim();
}

function url(value: unknown, label: string, optional = false, allowAnchor = false) {
  const result = text(value, label, 2000, optional);
  if ((result || !optional) && !isHomeUrl(result, allowAnchor)) {
    throw new Error(`${label} must be an HTTPS URL${allowAnchor ? ', site path, or page anchor' : ' or site path'}.`);
  }
  return result;
}

function entries<T extends { id: string }>(value: unknown, label: string, parse: (item: Record<string, unknown>) => T) {
  if (!Array.isArray(value) || value.length > HOME_LIST_LIMIT) throw new Error(`Use at most ${HOME_LIST_LIMIT} ${label}.`);
  const items = value.map(item => parse(record(item)));
  if (new Set(items.map(item => item.id)).size !== items.length) throw new Error(`Each of the ${label} must be unique.`);
  return items;
}

export function parseHomeContent(value: unknown): HomeContent {
  const data = record(value);
  const hero = record(data.hero);
  const vision = record(data.vision);
  const purpose = record(data.purpose);
  const approach = record(data.approach);
  const mission = record(data.mission);
  const movement = record(data.movement);
  const trusted = record(data.trusted);

  return {
    hero: {
      headline: text(hero.headline, 'Hero headline'), accentText: text(hero.accentText, 'Hero accent text', 200, true),
      accentImage: url(hero.accentImage, 'Hero accent image', true), video: url(hero.video, 'Hero video'),
    },
    intro: text(data.intro, 'Introduction', 4000),
    vision: {
      heading: text(vision.heading, 'Vision heading'), body: text(vision.body, 'Vision text', 6000),
      image: url(vision.image, 'Vision image'), alt: text(vision.alt, 'Vision image description'),
      link: url(vision.link, 'Vision button link', false, true), linkLabel: text(vision.linkLabel, 'Vision button label'),
    },
    purpose: {
      heading: text(purpose.heading, 'Purpose heading'), intro: text(purpose.intro, 'Purpose opening', 4000),
      highlight: text(purpose.highlight, 'Purpose statement', 4000), closing: text(purpose.closing, 'Purpose closing', 4000),
      image: url(purpose.image, 'Purpose image'), alt: text(purpose.alt, 'Purpose image description'),
    },
    approach: {
      heading: text(approach.heading, 'Approach heading'), body: text(approach.body, 'Approach text', 6000),
      attribution: text(approach.attribution, 'Approach quote introduction', 200, true),
      quote: text(approach.quote, 'Approach quote', 2000, true), closing: text(approach.closing, 'Approach closing', 4000),
      image: url(approach.image, 'Approach image'), alt: text(approach.alt, 'Approach image description'),
    },
    mission: { video: url(mission.video, 'Mission video'), quote: text(mission.quote, 'Mission quote', 2000) },
    movement: {
      heading: text(movement.heading, 'Movement heading'), buttonLabel: text(movement.buttonLabel, 'Card button label'),
      cards: entries(movement.cards, 'cards', item => ({
        id: text(item.id, 'Card ID', 64), title: text(item.title, 'Card title'), link: url(item.link, 'Card link', false, true),
        image: url(item.image, 'Card image'), alt: text(item.alt, 'Card image description', 200, true), contain: item.contain === true,
      })),
    },
    trusted: {
      heading: text(trusted.heading, 'Trusted By heading'),
      logos: entries(trusted.logos, 'logos', item => ({
        id: text(item.id, 'Logo ID', 64), name: text(item.name, 'Organisation name'), image: url(item.image, 'Logo image'),
        size: item.size === 'small' ? 'small' : item.size === 'wide' ? 'wide' : 'regular',
      })),
    },
  };
}
