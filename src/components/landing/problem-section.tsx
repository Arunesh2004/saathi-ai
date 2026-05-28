"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { SearchX, FileQuestion, Languages, WifiOff } from "lucide-react";

export function ProblemSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const problems = [
    {
      icon: <FileQuestion className="text-red-400" size={28} />,
      iconColor: "#f87171",
      title: "Complex Eligibility",
      description: "Millions miss out on welfare schemes because eligibility criteria are buried in dense, legal documents.",
      color: "from-red-500/20 to-transparent",
      borderColor: "group-hover:border-red-500/30"
    },
    {
      icon: <Languages className="text-orange-400" size={28} />,
      iconColor: "#fb923c",
      title: "Language Barriers",
      description: "Most portals are in English or complex Hindi, leaving out hundreds of millions of regional language speakers.",
      color: "from-orange-500/20 to-transparent",
      borderColor: "group-hover:border-orange-500/30"
    },
    {
      icon: <SearchX className="text-amber-400" size={28} />,
      iconColor: "#fbbf24",
      title: "Information Fragmentation",
      description: "Schemes are scattered across hundreds of different state and central government websites.",
      color: "from-amber-500/20 to-transparent",
      borderColor: "group-hover:border-amber-500/30"
    },
    {
      icon: <WifiOff className="text-brand-saffron" size={28} />,
      iconColor: "#f97316",
      title: "Digital Divide",
      description: "Navigating complex user interfaces is difficult for first-time internet users in rural Bharat.",
      color: "from-brand-saffron/20 to-transparent",
      borderColor: "group-hover:border-brand-saffron/30"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-background">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-indigo/5 to-transparent pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative z-10" ref={ref}>
        <div className="max-w-3xl mx-auto text-center mb-16 md:mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              The Digital <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">Accessibility Gap</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Despite high mobile penetration, a massive portion of India&apos;s population remains disconnected from the benefits designed for them. The system is broken for the common citizen.
            </p>
          </motion.div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto"
        >
          {problems.map((problem, idx) => (
            <motion.div key={idx} variants={itemVariants} className="group relative">
              <div className={`absolute inset-0 bg-gradient-to-br ${problem.color} rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              <div className={`relative h-full glass-card rounded-3xl p-8 border border-white/5 ${problem.borderColor} transition-colors duration-500 overflow-hidden`}>
                
                {/* Icon wrapper with subtle glow on hover */}
                <div className="relative inline-flex mb-6">
                  <div className={`absolute inset-0 opacity-20 blur-xl group-hover:opacity-40 transition-opacity duration-500 rounded-full bg-current`} style={{ color: problem.iconColor || 'currentColor' }} />
                  <div className="relative w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    {problem.icon}
                  </div>
                </div>
                
                <h3 className="text-2xl font-semibold mb-3 text-foreground group-hover:text-white transition-colors duration-300">
                  {problem.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed group-hover:text-muted-foreground/90 transition-colors duration-300">
                  {problem.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
