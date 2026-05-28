import { EducationEvaluation } from '@/types/education';
import { ExtractedIntent } from '../ai/intent.service';
import { educationDataset } from '@/lib/datasets/education';
import { TransitionCompatibilityEngine } from '@/lib/datasets/transitions';

export class EducationIntelligenceService {
  /**
   * Orchestrates the Education Intelligence logic.
   * Returns a structured evaluation including filtered opportunities and intelligent pathway reasoning.
   */
  static evaluatePathway(intent: ExtractedIntent): EducationEvaluation {
    const pathwayReasoning: string[] = [];
    let guidanceText = '';
    let guidanceTextHi = '';

    const academicState = intent.academicState;
    if (!academicState) {
      // Fallback if no academic state was extracted (should not happen with new prompt, but just in case)
      return {
        opportunities: educationDataset,
        pathwayReasoning: ['No academic state detected.'],
        guidanceText: "I need to know a bit more about your current education level to give you accurate pathway advice.",
        guidanceTextHi: "आपको सटीक मार्ग सलाह देने के लिए मुझे आपके वर्तमान शिक्षा स्तर के बारे में थोड़ा और जानना होगा।"
      };
    }

    pathwayReasoning.push(`Extracted State: ${academicState.currentEducation} ${academicState.currentField} -> ${academicState.targetEducation} ${academicState.targetField}`);

    // Map opportunities and evaluate transition compatibility
    const evaluatedOpportunities = educationDataset.map(opp => {
      const transition = TransitionCompatibilityEngine.evaluate(academicState, opp);
      return { ...opp, transition };
    });

    // Filter out 'Impossible' transitions and sort by compatibility
    const compatibilityScore = { 'Strong': 4, 'Moderate': 3, 'Uncertain': 2, 'Weak': 1, 'Impossible': 0 };
    
    const matches = evaluatedOpportunities
      .filter(opp => opp.transition.compatibility !== 'Impossible')
      .sort((a, b) => compatibilityScore[b.transition.compatibility] - compatibilityScore[a.transition.compatibility]);

    if (matches.length > 0) {
      const topMatch = matches[0];
      pathwayReasoning.push(`Top match is ${topMatch.course} at ${topMatch.university} (${topMatch.transition.compatibility})`);
      
      const constraintsText = topMatch.transition.constraints.length > 0 ? ` However: ${topMatch.transition.constraints.join(' ')}` : '';
      
      if (topMatch.transition.compatibility === 'Strong') {
        guidanceText = `Since you completed ${academicState.currentField || academicState.currentEducation}, you have a strong pathway to pursue ${topMatch.course} through ${topMatch.entranceExam}.` + constraintsText;
        guidanceTextHi = `चूंकि आपने ${academicState.currentField || academicState.currentEducation} पूरा कर लिया है, इसलिए आपके पास ${topMatch.entranceExam} के माध्यम से ${topMatch.course} को आगे बढ़ाने का एक मजबूत मार्ग है।`;
      } else if (topMatch.transition.compatibility === 'Moderate') {
        guidanceText = `Transitioning from ${academicState.currentField || academicState.currentEducation} to ${topMatch.course} is possible through ${topMatch.entranceExam}.${constraintsText} A good strategy is to ${topMatch.transition.recommendedSteps.join(' ')}`;
        guidanceTextHi = `${academicState.currentField || academicState.currentEducation} से ${topMatch.course} में जाना ${topMatch.entranceExam} के माध्यम से संभव है। एक अच्छी रणनीति यह है कि ${topMatch.transition.recommendedStepsHi?.join(' ')}`;
      } else {
        guidanceText = `This pathway is technically possible but challenging.${constraintsText} ${topMatch.transition.recommendedSteps.join(' ')}`;
        guidanceTextHi = `यह मार्ग तकनीकी रूप से संभव है लेकिन चुनौतीपूर्ण है। ${topMatch.transition.recommendedStepsHi?.join(' ')}`;
      }
    } else {
      pathwayReasoning.push('No compatible pathways found.');
      guidanceText = `Based on your current background in ${academicState.currentField || academicState.currentEducation}, transitioning to ${academicState.targetField || academicState.targetEducation} is highly constrained or not supported in central universities.`;
      guidanceTextHi = `आपकी वर्तमान पृष्ठभूमि के आधार पर, केंद्रीय विश्वविद्यालयों में यह परिवर्तन अत्यधिक विवश या समर्थित नहीं है।`;
    }

    return {
      academicState,
      opportunities: matches,
      pathwayReasoning,
      guidanceText,
      guidanceTextHi
    };
  }
}
