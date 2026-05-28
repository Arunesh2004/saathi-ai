export type TimelineSeason = 'PREPARATION' | 'REGISTRATION' | 'ADMISSION' | 'POST_ADMISSION_SCHOLARSHIP' | 'OFF_SEASON';

export class TimelineIntelligenceService {
  /**
   * Deterministic rule-based timeline intelligence.
   * Simulates current season based on current date (mocked for now).
   */
  static getCurrentSeason(domain: string): TimelineSeason {
    const currentMonth = new Date().getMonth(); // 0-11
    
    if (domain === 'Education / Admissions') {
      // e.g., CUET prep in Jan-Mar, Registration in Mar-Apr, Admission in Jul-Aug
      if (currentMonth >= 0 && currentMonth <= 2) return 'PREPARATION';
      if (currentMonth >= 2 && currentMonth <= 4) return 'REGISTRATION';
      if (currentMonth >= 5 && currentMonth <= 7) return 'ADMISSION';
      return 'OFF_SEASON';
    }

    if (domain === 'Scholarship') {
      // Scholarships usually open post-admission (Aug-Oct)
      if (currentMonth >= 7 && currentMonth <= 10) return 'POST_ADMISSION_SCHOLARSHIP';
      return 'OFF_SEASON';
    }

    return 'OFF_SEASON';
  }

  static getTimelineAdvice(domain: string): string {
    const season = this.getCurrentSeason(domain);
    
    if (domain === 'Education / Admissions') {
      if (season === 'PREPARATION') return "It is currently Preparation Season. Focus on syllabus review and mock tests.";
      if (season === 'REGISTRATION') return "It is currently Registration Season. Prioritize gathering documents and submitting application forms before deadlines.";
      if (season === 'ADMISSION') return "It is currently Admission Season. Focus on counselling and securing your seat.";
    }

    if (domain === 'Scholarship') {
      if (season === 'POST_ADMISSION_SCHOLARSHIP') return "Scholarship portals are active. Ensure you have your admission fee receipt and income certificate ready.";
      if (season === 'OFF_SEASON') return "Scholarship portals are mostly closed. If you are applying for education, focus on admissions first, as scholarships require admission proof.";
    }

    return "";
  }
}
