"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { MessageSquareText, Mic, CheckCircle2, FileText, Globe2, PersonStanding } from "lucide-react";

export function FeaturesSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const features = [
    {
      icon: <MessageSquareText size={24} className="text-brand-cyan" />,
      title: "AI Chat Assistant",
      description: "Natural conversational interface that understands context, intent, and local nuances in multiple dialects.",
      glow: "group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]",
      border: "group-hover:border-brand-cyan/40"
    },
    {
      icon: <Mic size={24} className="text-brand-indigo" />,
      title: "Voice First Interaction",
      description: "Speak naturally in your mother tongue. Perfect for users with limited digital literacy or reading ability.",
      glow: "group-hover:shadow-[0_0_30px_rgba(79,70,229,0.3)]",
      border: "group-hover:border-brand-indigo/40"
    },
    {
      icon: <CheckCircle2 size={24} className="text-green-400" />,
      title: "Smart Eligibility Engine",
      description: "Instantly cross-references user profiles against thousands of schemes to find perfect matches automatically.",
      glow: "group-hover:shadow-[0_0_30px_rgba(74,222,128,0.3)]",
      border: "group-hover:border-green-400/40"
    },
    {
      icon: <FileText size={24} className="text-brand-violet" />,
      title: "Document Intelligence",
      description: "Upload photos of documents. The AI extracts information and auto-fills complex government forms.",
      glow: "group-hover:shadow-[0_0_30px_rgba(124,58,237,0.3)]",
      border: "group-hover:border-brand-violet/40"
    },
    {
      icon: <Globe2 size={24} className="text-brand-saffron" />,
      title: "Multilingual Guidance",
      description: "Real-time translation and guidance in 22+ scheduled Indian languages with localized context.",
      glow: "group-hover:shadow-[0_0_30px_rgba(249,115,22,0.3)]",
      border: "group-hover:border-brand-saffron/40"
    },
    {
      icon: <PersonStanding size={24} className="text-pink-400" />,
      title: "Accessibility Support",
      description: "Designed for screen readers, high contrast modes, and cognitive accessibility for all citizens.",
      glow: "group-hover:shadow-[0_0_30px_rgba(244,114,182,0.3)]",
      border: "group-hover:border-pink-400/40"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } }
  };

  return (
    <section id="features" className="relative py-24 md:py-32 overflow-hidden bg-background">
      {/* Decorative Glows */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-brand-cyan/10 rounded-full blur-[120px] -z-10 -translate-y-1/2 -translate-x-1/2" />
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-brand-indigo/10 rounded-full blur-[120px] -z-10 -translate-y-1/2 translate-x-1/2" />

      <div className="container mx-auto px-4 md:px-6 relative z-10" ref={ref}>
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              Powerful Capabilities, <br className="hidden md:block" />
              <span className="text-gradient">Simplified for Everyone</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              We leverage cutting-edge LLMs and speech models to abstract away complexity, delivering a seamless experience for every citizen.
            </p>
          </motion.div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, idx) => (
            <motion.div key={idx} variants={itemVariants} className="h-full">
              <div className={`group relative h-full glass-card rounded-2xl p-8 border border-white/5 transition-all duration-300 hover:-translate-y-1 ${feature.border} ${feature.glow}`}>
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground group-hover:text-white transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-muted-foreground/90 transition-colors">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
