import { AuthUser, AuthSession } from '@/types/auth.types';

const SESSION_KEY = 'saathi-auth-session';

export class DummyAuthService {
  /**
   * Validates if a phone number is a valid 10-digit Indian number.
   * Allows +91 prefix, spaces, hyphens, and parentheses.
   */
  static validatePhoneNumber(phone: string): boolean {
    const sanitized = this.sanitizePhoneNumber(phone);
    // Standard Indian mobile numbers are 10 digits starting with 6, 7, 8, or 9
    const regex = /^[6-9]\d{9}$/;
    return regex.test(sanitized);
  }

  /**
   * Strips prefix code +91 and any non-numeric characters.
   */
  static sanitizePhoneNumber(phone: string): string {
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('91') && cleaned.length > 10) {
      cleaned = cleaned.substring(2);
    }
    return cleaned;
  }

  /**
   * Simulates generating and sending an OTP to a phone number.
   * Returns the dummy OTP '123456' for ease of testing.
   */
  static async sendOtp(phone: string): Promise<{ success: boolean; message: string }> {
    if (!this.validatePhoneNumber(phone)) {
      throw new Error('Invalid Indian mobile number. Please enter a valid 10-digit number.');
    }
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    return {
      success: true,
      message: 'OTP sent successfully. Hint: Use 123456 to verify.',
    };
  }

  static getInitialsAvatar(name: string): string {
    // Extract initials: e.g. "Aarav Sharma" -> "AS", "Citizen User" -> "CU"
    const words = name.trim().split(/\s+/);
    let initials = '';
    if (words.length > 0) {
      initials += words[0][0];
      if (words.length > 1) {
        initials += words[words.length - 1][0];
      }
    }
    initials = initials.substring(0, 2).toUpperCase() || 'S';
    
    const colors = [
      ['#4F46E5', '#06B6D4'], // Indigo -> Cyan
      ['#F59E0B', '#EF4444'], // Amber -> Red
      ['#10B981', '#3B82F6'], // Emerald -> Blue
      ['#8B5CF6', '#EC4899'], // Violet -> Pink
    ];
    
    const colorIdx = name.charCodeAt(0) % colors.length;
    const [c1, c2] = colors[colorIdx];

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="grad_${colorIdx}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#grad_${colorIdx})" />
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="system-ui, sans-serif" font-size="34" font-weight="bold">${initials}</text>
    </svg>`;
    
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  /**
   * Verifies the OTP. If '123456', returns a dummy AuthSession.
   */
  static async verifyOtp(phone: string, otp: string): Promise<AuthSession> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (otp !== '123456') {
      throw new Error('Invalid OTP. Please try again with 123456.');
    }

    const sanitizedPhone = this.sanitizePhoneNumber(phone);
    const displayPhone = `+91 ${sanitizedPhone.substring(0, 5)} ${sanitizedPhone.substring(5)}`;
    
    const user: AuthUser = {
      id: `usr_phone_${Date.now()}`,
      name: `Citizen Mobile`,
      phoneNumber: displayPhone,
      avatar: this.getInitialsAvatar(`Citizen Mobile`),
      provider: 'phone',
      createdAt: new Date().toISOString(),
    };

    const session: AuthSession = {
      user,
      token: `dummy_jwt_phone_${Math.random().toString(36).substring(2)}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days expiry
    };

    this.saveSession(session);
    return session;
  }

  /**
   * Simulates Google Login, returning a dummy AuthSession.
   */
  static async loginWithGoogle(): Promise<AuthSession> {
    // Simulate Google redirection/popup delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const name = 'Aarav Sharma';
    const user: AuthUser = {
      id: `usr_google_${Date.now()}`,
      name,
      email: 'aarav.sharma@gmail.com',
      avatar: this.getInitialsAvatar(name),
      provider: 'google',
      createdAt: new Date().toISOString(),
    };

    const session: AuthSession = {
      user,
      token: `dummy_jwt_google_${Math.random().toString(36).substring(2)}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days expiry
    };

    this.saveSession(session);
    return session;
  }

  /**
   * Persists the session in local storage.
   */
  static saveSession(session: AuthSession): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  }

  /**
   * Restores the session from local storage if valid.
   */
  static restoreSession(): AuthSession | null {
    if (typeof window === 'undefined') return null;

    try {
      const data = localStorage.getItem(SESSION_KEY);
      if (!data) return null;

      const session: AuthSession = JSON.parse(data);
      
      // Check if session has expired
      if (new Date(session.expiresAt) < new Date()) {
        this.clearSession();
        return null;
      }

      return session;
    } catch (error) {
      console.error('Failed to restore session:', error);
      this.clearSession();
      return null;
    }
  }

  /**
   * Gets the current authenticated user.
   */
  static getCurrentUser(): AuthUser | null {
    const session = this.restoreSession();
    return session ? session.user : null;
  }

  /**
   * Clears the session from local storage.
   */
  static clearSession(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(SESSION_KEY);
    }
  }
}
