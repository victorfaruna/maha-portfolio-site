"use client";

import Image from "next/image";
import { unoptimizedHomeImage, type HomeContent } from "@/lib/home-content";

const logoSizes = {
  small: "h-20 max-w-24 md:h-28 md:max-w-32",
  regular: "h-20 max-w-32 md:h-28 md:max-w-44",
  wide: "h-14 max-w-40 md:h-20 md:max-w-56",
};

export function FeaturedIn({ content }: { content: HomeContent['trusted'] }) {
  if (!content.logos.length) return null;
  return (
    <section className="py-12 bg-secondary/30 border-y border-border/40">
      <p className="text-center text-xs font-sans text-foreground/60 mb-8 tracking-wide font-medium">
        {content.heading}
      </p>

      <ul className="mx-auto grid w-full max-w-5xl grid-cols-2 items-center justify-items-center gap-x-6 gap-y-8 px-6 sm:grid-cols-4 md:gap-x-10">
        {content.logos.map((partner) => (
          <li
            key={partner.id}
            className={`relative w-full min-w-0 ${logoSizes[partner.size]}`}
          >
            <Image
              src={partner.image}
              unoptimized={unoptimizedHomeImage(partner.image)}
              alt={`${partner.name} logo`}
              fill
              sizes="(min-width: 1024px) 224px, (min-width: 640px) 22vw, 44vw"
              className="object-contain mix-blend-multiply"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
