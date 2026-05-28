"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { AuthUser } from '@/types/auth.types';
import { DummyAuthService } from '@/services/auth/dummy-auth.service';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  isAuthModalOpen: boolean;
  isLoginRequiredOpen: boolean;
  
  // Actions
  loginWithPhone: (phone: string) => Promise<boolean>;
  verifyOtp: (phone: string, otp: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  
  // Modal Orchestration
  openAuthModal: () => void;
  closeAuthModal: () => void;
  openLoginRequired: () => void;
  closeLoginRequired: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Modal States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoginRequiredOpen, setIsLoginRequiredOpen] = useState(false);

  // Restore session on mount (app boot)
  useEffect(() => {
    try {
      const session = DummyAuthService.restoreSession();
      if (session) {
        setUser(session.user);
      }
    } catch (e) {
      console.error("Failed to restore auth session:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const loginWithPhone = async (phone: string): Promise<boolean> => {
    try {
      const response = await DummyAuthService.sendOtp(phone);
      return response.success;
    } catch (error) {
      console.error("Phone login error:", error);
      throw error;
    }
  };

  const verifyOtp = async (phone: string, otp: string): Promise<boolean> => {
    try {
      const session = await DummyAuthService.verifyOtp(phone, otp);
      setUser(session.user);
      return true;
    } catch (error) {
      console.error("OTP verification error:", error);
      throw error;
    }
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    try {
      const session = await DummyAuthService.loginWithGoogle();
      setUser(session.user);
      return true;
    } catch (error) {
      console.error("Google login error:", error);
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      DummyAuthService.clearSession();
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const openAuthModal = () => {
    setIsAuthModalOpen(true);
    setIsLoginRequiredOpen(false); // Make sure they don't overlap
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const openLoginRequired = () => {
    setIsLoginRequiredOpen(true);
    setIsAuthModalOpen(false); // Make sure they don't overlap
  };

  const closeLoginRequired = () => {
    setIsLoginRequiredOpen(false);
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        isAuthModalOpen,
        isLoginRequiredOpen,
        loginWithPhone,
        verifyOtp,
        loginWithGoogle,
        logout,
        openAuthModal,
        closeAuthModal,
        openLoginRequired,
        closeLoginRequired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
