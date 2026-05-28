"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Phone, Sparkles, AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { DummyAuthService } from "@/services/auth/dummy-auth.service";
import { lockScroll, unlockScroll } from "@/utils/scroll-lock";

type ModalMode = "phone" | "otp" | "google-loading";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, loginWithPhone, verifyOtp, loginWithGoogle } = useAuth();
  
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<ModalMode>("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [otpError, setOtpError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);

  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle scroll lock safely in client side
  useEffect(() => {
    if (isAuthModalOpen && mounted) {
      lockScroll();
      return () => {
        unlockScroll();
      };
    }
  }, [isAuthModalOpen, mounted]);

  // Reset modal state on close/open
  useEffect(() => {
    if (!isAuthModalOpen) {
      setMode("phone");
      setPhoneNumber("");
      setOtp(new Array(6).fill(""));
      setOtpError("");
      setPhoneError("");
      setIsSubmitting(false);
    }
  }, [isAuthModalOpen]);

  // Resend OTP Countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (mode === "otp" && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [mode, resendTimer]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  // Autofocus the first OTP box when transitioning to OTP mode
  useEffect(() => {
    if (mode === "otp") {
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    }
  }, [mode]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError("");
    
    if (!DummyAuthService.validatePhoneNumber(phoneNumber)) {
      setPhoneError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithPhone(phoneNumber);
      setResendTimer(30);
      setMode("otp");
    } catch (err: unknown) {
      const error = err as Error;
      setPhoneError(error.message || "Failed to send OTP. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    const val = element.value;
    if (isNaN(Number(val))) return;

    const newOtp = [...otp];
    // Keep only the last character entered
    newOtp[index] = val.substring(val.length - 1);
    setOtp(newOtp);
    setOtpError("");

    // Move to next input if filled
    if (val !== "" && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      
      // If the current input is empty, clear the previous input and focus it
      if (otp[index] === "" && index > 0) {
        newOtp[index - 1] = "";
        setOtp(newOtp);
        otpInputsRef.current[index - 1]?.focus();
      } else {
        newOtp[index] = "";
        setOtp(newOtp);
      }
      setOtpError("");
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (pastedData.length === 6 && /^\d+$/.test(pastedData)) {
      const newOtp = pastedData.split("");
      setOtp(newOtp);
      setOtpError("");
      otpInputsRef.current[5]?.focus();
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");
    const otpCode = otp.join("");

    if (otpCode.length < 6) {
      setOtpError("Please enter the complete 6-digit OTP.");
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyOtp(phoneNumber, otpCode);
      closeAuthModal();
    } catch (err: unknown) {
      const error = err as Error;
      setOtpError(error.message || "Invalid OTP. Please try again.");
      // Clear inputs on failure to prompt re-entry
      setOtp(new Array(6).fill(""));
      otpInputsRef.current[0]?.focus();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setOtpError("");
    setOtp(new Array(6).fill(""));
    setIsSubmitting(true);
    try {
      await loginWithPhone(phoneNumber);
      setResendTimer(30);
      otpInputsRef.current[0]?.focus();
    } catch (err: unknown) {
      const error = err as Error;
      setOtpError(error.message || "Failed to resend OTP.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setMode("google-loading");
    try {
      await loginWithGoogle();
      closeAuthModal();
    } catch {
      setMode("phone");
      setPhoneError("Google sign-in failed. Please try again.");
    }
  };

  if (!mounted) return null;

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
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
              onClick={closeAuthModal}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-white rounded-full hover:bg-white/5 transition-colors"
              aria-label="Close modal"
              disabled={isSubmitting}
            >
              <X size={18} />
            </button>

            {/* Modal Screen Views */}
            <AnimatePresence mode="wait">
              {mode === "phone" && (
                <motion.div
                  key="phone-view"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-indigo to-brand-cyan mb-4 shadow-lg">
                      <Sparkles className="text-white w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold tracking-tight text-white">Welcome to Saathi AI</h3>
                    <p className="text-xs text-muted-foreground mt-1">Your inclusive assistant for public opportunities</p>
                  </div>

                  <form onSubmit={handlePhoneSubmit} className="space-y-4 w-full min-w-0">
                    <div className="w-full min-w-0">
                      <label htmlFor="phone" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Mobile Number (India)
                      </label>
                      <div className="relative flex items-center w-full min-w-0">
                        <div className="absolute left-4 text-white/60 font-semibold text-sm border-r border-white/10 pr-3 flex items-center gap-1.5 h-6">
                          <Phone size={14} className="opacity-50" />
                          <span>+91</span>
                        </div>
                        <input
                          id="phone"
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => {
                            setPhoneNumber(e.target.value);
                            if (phoneError) setPhoneError("");
                          }}
                          placeholder="98765 43210"
                          disabled={isSubmitting}
                          maxLength={15}
                          className={`w-full min-w-0 max-w-full bg-black/40 border ${
                            phoneError ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-brand-cyan/50"
                          } rounded-2xl py-3.5 pl-20 pr-4 text-white text-sm font-medium tracking-wide placeholder-white/20 focus:outline-none transition-colors duration-300`}
                        />
                      </div>
                      {phoneError && (
                        <div className="flex items-center gap-1.5 text-xs text-red-400 mt-2 font-medium">
                          <AlertCircle size={14} />
                          <span className="truncate">{phoneError}</span>
                        </div>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting || !phoneNumber}
                      className="w-full min-w-0 max-w-full relative group overflow-hidden rounded-2xl bg-gradient-to-r from-brand-indigo to-brand-cyan text-white h-12 font-bold tracking-wide transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] border-0"
                    >
                      {isSubmitting ? (
                        <Loader2 className="animate-spin mr-2 h-5 w-5" />
                      ) : (
                        "Get Verification OTP"
                      )}
                    </Button>
                  </form>

                  <div className="relative flex items-center justify-center my-6 w-full">
                    <div className="absolute w-full border-t border-white/5" />
                    <span className="relative z-10 px-4 text-xs font-semibold text-muted-foreground uppercase bg-transparent">
                      or
                    </span>
                  </div>

                  {/* Google Login Button */}
                  <Button
                    onClick={handleGoogleSignIn}
                    disabled={isSubmitting}
                    variant="outline"
                    className="w-full min-w-0 max-w-full rounded-2xl h-12 text-sm font-semibold border-white/10 hover:bg-white/5 glass-card transition-all flex items-center justify-center text-white"
                  >
                    <svg className="w-4 h-4 mr-2 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                    </svg>
                    <span className="truncate">Continue with Google</span>
                  </Button>
                </motion.div>
              )}

              {mode === "otp" && (
                <motion.div
                  key="otp-view"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    onClick={() => setMode("phone")}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white font-medium mb-6 transition-colors"
                  >
                    <ArrowLeft size={14} />
                    <span>Back to phone</span>
                  </button>

                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold tracking-tight text-white">Enter OTP</h3>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Enter the code sent to <span className="text-white font-medium">+91 {phoneNumber}</span>
                    </p>
                  </div>

                  <form onSubmit={handleOtpVerify} className="space-y-6 w-full min-w-0">
                    <div className="flex justify-center gap-1.5 sm:gap-2 max-w-full mx-auto min-w-0 overflow-hidden">
                      {otp.map((digit, idx) => (
                        <input
                          key={`otp-${idx}`}
                          ref={(el) => { otpInputsRef.current[idx] = el; }}
                          type="text"
                          pattern="\d*"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          disabled={isSubmitting}
                          onChange={(e) => handleOtpChange(e.target, idx)}
                          onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                          onPaste={idx === 0 ? handleOtpPaste : undefined}
                          className={`w-full max-w-[3rem] aspect-square bg-black/40 border ${
                            otpError ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-brand-cyan/50"
                          } rounded-xl text-center text-xl font-bold text-white focus:outline-none transition-colors duration-300 min-w-0 flex-1`}
                        />
                      ))}
                    </div>

                    {otpError && (
                      <div className="flex items-center justify-center gap-1.5 text-xs text-red-400 font-medium w-full">
                        <AlertCircle size={14} className="flex-shrink-0" />
                        <span className="truncate">{otpError}</span>
                      </div>
                    )}

                    <div className="flex justify-center items-center gap-2 w-full">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">Demo OTP:</span>
                      <code className="text-xs bg-brand-cyan/10 border border-brand-cyan/20 px-2 py-0.5 rounded text-brand-cyan font-bold tracking-widest animate-pulse">
                        123456
                      </code>
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting || otp.some(d => d === "")}
                      className="w-full min-w-0 max-w-full rounded-2xl bg-gradient-to-r from-brand-indigo to-brand-cyan text-white h-12 font-bold tracking-wide transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] border-0"
                    >
                      {isSubmitting ? (
                        <Loader2 className="animate-spin mr-2 h-5 w-5" />
                      ) : (
                        "Verify OTP"
                      )}
                    </Button>
                  </form>

                  <div className="text-center mt-6">
                    <button
                      onClick={handleResendOtp}
                      disabled={isSubmitting || resendTimer > 0}
                      className={`text-xs font-semibold ${
                        resendTimer > 0 ? "text-muted-foreground cursor-not-allowed" : "text-brand-cyan hover:underline"
                      }`}
                    >
                      {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : "Resend OTP"}
                    </button>
                  </div>
                </motion.div>
              )}

              {mode === "google-loading" && (
                <motion.div
                  key="google-loading-view"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center py-10"
                >
                  <div className="relative mb-6">
                    <div className="w-16 h-16 rounded-full border border-white/5 flex items-center justify-center bg-black/20">
                      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                      </svg>
                    </div>
                    <div className="absolute inset-0 rounded-full border border-t-brand-cyan border-r-transparent border-b-transparent border-l-transparent animate-spin duration-1000" />
                  </div>
                  <h4 className="text-lg font-bold text-white mb-2">Connecting to Google</h4>
                  <p className="text-xs text-muted-foreground text-center max-w-xs leading-relaxed">
                    Establishing a secure handshake and retrieving profile information.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
