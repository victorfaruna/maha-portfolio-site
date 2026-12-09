"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { unoptimizedHomeImage, type HomeContent } from "@/lib/home-content";
import { PageParagraphs } from "./PageCopy";

export function Purpose({ vision, purpose }: { vision: HomeContent['vision']; purpose: HomeContent['purpose'] }) {
  return (
    <section id="purpose" className="py-24 bg-background">
      <div className="container mx-auto px-6 md:px-12 max-w-7xl">
        {/* Top Section: Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-20 mb-16 md:mb-32 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="space-y-6 order-2 md:order-1"
          >
            <div className="flex items-center gap-3 mb-6">
              <div aria-hidden="true" className="h-8 w-1.5 shrink-0 bg-brand-navy md:h-10 lg:h-12" />
              <h2 className="text-3xl md:text-4xl lg:text-5xl text-brand-navy font-sans font-semibold">
                {vision.heading}
              </h2>
            </div>
            <div className="space-y-6 text-foreground/80 font-sans text-lg md:text-[19px] leading-relaxed">
              <PageParagraphs text={vision.body} />
              <div className="pt-2">
                <Link
                  href={vision.link}
                  className="group inline-flex items-center gap-3 bg-brand-navy px-5 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-brand-navy/90"
                >
                  {vision.linkLabel}
                  <ArrowRight className="size-4 text-brand-pink transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col gap-4 order-1 md:order-2"
          >
            <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl">
              <Image
                src={vision.image}
                alt={vision.alt}
                unoptimized={unoptimizedHomeImage(vision.image)}
                sizes="(min-width: 768px) 50vw, 100vw"
                fill
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>

        {/* Bottom Section: Purpose */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="space-y-6 order-2 md:order-1"
          >
            <div className="flex items-center gap-3 mb-6">
              <div aria-hidden="true" className="h-8 w-1.5 shrink-0 bg-brand-navy md:h-10 lg:h-12" />
              <h2 className="text-3xl md:text-4xl lg:text-5xl text-brand-navy font-sans font-semibold">
                {purpose.heading}
              </h2>
            </div>
            <div className="space-y-6 text-foreground font-sans text-lg">
              <p>{purpose.intro}</p>
              <p className="font-semibold text-foreground text-xl leading-relaxed py-4">
                {purpose.highlight}
              </p>
              <p>{purpose.closing}</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="relative w-full h-full min-h-[380px] rounded-xl overflow-hidden shadow-2xl order-1 md:order-2"
          >
            <Image
              src={purpose.image}
              alt={purpose.alt}
              unoptimized={unoptimizedHomeImage(purpose.image)}
              sizes="(min-width: 768px) 50vw, 100vw"
              fill
              className="object-cover object-[5%_10%]"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
