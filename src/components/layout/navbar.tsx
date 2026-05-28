"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { ProfileDropdown } from "@/components/auth/profile-dropdown";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  
  const { user, isAuthenticated, loading, openAuthModal, openLoginRequired, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Hide Navbar entirely on the assistant route
  if (pathname?.startsWith('/assistant')) {
    return null;
  }

  const handleTrySaathiClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isAuthenticated) {
      router.push("/assistant");
      setIsMobileMenuOpen(false);
    } else {
      openLoginRequired();
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Features", href: "#features" },
    { name: "How It Works", href: "#how-it-works" },
    { name: "Vision", href: "#vision" },
  ];

  const mobileMenuVariants = {
    closed: { opacity: 0, y: -20, scale: 0.95 },
    open: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        type: "spring" as const, 
        stiffness: 300, 
        damping: 30,
        staggerChildren: 0.08,
        delayChildren: 0.05
      }
    }
  };

  const mobileItemVariants = {
    closed: { opacity: 0, x: -20 },
    open: { opacity: 1, x: 0 }
  };

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        isScrolled ? "glass-nav py-3 lg:py-4" : "bg-transparent py-5 lg:py-6"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group relative z-50">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-indigo to-brand-cyan shadow-lg overflow-hidden">
            <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-700 ease-in-out -skew-x-12 -translate-x-full" />
            <span className="text-white font-bold text-xl leading-none">S</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground group-hover:text-brand-cyan transition-colors duration-300">
            Saathi AI
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-10 absolute left-1/2 -translate-x-1/2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="relative text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-300 group py-2"
            >
              {link.name}
              <span className="absolute left-0 bottom-0 w-full h-[2px] bg-gradient-to-r from-brand-cyan to-brand-indigo scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-full" />
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-4">
          {loading ? (
            // Stable hydration skeleton placeholder
            <div className="w-[200px] h-10 flex items-center justify-end">
              <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
            </div>
          ) : isAuthenticated ? (
            <div className="flex items-center gap-4">
              <ProfileDropdown />
              <Button
                onClick={handleTrySaathiClick}
                className="relative group overflow-hidden rounded-full bg-gradient-to-r from-brand-indigo to-brand-cyan text-white px-7 h-10 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] border-0"
              >
                <span className="relative z-10 font-bold flex items-center gap-2 tracking-wide">
                  Try Saathi AI
                </span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={openAuthModal}
                className="text-sm font-medium hover:bg-white/5 rounded-full px-5 transition-colors text-white"
              >
                Log In
              </Button>
              <Button
                onClick={handleTrySaathiClick}
                className="relative group overflow-hidden rounded-full bg-gradient-to-r from-brand-indigo to-brand-cyan text-white px-7 h-10 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] border-0"
              >
                <span className="relative z-10 font-bold flex items-center gap-2 tracking-wide">
                  Try Saathi AI
                </span>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 text-foreground relative z-50 hover:bg-white/5 rounded-full transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle Menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={mobileMenuVariants}
            className="fixed inset-0 z-40 glass-card bg-background/95 border-none shadow-2xl pt-24 px-6 flex flex-col md:hidden overflow-y-auto"
          >
            <nav className="flex flex-col gap-6 text-left w-full h-full pb-8">
              {navLinks.map((link) => (
                <motion.div key={link.name} variants={mobileItemVariants}>
                  <Link
                    href={link.href}
                    className="flex items-center justify-between text-2xl font-semibold text-foreground/80 hover:text-brand-cyan transition-colors border-b border-white/5 pb-4"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                    <ChevronRight size={24} className="opacity-50" />
                  </Link>
                </motion.div>
              ))}
              
              {loading ? (
                <div className="flex justify-center py-4">
                  <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
                </div>
              ) : isAuthenticated ? (
                <motion.div variants={mobileItemVariants} className="mt-6 flex flex-col gap-4">
                  {/* User Profile Card */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={user?.avatar} alt={user?.name} className="w-12 h-12 rounded-full border border-brand-cyan/20" />
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-bold text-white truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email || user?.phoneNumber}</p>
                    </div>
                  </div>
                  
                  {/* Submenu Link simulation */}
                  <div className="flex flex-col gap-1 bg-white/5 border border-white/10 rounded-2xl p-2">
                    <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white/80 hover:bg-white/5 hover:text-white text-left transition-colors">My Profile</button>
                    <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white/80 hover:bg-white/5 hover:text-white text-left transition-colors">Guidance Journey</button>
                    <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white/80 hover:bg-white/5 hover:text-white text-left transition-colors">Saved Opportunities</button>
                    <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white/80 hover:bg-white/5 hover:text-white text-left transition-colors">Settings</button>
                  </div>
                  
                  <Button 
                    onClick={handleTrySaathiClick} 
                    className="w-full justify-center h-14 rounded-2xl text-lg font-bold tracking-wide bg-gradient-to-r from-brand-indigo to-brand-cyan text-white border-0 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all"
                  >
                    Try Saathi AI
                  </Button>

                  <Button 
                    variant="outline" 
                    onClick={async () => {
                      setIsMobileMenuOpen(false);
                      await logout();
                    }}
                    className="w-full justify-center h-14 rounded-2xl text-lg font-semibold border-red-500/20 text-red-400 hover:bg-red-500/5 transition-all"
                  >
                    Logout
                  </Button>
                </motion.div>
              ) : (
                <motion.div variants={mobileItemVariants} className="mt-8 flex flex-col gap-4">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openAuthModal();
                    }}
                    className="w-full justify-center h-14 rounded-2xl text-lg font-medium border-white/10 glass-card"
                  >
                    Log In
                  </Button>
                  <Button 
                    onClick={handleTrySaathiClick} 
                    className="w-full justify-center h-14 rounded-2xl text-lg font-bold tracking-wide bg-gradient-to-r from-brand-indigo to-brand-cyan text-white border-0 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all"
                  >
                    Try Saathi AI
                  </Button>
                </motion.div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
