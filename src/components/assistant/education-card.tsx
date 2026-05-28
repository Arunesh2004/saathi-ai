'use client';

import { motion } from 'framer-motion';
import { EducationOpportunity, TransitionResult, AcademicState } from '@/types/education';
import { ExternalLink, CheckCircle, GraduationCap, Building, FileText, TrendingUp, Info, AlertTriangle, ArrowRight } from 'lucide-react';

interface EducationCardProps {
  opportunity: EducationOpportunity & { transition?: TransitionResult };
  academicState?: AcademicState;
  isHi?: boolean;
}

export function EducationCard({ opportunity, academicState, isHi = false }: EducationCardProps) {
  const university = isHi && opportunity.universityHi ? opportunity.universityHi : opportunity.university;
  const course = isHi && opportunity.courseHi ? opportunity.courseHi : opportunity.course;
  const eligibility = isHi && opportunity.eligibilityHi ? opportunity.eligibilityHi : opportunity.eligibility;
  const pathwaySummary = isHi && opportunity.pathwaySummaryHi ? opportunity.pathwaySummaryHi : opportunity.pathwaySummary;
  const careerPaths = isHi && opportunity.careerPathsHi ? opportunity.careerPathsHi : opportunity.careerPaths;
  const transition = opportunity.transition;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-xl p-5 shadow-sm space-y-4 hover:border-emerald-500/50 transition-colors"
    >
      <div className="flex justify-between items-start gap-4">
        <div>
          {academicState?.currentEducation && academicState?.currentField && (
            <div className="flex items-center gap-2 mb-2 text-xs font-medium bg-zinc-800/80 w-fit px-2.5 py-1 rounded-full border border-zinc-700">
              <span className="text-zinc-400">{academicState.currentEducation} {academicState.currentField}</span>
              <ArrowRight className="w-3 h-3 text-zinc-500" />
              <span className="text-emerald-400">{course}</span>
            </div>
          )}
          {!academicState?.currentEducation && (
            <h4 className="font-semibold text-lg text-emerald-400">{course}</h4>
          )}
          <div className="flex items-center gap-1.5 text-zinc-400 text-sm mt-1">
            <Building className="w-4 h-4" />
            <span>{university}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
           {transition && (
             <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm ${
               transition.compatibility === 'Impossible' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
               transition.compatibility === 'Weak' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
               transition.compatibility === 'Moderate' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
               transition.compatibility === 'Strong' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
               'bg-zinc-500/20 text-zinc-400 border border-zinc-500/30'
             }`}>
               {isHi ? 'अनुकूलता: ' : 'Compatibility: '}{transition.compatibility}
             </span>
           )}
           <span className="px-2.5 py-1 bg-zinc-800/80 border border-zinc-700 rounded-md text-xs font-medium text-zinc-300 whitespace-nowrap">
             {opportunity.entranceExam}
           </span>
        </div>
      </div>

      {transition && transition.constraints.length > 0 && (
         <div className="bg-orange-500/10 rounded-lg p-3 mt-3 border border-orange-500/30 flex gap-3 items-start">
           <AlertTriangle className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
           <div>
              <span className="text-xs font-medium text-orange-400">{isHi ? 'महत्वपूर्ण बाधाएं: ' : 'Important Constraints: '}</span>
              <ul className="text-xs text-orange-200/80 list-disc list-inside mt-1 space-y-0.5">
                {transition.constraints.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
           </div>
         </div>
      )}

      {transition && (transition.recommendedSteps.length > 0 || (transition.recommendedStepsHi && transition.recommendedStepsHi.length > 0)) && (
         <div className="bg-emerald-500/10 rounded-lg p-3 mt-3 border border-emerald-500/30 flex gap-3 items-start">
           <TrendingUp className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
           <div>
              <span className="text-xs font-medium text-emerald-400">{isHi ? 'सुझाए गए अगले कदम: ' : 'Suggested Next Steps: '}</span>
              <ul className="text-xs text-emerald-200/80 list-disc list-inside mt-1 space-y-0.5">
                {(isHi && transition.recommendedStepsHi ? transition.recommendedStepsHi : transition.recommendedSteps).map((c, i) => <li key={i}>{c}</li>)}
              </ul>
           </div>
         </div>
      )}

      <div className="space-y-3 pt-2">
        <div>
          <h5 className="text-sm font-medium text-zinc-300 flex items-center gap-1.5 mb-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            {isHi ? 'पात्रता:' : 'Eligibility:'}
          </h5>
          <p className="text-sm text-zinc-400 leading-relaxed pl-5">
            {eligibility}
          </p>
        </div>

        <div>
          <h5 className="text-sm font-medium text-zinc-300 flex items-center gap-1.5 mb-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            {isHi ? 'प्रवेश मार्ग:' : 'Admission Pathway:'}
          </h5>
          <p className="text-sm text-zinc-400 leading-relaxed pl-5">
            {pathwaySummary}
          </p>
        </div>

        <div>
          <h5 className="text-sm font-medium text-zinc-300 flex items-center gap-1.5 mb-1.5">
            <GraduationCap className="w-4 h-4 text-emerald-500" />
            {isHi ? 'करियर पथ:' : 'Career Outcomes:'}
          </h5>
          <div className="flex flex-wrap gap-2 pl-5 mt-2">
            {careerPaths.map((path, idx) => (
              <span key={idx} className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-md border border-zinc-700/50">
                {path}
              </span>
            ))}
          </div>
        </div>
        
        {opportunity.recommendedBackgrounds && opportunity.recommendedBackgrounds.length > 0 && (
           <div className="bg-zinc-800/40 rounded-lg p-3 mt-3 border border-zinc-700/50 flex gap-3 items-start">
             <Info className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
             <div>
                <span className="text-xs font-medium text-emerald-400">{isHi ? 'अनुशंसित पृष्ठभूमि: ' : 'Recommended Backgrounds: '}</span>
                <span className="text-xs text-zinc-400">{opportunity.recommendedBackgrounds.join(', ')}</span>
             </div>
           </div>
        )}
      </div>

      {opportunity.officialSource && (
        <div className="pt-4 mt-4 border-t border-zinc-800/80 flex justify-between items-center">
          <a
            href={opportunity.officialSource}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            {isHi ? 'आधिकारिक वेबसाइट देखें' : 'View Official Website'}
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>
        </div>
      )}
    </motion.div>
  );
}
