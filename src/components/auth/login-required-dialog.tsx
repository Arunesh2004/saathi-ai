"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { lockScroll, unlockScroll } from "@/utils/scroll-lock";

export function LoginRequiredDialog() {
  const { isLoginRequiredOpen, closeLoginRequired, openAuthModal } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle scroll lock safely in client side
  useEffect(() => {
    if (isLoginRequiredOpen && mounted) {
      lockScroll();
      return () => {
        unlockScroll();
      };
    }
  }, [isLoginRequiredOpen, mounted]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isLoginRequiredOpen) {
        closeLoginRequired();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLoginRequiredOpen, closeLoginRequired]);

  if (!mounted) return null;

  return (
    <AnimatePresence>
      {isLoginRequiredOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLoginRequired}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-[92vw] max-w-md overflow-hidden rounded-3xl border border-white/10 bg-background/40 backdrop-blur-2xl p-6 md:p-8 shadow-2xl z-10"
          >
            {/* Cinematic background gradient glow */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-brand-cyan/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-brand-indigo/20 rounded-full blur-2xl pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={closeLoginRequired}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-white rounded-full hover:bg-white/5 transition-colors"
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>

            {/* Content */}
            <div className="flex flex-col items-center text-center mt-2 w-full min-w-0">
              {/* Supporting Icon Orb */}
              <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-indigo/20 to-brand-cyan/20 border border-brand-cyan/30 shadow-lg shadow-brand-indigo/10 mb-6">
                <Sparkles className="text-brand-cyan w-8 h-8 animate-pulse-slow" />
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold tracking-tight text-white mb-3 max-w-full">
                Begin Your Journey
              </h3>

              {/* Message */}
              <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 max-w-xs">
                Please log in to access Saathi AI. Your session will be personalized to help you discover schemes, jobs, and welfare benefits.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full min-w-0 overflow-hidden">
                <Button
                  onClick={closeLoginRequired}
                  variant="outline"
                  className="w-full sm:flex-1 min-w-0 max-w-full sm:order-1 rounded-full h-12 text-sm font-semibold border-white/10 hover:bg-white/5 glass-card transition-all"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    closeLoginRequired();
                    openAuthModal();
                  }}
                  className="w-full sm:flex-1 min-w-0 max-w-full sm:order-2 relative group overflow-hidden rounded-full bg-gradient-to-r from-brand-indigo to-brand-cyan text-white h-12 px-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] border-0"
                >
                  <span className="relative z-10 font-bold tracking-wide">
                    Login Now
                  </span>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
