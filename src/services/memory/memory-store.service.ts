import fs from 'fs';
import path from 'path';
import { GuidanceProfile } from './guidance-memory.service';

export class MemoryStoreService {
  private static readonly STORE_DIR = path.join(process.cwd(), '.saathi-memory');

  private static ensureDir() {
    if (!fs.existsSync(this.STORE_DIR)) {
      fs.mkdirSync(this.STORE_DIR, { recursive: true });
    }
  }

  private static getFilePath(sessionId: string): string {
    // Sanitize sessionId to prevent directory traversal
    const safeId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '');
    return path.join(this.STORE_DIR, `${safeId}.json`);
  }

  static async getProfile(sessionId: string): Promise<GuidanceProfile> {
    this.ensureDir();
    const filePath = this.getFilePath(sessionId);
    
    if (fs.existsSync(filePath)) {
      try {
        const data = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(data) as GuidanceProfile;
      } catch (error) {
        console.error(`[MemoryStore] Failed to read memory for ${sessionId}`, error);
      }
    }

    // Return empty default profile
    return {
      id: sessionId,
      activeGoals: [],
      abandonedGoals: [],
      deferredGoals: [],
      completedGoals: [],
      unresolvedBlockers: [],
      preferences: {},
      educationalJourney: {},
      strategicNotes: [],
      completedMilestones: [],
      actionHistory: [],
      activeConflicts: [],
      consistencySignals: [],
      hesitationPatterns: [],
      burnoutIndicators: [],
      motivationConfidence: {},
      decisionLoops: [],
      abandonedActionChains: [],
      lastUpdated: Date.now()
    };
  }

  static async saveProfile(profile: GuidanceProfile): Promise<void> {
    this.ensureDir();
    const filePath = this.getFilePath(profile.id);
    
    try {
      fs.writeFileSync(filePath, JSON.stringify(profile, null, 2), 'utf-8');
    } catch (error) {
      console.error(`[MemoryStore] Failed to save memory for ${profile.id}`, error);
    }
  }
}
