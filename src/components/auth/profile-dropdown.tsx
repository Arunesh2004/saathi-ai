"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Compass, Bookmark, Settings, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function ProfileDropdown() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close dropdown on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (!user) return null;

  const menuItems = [
    { label: "My Profile", icon: User, action: () => {} },
    { label: "Guidance Journey", icon: Compass, action: () => {} },
    { label: "Saved Opportunities", icon: Bookmark, action: () => {} },
    { label: "Settings", icon: Settings, action: () => {} },
  ];

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1 pr-3 rounded-full bg-white/5 border border-white/10 hover:border-white/20 transition-all hover:bg-white/10 focus:outline-none"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="relative w-8 h-8 rounded-full overflow-hidden bg-brand-indigo/30 border border-brand-cyan/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.avatar}
            alt={user.name}
            className="w-full h-full object-cover"
          />
        </div>
        <span className="hidden lg:block text-xs font-semibold text-white/95 max-w-[100px] truncate">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown size={14} className={`text-white/60 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 mt-2.5 w-60 overflow-hidden rounded-2xl border border-white/10 bg-background/80 backdrop-blur-2xl shadow-2xl z-50 py-1.5"
          >
            {/* Header info */}
            <div className="px-4 py-3 border-b border-white/5 flex flex-col gap-0.5">
              <span className="text-sm font-bold text-white truncate">{user.name}</span>
              <span className="text-[11px] text-muted-foreground truncate">
                {user.email || user.phoneNumber}
              </span>
            </div>

            {/* Menu Items */}
            <div className="py-1">
              {menuItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={`dropdown-item-${idx}`}
                    onClick={() => {
                      setIsOpen(false);
                      item.action();
                    }}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors text-left"
                  >
                    <Icon size={16} className="text-white/50" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-white/5 py-1 mt-1">
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2.5 flex items-center gap-3 text-sm text-red-400 hover:text-red-300 hover:bg-white/5 transition-colors text-left"
              >
                <LogOut size={16} className="text-red-400/70" />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
