import React from "react";
import Link from "next/link";
import { MessageCircle, Globe, Share2, Mail } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-background border-t border-white/5 pt-20 pb-10 overflow-hidden">
      {/* Background Soft Gradients */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-brand-indigo/10 rounded-[100%] blur-[100px] -z-10 pointer-events-none" />
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 group mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-indigo to-brand-cyan flex items-center justify-center shadow-lg group-hover:shadow-brand-cyan/50 transition-shadow">
                <span className="text-white font-bold text-lg leading-none">S</span>
              </div>
              <span className="font-bold text-xl tracking-tight">Saathi AI</span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mb-6">
              AI-powered Digital Inclusion Infrastructure for Bharat. Making government schemes, jobs, and scholarships accessible to everyone.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground hover:bg-brand-indigo hover:text-white transition-all duration-300">
                <MessageCircle size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground hover:bg-brand-indigo hover:text-white transition-all duration-300">
                <Globe size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground hover:bg-brand-indigo hover:text-white transition-all duration-300">
                <Share2 size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground hover:bg-brand-indigo hover:text-white transition-all duration-300">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className="font-semibold text-foreground mb-6">Product</h4>
            <ul className="flex flex-col gap-4">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Features</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">How it Works</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Integrations</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Pricing</Link></li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className="font-semibold text-foreground mb-6">Resources</h4>
            <ul className="flex flex-col gap-4">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Documentation</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Help Center</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Scheme Directory</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Community</Link></li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h4 className="font-semibold text-foreground mb-6">Company</h4>
            <ul className="flex flex-col gap-4">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">About Us</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Vision</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Careers</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-brand-cyan transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} Saathi AI Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
