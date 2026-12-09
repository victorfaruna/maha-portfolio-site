"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { unoptimizedHomeImage, type HomeContent } from "@/lib/home-content";
import { PageParagraphs } from "./PageCopy";

export function VisionApproach({ content }: { content: HomeContent['approach'] }) {
  return (
    <section id="vision-approach" className="py-20 bg-background border-t border-border/40">
      <div className="container mx-auto px-6 md:px-12 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-stretch">
          {/* Left Column: Approach Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div aria-hidden="true" className="h-8 w-1.5 shrink-0 bg-brand-navy md:h-10 lg:h-12" />
              <h2 className="text-3xl md:text-4xl lg:text-5xl text-brand-navy font-sans font-semibold">
                {content.heading}
              </h2>
            </div>
            <div className="space-y-5 text-foreground/80 font-sans text-lg md:text-[19px] leading-relaxed">
              <PageParagraphs text={content.body} />
              {content.quote && (
                <>
                  {content.attribution && <p className="italic pt-2 text-foreground/75">{content.attribution}</p>}
                  <blockquote className="border-l-3 border-brand-navy pl-5 italic text-lg text-brand-navy font-sans py-1 my-2">
                    &quot;{content.quote}&quot;
                  </blockquote>
                </>
              )}
              <PageParagraphs text={content.closing} />
            </div>
          </motion.div>

          {/* Right Column: Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full relative h-[480px] md:h-full"
          >
            <div className="relative w-full h-full md:absolute md:inset-0 rounded-2xl overflow-hidden shadow-2xl bg-black border border-border/40">
              <Image
                src={content.image}
                alt={content.alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                unoptimized={unoptimizedHomeImage(content.image)}
                className="w-full h-full object-cover"
                style={{ objectPosition: "50% 12%" }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
