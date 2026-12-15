export interface Match {
  id: number;
  matchedUserId: number;
  score?: number;
  status: string;
  compatibilityResult?: CompatibilityResult;
  createdAt: Date;
}

export interface Interaction {
  id: number;
  fromUserId: number;
  toUserId: number;
  type: InteractionType;
  createdAt: Date;
}

export type InteractionType = 'LIKE' | 'SUPER_LIKE' | 'DISLIKE' | 'BLOCK' | 'REPORT' | 'PROFILE_VIEW';

export interface CompatibilityResult {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
}
