import { Scheme } from '@/lib/datasets/schemes';
import { FieldSource } from '@/types/ocr';

export type EligibilityState = 'Eligible' | 'Likely Eligible' | 'Needs Verification' | 'Missing Information';

export interface UserProfile {
  name?: string;
  age?: number;
  state?: string;
  income?: number;
  education?: string;
  disability_status?: boolean;
  disability_percentage?: number;
  occupation?: string;
  gender?: 'male' | 'female' | 'other';
  category?: string; // SC, ST, OBC, General
  forWhom?: 'self' | 'father' | 'mother' | 'sister' | 'child' | 'spouse';
  fieldSources?: Record<string, FieldSource>;
}

export interface EligibilityResult {
  state: EligibilityState;
  scorePercentage: number;
  matchLabel?: 'Strong Match' | 'Good Match' | 'Relevant Option' | 'Partial Fit';
  missingRequirements: string[];
  matchedRequirements: string[]; // E.g. "Matched via OCR-verified disability %"
  confidence: number;
  // Phase 26: Hard eligibility enforcement
  hardEligibilityPassed: boolean; // False = MUST NOT be recommended to the user
  eligibilityFailureReasons: string[]; // Human-readable reasons for hard failure
}

export class EligibilityService {
  static getMatchLabel(scorePercentage: number): 'Strong Match' | 'Good Match' | 'Relevant Option' | 'Partial Fit' {
    if (scorePercentage >= 85) return 'Strong Match';
    if (scorePercentage >= 70) return 'Good Match';
    if (scorePercentage >= 55) return 'Relevant Option';
    return 'Partial Fit';
  }
  
  static evaluate(profile: UserProfile, scheme: Scheme): EligibilityResult {
    const rules = scheme.eligibility_rules;
    const missing: string[] = [];
    const matched: string[] = [];
    const hardFailureReasons: string[] = []; // Phase 26: collect hard gate failures
    
    const WEIGHTS = {
      DISABILITY: 40,
      EDUCATION: 25,
      INCOME: 25,
      DEMOGRAPHICS: 15,
      CATEGORY: 10
    };

    let totalWeight = 0;
    let metWeight = 0;
    let missingDataPoints = 0;
    let weakSourcesCount = 0;

    const formatSource = (source?: FieldSource) => {
      if (source === 'ocr_verified') return 'OCR-verified';
      if (source === 'user_provided') return 'User-confirmed';
      if (source === 'manually_confirmed') return 'Manually-confirmed';
      return 'Inferred';
    };

    const recordMatch = (fieldKey: string, message: string) => {
      const source = profile.fieldSources?.[fieldKey];
      if (source === 'llm_inferred') weakSourcesCount++;
      matched.push(`${message} (${formatSource(source)})`);
    };

    // 1. Age check (Demographics)
    if (rules.minAge !== undefined || rules.maxAge !== undefined) {
      totalWeight += WEIGHTS.DEMOGRAPHICS;
      if (profile.age === undefined) {
        missingDataPoints++;
        missing.push(`Age information required (Must be between ${rules.minAge || 0} and ${rules.maxAge || 'any'})`);
      } else {
        const meetsMin = rules.minAge === undefined || profile.age >= rules.minAge;
        const meetsMax = rules.maxAge === undefined || profile.age <= rules.maxAge;
        if (meetsMin && meetsMax) {
          metWeight += WEIGHTS.DEMOGRAPHICS;
          recordMatch('age', 'Age criteria met');
        } else {
          missing.push(`Age must be between ${rules.minAge || 0} and ${rules.maxAge || 'any'}`);
        }
      }
    }

    // 2. Income check
    if (rules.maxIncome !== undefined) {
      totalWeight += WEIGHTS.INCOME;
      if (profile.income === undefined) {
        missingDataPoints++;
        missing.push(`Income information required (Must be below ₹${rules.maxIncome})`);
      } else if (profile.income <= rules.maxIncome) {
        metWeight += WEIGHTS.INCOME;
        recordMatch('income', 'Income criteria met');
      } else {
        missing.push(`Income exceeds maximum allowed (₹${rules.maxIncome})`);
      }
    }

    // 3. State check (Demographics)
    if (rules.states && rules.states.length > 0 && !rules.states.includes('ALL')) {
      totalWeight += WEIGHTS.DEMOGRAPHICS;
      if (!profile.state) {
        missingDataPoints++;
        missing.push(`State information required (Applicable for: ${rules.states.join(', ')})`);
      } else if (rules.states.map(s => s.toLowerCase()).includes(profile.state.toLowerCase())) {
        metWeight += WEIGHTS.DEMOGRAPHICS;
        recordMatch('state', 'State residency confirmed');
      } else {
        missing.push(`Must be a resident of: ${rules.states.join(', ')}`);
      }
    }

    // 4. Disability check (Very High) — includes HARD GATE enforcement
    if (rules.disabilityRequired) {
      totalWeight += WEIGHTS.DISABILITY;
      if (profile.disability_status === undefined) {
        missingDataPoints++;
        missing.push('Disability status information required');
      } else if (profile.disability_status) {
        if (rules.minDisabilityPercentage) {
          if (profile.disability_percentage === undefined) {
            // Missing % — reduce score but don't hard-fail (user may not have cert yet)
            metWeight += (WEIGHTS.DISABILITY * 0.4); 
            missingDataPoints++;
            missing.push(`Disability percentage required (Must be at least ${rules.minDisabilityPercentage}%)`);
          } else if (profile.disability_percentage >= rules.minDisabilityPercentage) {
            metWeight += WEIGHTS.DISABILITY;
            recordMatch('disability_percentage', `Disability criteria (${rules.minDisabilityPercentage}%+) met`);
          } else {
            // HARD GATE: User's disability % is below the minimum — this is a hard failure
            hardFailureReasons.push(
              `Requires ${rules.minDisabilityPercentage}% disability minimum — profile shows ${profile.disability_percentage}%`
            );
            missing.push(`Disability must be at least ${rules.minDisabilityPercentage}%`);
          }
        } else {
          metWeight += WEIGHTS.DISABILITY;
          recordMatch('disability_status', 'Disability criteria met');
        }
      } else {
        missing.push('This scheme requires a valid disability status');
      }
    }

    // 5. Category check
    if (rules.categories && rules.categories.length > 0 && !rules.categories.includes('ALL')) {
        totalWeight += WEIGHTS.CATEGORY;
        if (!profile.category) {
            missingDataPoints++;
            missing.push(`Caste/Category information required (Applicable for: ${rules.categories.join(', ')})`);
        } else if (rules.categories.map(c => c.toLowerCase()).includes(profile.category.toLowerCase())) {
            metWeight += WEIGHTS.CATEGORY;
            recordMatch('category', 'Category criteria met');
        } else {
            missing.push(`Must belong to category: ${rules.categories.join(', ')}`);
        }
    }

    // Hard gate check for education-level mismatch (e.g., pre-matric for post-12th students)
    if (profile.education === '12th Pass' || profile.education === 'Graduate') {
      if (scheme.category === 'scholarship' && scheme.title.toLowerCase().includes('pre matric')) {
        hardFailureReasons.push('Pre-Matric scholarships are for Class IX-X students only — not applicable after 12th');
      }
    }

    // Hard gate check for income ceiling
    if (rules.maxIncome !== undefined && profile.income !== undefined && profile.income > rules.maxIncome) {
      hardFailureReasons.push(`Income of ₹${profile.income} exceeds scheme maximum of ₹${rules.maxIncome}`);
    }

    // Handle universal schemes
    if (totalWeight === 0) {
      return {
        state: 'Eligible',
        scorePercentage: 100,
        missingRequirements: [],
        matchedRequirements: ['Universal Scheme (Available to all)'],
        confidence: 1.0,
        hardEligibilityPassed: hardFailureReasons.length === 0,
        eligibilityFailureReasons: hardFailureReasons,
      };
    }

    let rawScore = (metWeight / totalWeight) * 100;
    
    // Confidence Calibration & Floors
    // Ensure that if a major requirement (like Disability) is met, score doesn't collapse
    // just because secondary attributes (like category) are missing.
    if (rules.disabilityRequired && profile.disability_status) {
       rawScore = Math.max(rawScore, 65); // Floor at Moderate Relevance
       if (profile.disability_percentage && rules.minDisabilityPercentage && profile.disability_percentage >= rules.minDisabilityPercentage) {
         rawScore = Math.max(rawScore, 85); // Floor at Strong Relevance
       }
    }

    // Confidence penalties based on missing data and weak inferences
    const missingPenalty = (missingDataPoints / (missingDataPoints + matched.length || 1)) * 10;
    const inferencePenalty = weakSourcesCount * 5;
    
    let calibratedScore = Math.round(rawScore - missingPenalty - inferencePenalty);
    
    // Hard floor bounds
    calibratedScore = Math.max(0, Math.min(100, calibratedScore));

    let state: EligibilityState = 'Missing Information';
    if (calibratedScore >= 95 && missingDataPoints === 0) {
      state = weakSourcesCount > 0 ? 'Needs Verification' : 'Eligible';
    } else if (calibratedScore >= 55) {
      state = 'Likely Eligible'; 
    } else if (missingDataPoints > 0) {
      state = 'Missing Information';
    }

    return {
      state,
      scorePercentage: calibratedScore,
      matchLabel: EligibilityService.getMatchLabel(calibratedScore),
      missingRequirements: missing,
      matchedRequirements: matched,
      confidence: calibratedScore / 100,
      hardEligibilityPassed: hardFailureReasons.length === 0,
      eligibilityFailureReasons: hardFailureReasons,
    };
  }
}
