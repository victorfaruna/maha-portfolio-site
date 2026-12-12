export type Recognition = {
  id: string;
  title: string;
  role: string;
  period: string;
  initiative: string;
  description: string;
  href: string;
  linkLabel: string;
};

export type FeaturedRecognition = Recognition & {
  image: { src: string; alt: string; fit: 'contain' | 'cover'; focus: string };
};

export const defaultAwardsContent = {
  hero: {
    eyebrow: "Responsible AI. Public impact.",
    title: "Awards &\nFellowships",
    description: "Recognized for advancing responsible AI, ethical technology, digital inclusion and women’s leadership across Africa and globally.",
    portrait: "/images/awards-fellowships/maha-jouini-portrait.jpg",
    portraitAlt: "Maha Jouini standing outdoors, holding a tablet",
    portraitFocus: "20",
    caption: "Maha Jouini · AI governance, policy and advocacy",
    recognitionLink: "Awards & recognition",
    fellowshipsLink: "Fellowships & leadership"
  },
  recognition: {
    heading: "Awards & recognition",
    lead: {
      eyebrow: "AI Thought Leadership · Winner · 2026",
      title: "She Shapes AI\nGlobal Awards",
      description: "Recognized for leadership and impact in responsible and ethical AI.",
      context: "Her work brings Arab, Muslim and African women’s perspectives into global AI governance, connecting public policy with the communities technology should serve.",
      ceremonyLabel: "Awards ceremony",
      ceremony: "16 April 2026",
      locationLabel: "Location",
      location: "London School of Economics",
      href: "https://www.sheshapes.ai/202526-awards/thought-leadership-in-ai-winner",
      linkLabel: "View the award & winner profile",
      image: "/images/awards-fellowships/she-shapes-ai-winner.png",
      imageAlt: "Official She Shapes AI 2025/26 Global Awards graphic naming Maha Jouini the Thought Leadership in AI winner",
      caption: "Winner announcement · She Shapes AI"
    },
    featured: [
      {
        id: "the-list-awards",
        title: "Emerging Technologies Impact Award",
        role: "Winner",
        period: "2026",
        initiative: "The List Awards",
        description: "Recognised at The List Awards in Harare for advancing responsible AI shaped by the needs and experiences of African and Arab communities.",
        href: "https://thelist.identitiesmedia.com/maha-jouini-wins-emerging-technologies-impact-award-at-the-list-awards-2026/",
        linkLabel: "Read the award announcement",
        image: {
          src: "/images/awards-fellowships/the-list-awards-maha-jouini.jpg",
          alt: "Maha Jouini holding her trophy with three guests at The List Awards",
          fit: "contain",
          focus: "50"
        }
      }
    ] as FeaturedRecognition[],
    items: [
      {
        id: "unesco-mena",
        title: "UNESCO MENA Top 20 Women Change Makers",
        role: "Recognition",
        period: "2022",
        initiative: "",
        description: "Recognized among women driving change and impact across the MENA region.",
        href: "https://asfariinstitute.org/2022/01/28/maha-jouini-artificial-intelligence-and-beyond/",
        linkLabel: "Read the 2022 profile"
      },
      {
        id: "women-techmakers",
        title: "Google Women Techmakers Ambassador",
        role: "Ambassador",
        period: "Since 2022",
        initiative: "",
        description: "Part of Google’s global Women Techmakers community, supporting the visibility and advancement of women in technology.",
        href: "https://www.linkedin.com/posts/maha-jouini_google-technology-team-activity-6998359240415264768-GpQj",
        linkLabel: "View the ambassador announcement"
      }
    ]
  },
  fellowships: {
    heading: "Fellowships &\nleadership programmes",
    description: "Research, public policy and mentorship: working with institutions and communities to put responsible technology into practice.",
    featured: [
      {
        id: "microsoft-elevate",
        title: "Microsoft Elevate Changemaker Fellowship",
        role: "Fellow",
        period: "2026",
        initiative: "",
        description: "Selected for a global changemaker programme supporting leaders using technology to drive meaningful social impact. Her fellowship work focuses on an open-source conversational tool for women with breast and cervical cancer across MENA, including regional dialects and data privacy.",
        href: "https://ms-elevate.caribou.global/meet-the-fellows/",
        linkLabel: "Meet the Microsoft Elevate fellows",
        image: {
          src: "/images/awards-fellowships/chifaa-tunisia-profile-card.png",
          alt: "CHIFAA Tunisia profile card featuring Maha Jouini and her cancer-care AI initiative",
          fit: "contain",
          focus: "50"
        }
      },
      {
        id: "unesco-youth-for-peace",
        title: "UNESCO Intercultural Leadership Programme",
        role: "Youth for Peace",
        period: "2026–2027",
        initiative: "",
        description: "Featured in UNESCO’s Youth for Peace cohort, bringing perspectives on responsible AI, gender-responsive digital transformation and culturally grounded technology to intercultural dialogue.",
        href: "https://www.unesco.org/en/interculturaldialogue/youthforpeace/maha-jouini",
        linkLabel: "Read the UNESCO profile",
        image: {
          src: "/images/awards-fellowships/unesco.png",
          alt: "UNESCO Youth for Peace website showing Maha Jouini’s leadership programme profile",
          fit: "contain",
          focus: "50"
        }
      }
    ] as FeaturedRecognition[],
    items: [
      {
        id: "stanford",
        title: "Stanford Ethics, Technology & Public Policy Practitioner Program",
        role: "Practitioner · 2025 / Cohort leader · 2026",
        period: "",
        initiative: "",
        description: "Selected for a practitioner programme exploring the intersection of emerging technologies, ethics and public policy.",
        href: "",
        linkLabel: ""
      },
      {
        id: "global-center",
        title: "Global Center on AI Governance",
        role: "Research Fellow",
        period: "",
        initiative: "Women in Focus",
        description: "Contributing research and perspectives on responsible AI and AI governance through the Women in Focus initiative, with particular attention to women’s leadership, inclusion and AI governance in Africa.",
        href: "",
        linkLabel: ""
      },
      {
        id: "techforward",
        title: "TechForward Policy Fellowship",
        role: "Mentor",
        period: "2026",
        initiative: "",
        description: "Supporting emerging professionals working at the intersection of AI and public policy.",
        href: "",
        linkLabel: ""
      },
      {
        id: "undp",
        title: "UNDP Arab States",
        role: "Business Mentor",
        period: "2023",
        initiative: "",
        description: "Mentored women entrepreneurs and emerging innovators across the Arab States, providing guidance on business development, innovation and entrepreneurship.",
        href: "",
        linkLabel: ""
      },
      {
        id: "arin",
        title: "ARIN Publishing Academy — First Cohort",
        role: "Fellow",
        period: "2026",
        initiative: "",
        description: "Selected for the inaugural cohort of the ARIN Publishing Academy, strengthening research, academic writing and publishing capacity for African scholars and practitioners.",
        href: "",
        linkLabel: ""
      },
      {
        id: "unfpa",
        title: "UNFPA Tunisia — Pool of Experts in AI & Technology-Facilitated Gender-Based Violence (TFGBV)",
        role: "Expert",
        period: "2026",
        initiative: "",
        description: "Selected to contribute expertise on AI, digital safety and technology-facilitated gender-based violence, supporting gender-responsive and responsible approaches to emerging technologies in Tunisia.",
        href: "",
        linkLabel: ""
      }
    ]
  }
};

export type AwardsContent = typeof defaultAwardsContent;
