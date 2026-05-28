export interface OpportunityDependency {
  opportunityId: string;
  opportunityType: 'scheme' | 'education' | 'career';
  prerequisites: string[];
  requiredDocuments: string[];
  optionalDocuments: string[];
  criticalDependencies: string[];
  recommendedPreparation: string[];
  timelineStage: string;
  downstreamOpportunities?: string[];
}

export class DependencyGraphService {
  /**
   * Evaluates the dependencies of an opportunity to determine blockers and preparation.
   * Currently uses deterministic rule-based matching.
   */
  static evaluateDependencies(opportunityTitle: string, opportunityType: 'scheme' | 'education'): OpportunityDependency {
    const titleLower = opportunityTitle.toLowerCase();
    
    // Default structure
    const dep: OpportunityDependency = {
      opportunityId: opportunityTitle,
      opportunityType,
      prerequisites: [],
      requiredDocuments: [],
      optionalDocuments: [],
      criticalDependencies: [],
      recommendedPreparation: [],
      timelineStage: 'Open',
    };

    if (opportunityType === 'education' && titleLower.includes('cuet')) {
      dep.prerequisites = ['12th Grade Completion / Appearing'];
      dep.criticalDependencies = ['Aadhaar Card', 'Category Certificate (if applicable)'];
      dep.requiredDocuments = ['10th Marksheet', '12th Marksheet (or admit card)', 'Photo', 'Signature'];
      dep.recommendedPreparation = ['Review NCERT syllabus', 'Take mock tests', 'Shortlist universities'];
      dep.timelineStage = 'Registration Season';
    } 
    else if (opportunityType === 'scheme' && titleLower.includes('disability')) {
      dep.criticalDependencies = ['Valid UDID / Disability Certificate'];
      dep.requiredDocuments = ['Aadhaar Card', 'Income Certificate', 'Bank Account Details'];
      dep.recommendedPreparation = ['Ensure Aadhaar is linked to bank account', 'Check UDID expiry date'];
    }
    else if (opportunityType === 'scheme' && titleLower.includes('scholarship')) {
      dep.criticalDependencies = ['Admission Confirmation / Fee Receipt', 'Income Certificate'];
      dep.requiredDocuments = ['Aadhaar Card', 'Previous Year Marksheet', 'Bank Account Details'];
      dep.recommendedPreparation = ['Secure admission first', 'Ensure income certificate is valid for current financial year'];
    }

    return dep;
  }
}
