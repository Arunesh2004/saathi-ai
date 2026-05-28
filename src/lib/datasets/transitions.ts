import { CompatibilityTier, AcademicState, EducationOpportunity, TransitionResult } from '@/types/education';

export class TransitionCompatibilityEngine {
  
  static evaluate(state: AcademicState, opportunity: EducationOpportunity): TransitionResult {
    let compatibility: CompatibilityTier = 'Uncertain';
    const compatibilityReasoning: string[] = [];
    const constraints: string[] = [];
    const recommendedSteps: string[] = [];
    const recommendedStepsHi: string[] = [];

    // Basic structure matching
    const targetCourse = opportunity.course.toLowerCase();
    const isTargetPG = targetCourse.includes('ma ') || targetCourse.includes('msc') || targetCourse.includes('master');
    const isTargetUG = targetCourse.includes('ba ') || targetCourse.includes('bsc') || targetCourse.includes('bachelor');

    const currentEd = state.currentEducation?.toLowerCase() || '';
    const currentField = state.currentField?.toLowerCase() || '';
    const isGraduate = currentEd.includes('graduate') || currentEd.includes('ba ') || currentEd.includes('bsc') || currentEd.includes('bcom') || currentEd.includes('btech');
    const is12th = currentEd.includes('12th') || currentEd.includes('inter');

    // 1. Level Compatibility (Impossible checks)
    if (isTargetPG && !isGraduate && currentEd) {
      compatibility = 'Impossible';
      compatibilityReasoning.push(`User education level (${state.currentEducation}) does not meet the minimum requirement for a Master's program.`);
      constraints.push('Requires a Bachelor\'s degree.');
      return { compatibility, compatibilityReasoning, constraints, recommendedSteps };
    }

    if (isTargetUG && isGraduate) {
      compatibility = 'Weak';
      compatibilityReasoning.push(`User is already a graduate. Applying for another UG program is possible but generally not recommended unless shifting fields entirely.`);
      recommendedSteps.push('Consider PG programs aligned with your career goals instead of another UG degree.');
      recommendedStepsHi.push('एक और यूजी डिग्री के बजाय अपने करियर के लक्ष्यों के अनुरूप पीजी कार्यक्रमों पर विचार करें।');
    }

    // 2. Domain Transition Logic
    if (isTargetPG && isGraduate) {
      if (targetCourse.includes('psychology')) {
        if (currentField.includes('psychology')) {
          compatibility = 'Strong';
          compatibilityReasoning.push('User already has a Psychology background, ensuring high compatibility.');
          recommendedSteps.push('Prepare for CUET PG (HUQP20) by revising core UG psychology concepts.');
          recommendedStepsHi.push('कोर यूजी मनोविज्ञान अवधारणाओं को दोहराकर सीयूईटी पीजी (HUQP20) की तैयारी करें।');
        } else if (currentField.includes('humanities') || currentField.includes('arts') || currentEd.includes('ba')) {
          compatibility = 'Moderate';
          compatibilityReasoning.push('Transitioning from Humanities to Psychology is highly feasible but requires interdisciplinary effort.');
          constraints.push('Some universities (like BHU) strictly require UG Psychology credits.');
          recommendedSteps.push('Target universities with flexible eligibility (like DU) and strengthen your psychology fundamentals before the exam.');
          recommendedStepsHi.push('लचीली पात्रता वाले विश्वविद्यालयों (जैसे डीयू) को लक्षित करें और परीक्षा से पहले अपने मनोविज्ञान के मूल सिद्धांतों को मजबूत करें।');
        } else if (currentField.includes('commerce') || currentEd.includes('bcom')) {
          compatibility = 'Weak';
          compatibilityReasoning.push('Commerce to Psychology is a difficult transition due to lack of foundational exposure.');
          constraints.push('Most central universities prefer a background in Arts or Sciences for Psychology.');
          recommendedSteps.push('Check eligibility criteria very carefully. Consider diploma courses before a full Master\'s if changing fields entirely.');
          recommendedStepsHi.push('पात्रता मानदंड बहुत ध्यान से जांचें। यदि पूरी तरह से क्षेत्र बदल रहे हैं तो पूर्ण मास्टर से पहले डिप्लोमा पाठ्यक्रमों पर विचार करें।');
        } else {
          compatibility = 'Uncertain';
          compatibilityReasoning.push(`Transition from ${state.currentField} to Psychology is uncertain. Depends heavily on specific university rules.`);
        }
      } else if (targetCourse.includes('social work')) {
        if (currentField.includes('humanities') || currentField.includes('sociology') || currentField.includes('social')) {
          compatibility = 'Strong';
          compatibilityReasoning.push('Humanities/Social Science background strongly aligns with Social Work (MSW).');
          recommendedSteps.push('Prepare for CUET PG (HUQP21) focusing on social awareness and logical reasoning.');
          recommendedStepsHi.push('सामाजिक जागरूकता और तार्किक तर्क पर ध्यान केंद्रित करते हुए सीयूईटी पीजी (HUQP21) की तैयारी करें।');
        } else {
          compatibility = 'Moderate';
          compatibilityReasoning.push('MSW is generally open to all graduates, making it a flexible transition.');
          recommendedSteps.push('Prepare for CUET PG (HUQP21) with a focus on general awareness.');
          recommendedStepsHi.push('सामान्य जागरूकता पर ध्यान केंद्रित करते हुए सीयूईटी पीजी (HUQP21) की तैयारी करें।');
        }
      } else if (targetCourse.includes('science') || targetCourse.includes('msc')) {
        if (currentField.includes('humanities') || currentField.includes('commerce') || currentEd.includes('ba') || currentEd.includes('bcom')) {
          compatibility = 'Weak';
          compatibilityReasoning.push('Transitioning from non-Science to MSc is generally not allowed by central universities.');
          constraints.push('Strictly requires a BSc background in the relevant domain.');
        }
      }
    }

    if (isTargetUG && is12th) {
      if (targetCourse.includes('humanities') || targetCourse.includes('arts')) {
        compatibility = 'Strong';
        compatibilityReasoning.push('BA Humanities is open to almost all 12th pass backgrounds.');
        recommendedSteps.push('Ensure you select your actual 12th class subjects in the CUET UG form.');
        recommendedStepsHi.push('सुनिश्चित करें कि आप सीयूईटी यूजी फॉर्म में अपने वास्तविक 12वीं कक्षा के विषयों का चयन करते हैं।');
      }
    }

    // Default fallback if logic didn't hit
    if (compatibility === 'Uncertain' && !compatibilityReasoning.length) {
      compatibilityReasoning.push('Insufficient specific data to evaluate this exact academic transition.');
      recommendedSteps.push('Carefully read the official admission brochure for specific prerequisites.');
      recommendedStepsHi.push('विशिष्ट पूर्वापेक्षाओं के लिए आधिकारिक प्रवेश विवरणिका को ध्यान से पढ़ें।');
    }

    return {
      compatibility,
      compatibilityReasoning,
      constraints,
      recommendedSteps,
      recommendedStepsHi
    };
  }
}
