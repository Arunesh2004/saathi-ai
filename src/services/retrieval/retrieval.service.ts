import { Scheme, schemesDataset } from '@/lib/datasets/schemes';
import { EligibilityService, UserProfile, EligibilityResult } from '../eligibility/eligibility.service';

export interface RetrievalResult {
  scheme: Scheme;
  relevanceScore: number;
  eligibility?: EligibilityResult;
}

const escapeRegExp = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

export class RetrievalService {
  /**
   * Simulated Semantic Vector Search (pgvector abstraction)
   * This function exactly mirrors the expected RPC interface for Supabase `match_schemes` migration in Phase 12B.
   */
  static async searchSchemes(query: string, profile?: UserProfile, limit: number = 3): Promise<RetrievalResult[]> {
    const normalizedQuery = query.toLowerCase().trim();
    const queryTokens = normalizedQuery.split(/[\s,.]+/).filter(t => t.length > 2);
    
    // 1. Semantic Synonym Expansion (Simulated Embeddings)
    const synonymMap: Record<string, string[]> = {
      'poor': ['financial aid', 'subsidy', 'bpl', 'income'],
      'study': ['scholarship', 'education', 'school', 'college', 'tuition'],
      'accident': ['disability', 'handicap', 'health'],
      'madad': ['financial aid', 'subsidy', 'support'],
      'business': ['entrepreneurship', 'startup', 'loan']
    };

    const expandedTokens = new Set<string>(queryTokens);
    queryTokens.forEach(token => {
      if (synonymMap[token]) {
        synonymMap[token].forEach(syn => expandedTokens.add(syn));
      }
    });
    const finalTokens = Array.from(expandedTokens);

    // 2. Token Weighting (Simulated Attention)
    const highWeightTokens = ['disability', 'scholarship', 'pension', 'income', 'education', 'loan', 'health', 'subsidy', 'bpl', 'aids'];
    const lowWeightTokens = ['scheme', 'help', 'support', 'need', 'want', 'program', 'provide'];

    const getTokenWeight = (token: string) => {
      if (highWeightTokens.includes(token)) return 3.0;
      if (lowWeightTokens.includes(token)) return 0.2; 
      return 1.0;
    };

    // Calculate relevance for each scheme
    const scoredSchemes: RetrievalResult[] = schemesDataset.map(scheme => {
      let vectorScore = 0;
      const titleLower = scheme.title.toLowerCase();
      const descLower = scheme.description.toLowerCase();
      const categoryLower = scheme.category.toLowerCase();
      
      // Semantic Matching
      scheme.tags.forEach(tag => {
        const tagLower = tag.toLowerCase();
        try {
          const safeTag = escapeRegExp(tagLower);
          const tagRegex = new RegExp(`\\b${safeTag}\\b`, 'i');
          if (tagRegex.test(normalizedQuery)) {
            vectorScore += 25 * getTokenWeight(tagLower);
          } else {
            finalTokens.forEach(token => {
              if (tagLower.includes(token)) vectorScore += 10 * getTokenWeight(token);
            });
          }
        } catch (error) {
          console.warn('[RetrievalService] Tag evaluation failed:', { tag: tagLower, stage: 'regex-evaluation', error });
          if (normalizedQuery.includes(tagLower)) {
             vectorScore += 15 * getTokenWeight(tagLower);
          }
        }
      });

      finalTokens.forEach(token => {
        const weight = getTokenWeight(token);
        try {
          const safeToken = escapeRegExp(token);
          const tokenRegex = new RegExp(`\\b${safeToken}\\b`, 'i');
          if (tokenRegex.test(titleLower)) vectorScore += 15 * weight;
          if (tokenRegex.test(descLower)) vectorScore += 5 * weight;
        } catch (error) {
          console.warn('[RetrievalService] Token evaluation failed:', { token, stage: 'regex-evaluation', error });
          if (titleLower.includes(token.toLowerCase())) vectorScore += 8 * weight;
          if (descLower.includes(token.toLowerCase())) vectorScore += 2 * weight;
        }
      });

      try {
        const safeCategory = escapeRegExp(categoryLower);
        const categoryRegex = new RegExp(`\\b${safeCategory}\\b`, 'i');
        if (categoryRegex.test(normalizedQuery)) vectorScore += 20 * getTokenWeight(categoryLower);
      } catch (error) {
        console.warn('[RetrievalService] Category evaluation failed:', { category: categoryLower, stage: 'regex-evaluation', error });
        if (normalizedQuery.includes(categoryLower)) vectorScore += 10 * getTokenWeight(categoryLower);
      }

      // Deterministic Eligibility Grounding
      let eligibility: EligibilityResult | undefined = undefined;
      
      if (profile) {
        eligibility = EligibilityService.evaluate(profile, scheme);
        
        // Eligibility-weighted ranking
        const eligibilityScore = eligibility.confidence * 100;
        vectorScore += eligibilityScore * 1.5; 

        if (eligibility.state === 'Eligible') {
          vectorScore += 100;
        } else if (eligibility.state === 'Likely Eligible') {
          vectorScore += 50;
        } else if (eligibility.state === 'Needs Verification') {
          vectorScore += 30; 
        } else {
          if (eligibility.scorePercentage < 20) {
             vectorScore -= 50; 
          }
        }
      }

      return { scheme, relevanceScore: vectorScore, eligibility };
    });

    // Dynamic Domain Prioritization for students/youth
    const getDomainPriority = (category: string) => {
      const cat = category.toLowerCase();
      if (cat.includes('scholarship')) return 50;
      if (cat.includes('education')) return 40;
      if (cat.includes('skill')) return 30;
      if (cat.includes('pension')) return -20; // Pension last for students
      return 0;
    };

    if (profile && (profile.education || (profile.age && profile.age < 25))) {
      scoredSchemes.forEach(s => {
        s.relevanceScore += getDomainPriority(s.scheme.category);
      });
    }

    const MIN_CONFIDENCE_THRESHOLD = 30;

    const sortedSchemes = scoredSchemes
      .filter(s => s.relevanceScore >= MIN_CONFIDENCE_THRESHOLD)
      .sort((a, b) => b.relevanceScore - a.relevanceScore);

    // Duplicate Opportunity Suppression
    const uniqueSchemes: RetrievalResult[] = [];
    const seenTitles = new Set<string>();

    for (const item of sortedSchemes) {
      // Prevent exact title duplicates
      if (seenTitles.has(item.scheme.title)) continue;
      
      // Prevent category flooding (max 2 per category)
      const categoryCount = uniqueSchemes.filter(u => u.scheme.category === item.scheme.category).length;
      if (categoryCount >= 2) continue;

      seenTitles.add(item.scheme.title);
      uniqueSchemes.push(item);

      if (uniqueSchemes.length >= limit) break;
    }

    return uniqueSchemes;
  }

  static async getSchemeById(id: string): Promise<Scheme | undefined> {
    return schemesDataset.find(s => s.id === id);
  }
}
