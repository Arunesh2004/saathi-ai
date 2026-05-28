"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VisionSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="vision" className="relative py-24 md:py-40 overflow-hidden bg-background">
      {/* Background cinematic elements */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)] -z-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-indigo/10 rounded-full blur-[150px] -z-10 mix-blend-screen" />

      <div className="container mx-auto px-4 md:px-6 relative z-10" ref={ref}>
        <div className="max-w-4xl mx-auto glass-card rounded-[2rem] md:rounded-[3rem] p-8 md:p-16 text-center relative overflow-hidden border border-white/10 shadow-2xl">
          {/* Inner glows */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-brand-indigo/10 via-transparent to-brand-saffron/10 pointer-events-none" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-cyan/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-brand-violet/20 rounded-full blur-3xl pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8, ease: "easeOut" as const }}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-brand-indigo to-brand-cyan mb-8 shadow-[0_0_40px_rgba(79,70,229,0.4)]">
              <Heart className="text-white fill-white/20" size={32} />
            </div>

            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-tight">
              Empowering 1.4 Billion <br className="hidden md:block" />
              <span className="text-gradient">Dreams with AI</span>
            </h2>

            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-10">
              Technology should not be a privilege for the few. Our vision is to build an inclusive digital infrastructure where every citizen, regardless of their literacy level or language, can access the rights and benefits they deserve.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Button className="w-full sm:w-auto h-14 px-8 rounded-full bg-white text-black hover:bg-white/90 font-semibold text-base transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:-translate-y-1">
                Join the Mission
              </Button>
              <Button variant="outline" className="w-full sm:w-auto h-14 px-8 rounded-full border-white/10 hover:bg-white/5 font-semibold text-base glass-card transition-all duration-300 hover:-translate-y-1">
                <Sparkles className="mr-2 h-5 w-5 text-brand-saffron" />
                Read Our Manifesto
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
