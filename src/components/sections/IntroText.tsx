"use client";

import { motion } from "framer-motion";
import { PageCopy } from "./PageCopy";

export function IntroText({ text }: { text: string }) {
  return (
    <section className="relative pt-6 md:pt-16 pb-6 px-6 bg-background overflow-hidden">
      <div className="container mx-auto max-w-[1400px] relative z-10 px-4 md:px-12">
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="text-foreground/80 text-xl md:text-2xl lg:text-3xl font-light leading-relaxed tracking-wide text-center font-sans"
        >
          <PageCopy text={text} />
        </motion.p>
      </div>
    </section>
  );
}
