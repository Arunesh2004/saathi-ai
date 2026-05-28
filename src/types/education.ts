export interface EducationOpportunity {
  id: string;
  university: string;
  universityHi?: string;
  course: string;
  courseHi?: string;
  entranceExam: string;
  eligibility: string;
  eligibilityHi?: string;
  recommendedBackgrounds: string[];
  competitiveness: 'Low' | 'Medium' | 'High' | 'Extremely High';
  pathwaySummary: string;
  pathwaySummaryHi?: string;
  officialSource: string;
  careerPaths: string[];
  careerPathsHi?: string[];
  tags: string[];
}

export type CompatibilityTier = 'Strong' | 'Moderate' | 'Weak' | 'Impossible' | 'Uncertain';

export interface TransitionResult {
  compatibility: CompatibilityTier;
  compatibilityReasoning: string[];
  constraints: string[];
  recommendedSteps: string[];
  recommendedStepsHi?: string[];
}

export interface AcademicState {
  currentEducation?: string;
  currentField?: string;
  targetEducation?: string;
  targetField?: string;
  examPathway?: string;
  careerGoal?: string;
  confidence: number;
  inferredFrom: string[];
  uncertaintyFlags: string[];
}

export interface EducationEvaluation {
  academicState?: AcademicState;
  opportunities: (EducationOpportunity & { transition?: TransitionResult })[];
  pathwayReasoning: string[];
  guidanceText: string;
  guidanceTextHi: string;
}
