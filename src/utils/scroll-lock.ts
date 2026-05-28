/**
 * Hydration-safe client-only scroll locking utility
 * Supports reference counting to handle multiple nested modals/overlays correctly
 */

let lockCount = 0;
let originalOverflow = "";
let originalPaddingRight = "";

export function lockScroll(): void {
  if (typeof window === "undefined") return;

  lockCount++;
  if (lockCount === 1) {
    // Capture current style settings
    originalOverflow = document.body.style.overflow;
    originalPaddingRight = document.body.style.paddingRight;

    // Set scroll lock styles
    document.body.style.overflow = "hidden";
    
    // Inject the specific class required for scroll locking detection
    document.body.classList.add("antigravity-scroll-lock");
  }
}

export function unlockScroll(): void {
  if (typeof window === "undefined") return;

  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    // Restore original style settings
    if (originalOverflow) {
      document.body.style.overflow = originalOverflow;
    } else {
      document.body.style.removeProperty("overflow");
    }

    if (originalPaddingRight) {
      document.body.style.paddingRight = originalPaddingRight;
    } else {
      document.body.style.removeProperty("padding-right");
    }

    // Remove the scroll lock class
    document.body.classList.remove("antigravity-scroll-lock");
  }
}
