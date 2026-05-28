"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";

export function HowItWorksSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const steps = [
    {
      number: "01",
      title: "Ask",
      description: "Speak or type your question in your preferred local language. No technical jargon needed.",
      color: "from-brand-cyan to-brand-indigo"
    },
    {
      number: "02",
      title: "Understand",
      description: "Our AI breaks down your request, understanding the cultural and local context of your query.",
      color: "from-brand-indigo to-brand-violet"
    },
    {
      number: "03",
      title: "Analyze",
      description: "The engine cross-references thousands of government databases to find your exact eligibility.",
      color: "from-brand-violet to-brand-saffron"
    },
    {
      number: "04",
      title: "Guide",
      description: "Receive step-by-step guidance to apply, with auto-filled forms and localized instructions.",
      color: "from-brand-saffron to-brand-cyan"
    }
  ];

  return (
    <section id="how-it-works" className="relative py-24 md:py-32 overflow-hidden bg-background">
      <div className="container mx-auto px-4 md:px-6 relative z-10" ref={ref}>
        <div className="text-center max-w-3xl mx-auto mb-20 md:mb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              How Saathi AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50">Works</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              A seamless, intuitive process designed to mimic a conversation with a helpful friend.
            </p>
          </motion.div>
        </div>

        <div className="relative max-w-5xl mx-auto">
          {/* Connecting Line for Desktop */}
          <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-1 bg-gradient-to-r from-brand-cyan via-brand-indigo to-brand-saffron opacity-20 rounded-full" />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-6">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                className="relative flex flex-col items-center text-center group"
              >
                {/* Step Number Bubble */}
                <div className="relative mb-8">
                  <div className={`absolute inset-0 bg-gradient-to-br ${step.color} rounded-full blur-xl opacity-30 group-hover:opacity-60 transition-opacity duration-500`} />
                  <div className={`w-24 h-24 rounded-full bg-background border-2 border-transparent bg-clip-padding relative flex items-center justify-center z-10 transition-transform duration-500 group-hover:scale-110 shadow-xl`}>
                    <div className={`absolute inset-[-2px] -z-10 rounded-full bg-gradient-to-br ${step.color} animate-shimmer-border opacity-50 group-hover:opacity-100 transition-opacity`} />
                    <span className="text-3xl font-bold text-foreground">{step.number}</span>
                  </div>
                </div>

                <h3 className="text-xl font-semibold mb-3 text-foreground group-hover:text-brand-cyan transition-colors">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
