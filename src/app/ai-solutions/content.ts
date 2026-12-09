export const principles = [
  "Human dignity at the centre",
  "Ethics, transparency and accountability",
  "Cultural context, inclusion and equity",
] as const;

export const services = [
  {
    id: "strategy",
    number: "01",
    title: "AI Adoption & Strategy",
    description:
      "Helping organizations understand where AI creates value and how to adopt it responsibly.",
    items: [
      "AI readiness assessment",
      "Use-case identification",
      "AI adoption roadmaps",
      "Responsible tool selection",
      "Implementation guidance",
    ],
  },
  {
    id: "governance",
    number: "02",
    title: "Responsible AI & Governance",
    description:
      "Turning ethical principles into practical governance and safeguards.",
    items: [
      "AI policies and ethical guidelines",
      "Risk and impact assessments",
      "Safeguards and accountability",
      "Governance frameworks",
      "Transparency and fairness",
    ],
  },
  {
    id: "advisory",
    number: "03",
    title: "Advisory & Mentorship",
    description:
      "Supporting leaders, teams and innovators to build responsible and impactful AI initiatives.",
    items: [
      "Strategic advisory",
      "Project mentorship",
      "Capacity building",
      "Responsible innovation",
      "AI leadership support",
    ],
  },
] as const;

export const initiatives = [
  {
    id: "chifaa",
    number: "01",
    name: "CHIFAA",
    category: "Health & advocacy",
    title: "AI for Cancer Care & Advocacy",
    description:
      "A survivor-led AI and digital health initiative supporting women affected by breast and cervical cancer in North Africa.",
    items: [
      "Multilingual AI companion",
      "Trusted information and support",
      "Patient voices and advocacy",
      "Privacy, safety and dignity at the core",
    ],
    logo: "/images/chifaa.jpeg",
    logoAlt: "CHIFAA butterfly and wordmark",
    href: "https://www.chifaa.org/",
    cta: "Explore CHIFAA",
  },
  {
    id: "hikma",
    number: "02",
    name: "HIKMA AI",
    category: "Knowledge & dialogue",
    title: "Beyond Intelligence, Towards Wisdom",
    description:
      "A platform exploring responsible AI through African, Arab and Global South perspectives.",
    items: [
      "AI ethics and philosophy",
      "Research and thought leadership",
      "Dialogue and knowledge sharing",
      "Culturally grounded innovation",
    ],
    logo: "/images/hikmaa.png",
    logoAlt: "HIKMA AI Arabic and English wordmark",
    href: "https://hikmaai.org/",
    cta: "Explore HIKMA AI",
  },
  {
    id: "carthage",
    number: "03",
    name: "Carthage Bill",
    category: "Ethics & governance",
    title: "Carthage Bill for AI Ethics",
    description:
      "An ethical AI framework rooted in dignity, inclusion, and technological sovereignty, ensuring AI serves the public good with fairness, transparency, and responsibility. It promotes ethical governance, cross-civilizational dialogue, and international cooperation in AI research and innovation.",
    items: [
      "Human rights and dignity as core principles",
      "Inclusion, equity, and fairness",
      "Accountability, transparency, and oversight",
      "Technological sovereignty for the public good",
    ],
    // Same original as Downloads/awards and fellowship/cartage bill logo.jpeg.
    logo: "/images/carthagebillicon.jpeg",
    logoAlt: "The Carthage Bill for Responsible Artificial Intelligence logo",
  },
] as const;

const inActionImageDirectory = "/images/images for in focus";

export const inAction = {
  title: "In Action",
  lead: ["From ideas to action.", "From principles to impact."],
  paragraphs: [
    "AI governance is not merely an intellectual exercise; it is a collective responsibility that requires translating ethical principles into meaningful action.",
    "Through my initiatives, research, international collaborations and institutional engagements, I work towards shaping a more inclusive, equitable and human-centred technological future.",
    "This space documents my journey in action, from developing culturally grounded AI solutions and contributing to global policy dialogues to advocating for digital sovereignty, human dignity and the representation of historically marginalised communities.",
    "It reflects my commitment to ensuring that Africa and the Global South are not merely consumers of emerging technologies, but active contributors to their development, governance and future.",
  ],
  photos: [
    {
      src: `${inActionImageDirectory}/WhatsApp Image 2026-12-09 at 5.27.34 PM.jpeg`,
      alt: "Maha Jouini speaking into a microphone at a discussion table",
      layout: "lead",
    },
    {
      src: `${inActionImageDirectory}/7c1c9e4c-b261-42e2-b195-6db50e129475.jpeg`,
      alt: "Maha Jouini addressing attendees from a podium",
      layout: "portrait",
    },
    {
      src: `${inActionImageDirectory}/8d339cc1-37b4-44f4-8025-43d9058533c8.jpeg`,
      alt: "Maha Jouini with two attendees at the continental human rights convening in Gaborone",
      layout: "portrait",
    },
    {
      src: `${inActionImageDirectory}/3f02eafa-bdde-4de4-a3ac-4d682a7ff586.jpeg`,
      alt: "Close-up of Maha Jouini speaking at the podium",
      layout: "landscape",
    },
    {
      src: `${inActionImageDirectory}/dd45f7ec-56b6-4a77-9bd9-7bc7ea28ac02.jpeg`,
      alt: "Maha Jouini seated beside the Reimagining the Future of Human Rights in Africa event backdrop",
      layout: "landscape",
    },
  ],
} as const;

export type AiService = { id: string; title: string; description: string; items: string[] };
export type AiInitiative = {
  id: string;
  name: string;
  category: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  description: string;
  caption: string;
  framework: string;
  frameworkNote: string;
  items: string[];
  logo: string;
  logoAlt: string;
  href: string;
  cta: string;
};
export type AiGalleryPhoto = { id: string; src: string; alt: string; layout: 'lead' | 'portrait' | 'landscape' };

const initiativeCaptions = {
  chifaa: 'Survivor-led. Human-centred.',
  hikma: 'Knowledge. Culture. Wisdom.',
  carthage: 'Born in Carthage. Open to the world.',
};

export const defaultAiSolutionsContent = {
  hero: {
    label: 'AI Solutions', headline: 'Building\nresponsible AI.', subheading: 'For people and society.',
    description: 'I design, advise and build AI solutions that are ethical, human-centred and context-aware, with a strong focus on Africa and the Global South.',
    expertiseLabel: 'Explore my expertise', initiativesLabel: 'Ideas into practice',
    portrait: '/images/aiimage.png', portraitAlt: "A woman's profile illustrated as an interconnected digital network",
    portraitNote: 'Technology with a human perspective', caption: 'People. Context. Purpose.', region: 'Africa & the Global South',
  },
  principles: [...principles] as string[],
  expertise: {
    label: 'How I can help', heading: 'Responsible AI,\nfrom strategy to practice.',
    description: 'Helping organizations adopt AI, build practical safeguards and develop the people who lead it.',
    ctaLabel: 'Let’s work together', ctaHref: '/work',
  },
  services: services.map(({ id, title, description, items }): AiService => ({ id, title, description, items: [...items] })),
  initiativesIntro: {
    label: 'Founded & developed by Maha', heading: 'Ideas into practice.',
    description: 'Initiatives and frameworks I have founded or developed to bring responsible AI to life through health, knowledge and governance.',
  },
  initiatives: initiatives.map((item): AiInitiative => ({
    id: item.id, name: item.name, category: item.category, description: item.description,
    title: item.id === 'carthage' ? 'The Carthage Bill' : item.title,
    subtitle: item.id === 'carthage' ? 'for Responsible Artificial Intelligence' : '',
    eyebrow: item.id === 'carthage' ? item.title : item.name,
    caption: initiativeCaptions[item.id], items: [...item.items], logo: item.logo, logoAlt: item.logoAlt,
    framework: item.id === 'carthage' ? 'A Global Framework for Human-Centered AI, Peace, and Dialogue of Civilizations' : '',
    frameworkNote: item.id === 'carthage' ? 'Born in Carthage. Built for the Mediterranean. Open to the World.' : '',
    href: 'href' in item ? item.href : '/work', cta: 'cta' in item ? item.cta : 'Discuss the framework',
  })),
  inAction: {
    title: inAction.title as string, lead: [...inAction.lead] as string[], paragraphs: [...inAction.paragraphs] as string[],
    photos: inAction.photos.map((photo, index): AiGalleryPhoto => ({ ...photo, id: `photo-${index + 1}` })),
  },
  closing: {
    label: 'The conviction behind the work', quote: 'AI should not begin with the technology. It should begin with',
    emphasis: 'people, context and purpose.', name: 'Maha Jouini',
    photo: '/images/1.jpeg', photoAlt: 'Maha Jouini speaking at a conference',
    ctaLabel: 'Start a conversation', ctaHref: '/work',
  },
};

export type AiSolutionsContent = typeof defaultAiSolutionsContent;
