"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Sparkles, Mic, Globe2, ShieldCheck, PlayCircle, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

export function HeroSection() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 200]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated, openLoginRequired } = useAuth();
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  const handleTrySaathiClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isAuthenticated) {
      router.push("/assistant");
    } else {
      openLoginRequired();
    }
  };

  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.15,
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    }),
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-32 pb-20 md:pt-40 md:pb-32">
      {/* Background Cinematic Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-indigo/20 rounded-full blur-[150px] -z-10 mix-blend-screen animate-pulse-slow" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-violet/20 rounded-full blur-[120px] -z-10 mix-blend-screen animate-float" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-brand-cyan/20 rounded-full blur-[120px] -z-10 mix-blend-screen animate-float-delayed" />

      {/* Subtle Grid Pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] -z-20 opacity-[0.15]" />

      <motion.div style={{ y, opacity }} className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-8">
          
          {/* Left Content Column */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl mx-auto lg:mx-0 w-full">
            {/* Badge */}
            <motion.div
              custom={0}
              initial="hidden"
              animate={mounted ? "visible" : "hidden"}
              variants={fadeUpVariants}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm font-medium mb-8 border border-white/10 shadow-[0_0_20px_rgba(79,70,229,0.2)] text-brand-cyan"
            >
              <Sparkles size={16} className="animate-pulse" />
              <span>Next-Generation Digital Inclusion</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              custom={1}
              initial="hidden"
              animate={mounted ? "visible" : "hidden"}
              variants={fadeUpVariants}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6"
            >
              AI-powered Digital{" "}
              <span className="block mt-2 text-gradient-saffron">Inclusion Infrastructure</span>
              for Bharat
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              custom={2}
              initial="hidden"
              animate={mounted ? "visible" : "hidden"}
              variants={fadeUpVariants}
              className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl leading-relaxed"
            >
              Saathi AI helps citizens discover schemes, jobs, scholarships, and welfare opportunities through multilingual AI assistance.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              custom={3}
              initial="hidden"
              animate={mounted ? "visible" : "hidden"}
              variants={fadeUpVariants}
              className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
            >
              <div onClick={handleTrySaathiClick} className="w-full sm:w-auto relative group cursor-pointer">
                <div className="absolute -inset-1 bg-gradient-to-r from-brand-indigo to-brand-cyan rounded-full blur opacity-40 group-hover:opacity-75 transition duration-500"></div>
                <Button
                  size="lg"
                  className="relative w-full rounded-full bg-gradient-to-r from-brand-indigo to-brand-cyan text-white border-0 h-14 px-8 text-lg font-bold tracking-wide group transition-all duration-500 hover:scale-105"
                >
                  Try Saathi AI
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
              <div onClick={handleTrySaathiClick} className="w-full sm:w-auto cursor-pointer">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-full h-14 px-8 text-base font-semibold border-white/10 hover:bg-white/5 glass-card transition-all duration-300 hover:-translate-y-1 group"
                >
                  <PlayCircle className="mr-2 h-5 w-5 text-brand-cyan group-hover:scale-110 transition-transform" />
                  Watch Demo
                </Button>
              </div>
            </motion.div>
            
            {/* Trust Indicators */}
            <motion.div
              custom={4}
              initial="hidden"
              animate={mounted ? "visible" : "hidden"}
              variants={fadeUpVariants}
              className="mt-12 flex items-center justify-center lg:justify-start gap-6 text-sm text-muted-foreground"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-brand-cyan" />
                <span>Govt Data Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe2 size={16} className="text-brand-indigo" />
                <span>22+ Languages</span>
              </div>
            </motion.div>
          </div>

          {/* Right Visual Column (Mock AI Chat) */}
          <motion.div
            custom={5}
            initial={{ opacity: 0, scale: 0.95, rotateY: -10 }}
            animate={mounted ? { opacity: 1, scale: 1, rotateY: 0 } : { opacity: 0, scale: 0.95, rotateY: -10 }}
            transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg lg:max-w-none lg:w-[500px] relative perspective-1000"
          >
            {/* Decorative elements */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-cyan/30 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-brand-violet/30 rounded-full blur-3xl" />
            
            {/* Floating Card 1 */}
            <motion.div 
              className="absolute -left-12 top-20 z-20 hidden md:block"
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="glass-card rounded-2xl p-4 flex items-center gap-4 border border-white/10 shadow-2xl">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <ShieldCheck className="text-green-400" size={20} />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Eligible for</p>
                  <p className="text-xs text-muted-foreground">PM Kisan Samman Nidhi</p>
                </div>
              </div>
            </motion.div>

            {/* Main Phone/Chat Interface */}
            <div className="relative glass-card rounded-[2.5rem] p-2 border border-white/20 shadow-2xl overflow-hidden bg-background/40 backdrop-blur-3xl transform transition-transform duration-500 hover:scale-[1.02]">
              <div className="absolute inset-0 bg-gradient-to-tr from-brand-indigo/10 via-transparent to-brand-cyan/10 pointer-events-none" />
              
              <div className="bg-background rounded-[2rem] border border-white/5 h-[550px] flex flex-col relative overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-white/5 flex items-center gap-4 bg-white/5">
                  <div className="relative w-10 h-10 rounded-full bg-gradient-to-tr from-brand-indigo to-brand-cyan flex items-center justify-center">
                    <span className="text-white font-bold text-sm">S</span>
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">Saathi Assistant</h3>
                    <p className="text-xs text-brand-cyan">Online • Speaks Hindi</p>
                  </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 p-6 flex flex-col gap-6 overflow-hidden relative">
                  {/* AI Message */}
                  <div className="flex gap-4 max-w-[90%]">
                    <div className="w-8 h-8 rounded-full bg-brand-indigo/20 flex-shrink-0 flex items-center justify-center">
                      <Sparkles size={14} className="text-brand-indigo" />
                    </div>
                    <div className="bg-white/5 rounded-2xl rounded-tl-sm p-4 text-sm leading-relaxed border border-white/5">
                      नमस्ते! मैं Saathi AI हूँ। मैं आपको सरकारी योजनाओं, छात्रवृत्ति और नौकरियों को खोजने में कैसे मदद कर सकता हूँ?
                    </div>
                  </div>

                  {/* User Message */}
                  <div className="flex gap-4 max-w-[90%] self-end flex-row-reverse mt-2">
                     <div className="w-8 h-8 rounded-full bg-brand-cyan/20 flex-shrink-0 flex items-center justify-center">
                      <span className="text-xs text-brand-cyan font-bold">U</span>
                    </div>
                    <div className="bg-gradient-to-r from-brand-indigo/30 to-brand-cyan/30 rounded-2xl rounded-tr-sm p-4 text-sm leading-relaxed border border-brand-cyan/20 backdrop-blur-sm">
                      मैं एक किसान हूँ, मेरे लिए क्या योजनाएं हैं?
                    </div>
                  </div>
                  
                  {/* AI Message 2 (Typing indicator) */}
                  <div className="flex gap-4 max-w-[90%] mt-2">
                    <div className="w-8 h-8 rounded-full bg-brand-indigo/20 flex-shrink-0 flex items-center justify-center">
                      <Sparkles size={14} className="text-brand-indigo" />
                    </div>
                    <div className="bg-white/5 rounded-2xl rounded-tl-sm p-4 text-sm flex gap-1 items-center w-16 border border-white/5">
                      <div className="w-2 h-2 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white/5 border-t border-white/5">
                  <div className="relative">
                    <div className="w-full h-12 bg-black/40 rounded-full border border-white/10 flex items-center px-4 justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MessageSquareText size={16} />
                        <span className="text-sm">Type a message...</span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-brand-indigo flex items-center justify-center shadow-lg shadow-brand-indigo/30 cursor-pointer hover:bg-brand-indigo/80 transition-colors">
                        <Mic size={14} className="text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating Card 2 */}
            <motion.div 
              className="absolute -right-8 bottom-32 z-20 hidden md:block"
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="glass-card rounded-2xl p-4 flex items-center gap-4 border border-white/10 shadow-2xl">
                <div className="w-10 h-10 rounded-full bg-brand-saffron/20 flex items-center justify-center">
                  <Globe2 className="text-brand-saffron" size={20} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Language translated</p>
                  <p className="text-sm font-medium text-white">English → Hindi</p>
                </div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
