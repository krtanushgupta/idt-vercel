export type SkillImportance = 'essential' | 'high_growth' | 'emerging' | 'specialized';

export interface SkillResource {
  type: 'documentation' | 'course' | 'project' | 'certification';
  title: string;
  provider: string;
  url: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  marketDemand: number; // 0 to 100
  personalProficiency: number; // 0 to 100
  importance: SkillImportance;
  growthYoY: string; // e.g. "+38%"
  medianSalaryImpact: string; // e.g. "+$26,000"
  description: string;
  recommendedLearningWeeks: number;
  resources: SkillResource[];
  isCustom?: boolean;
}

export interface RoleTrack {
  id: string;
  title: string;
  category: string;
  description: string;
  marketDemandIndex: number; // 0-100
  averageSalary: string;
  annualOpenings: string;
  skills: SkillItem[];
}

export interface SkillGapMetric {
  skill: SkillItem;
  gapDelta: number; // marketDemand - personalProficiency
  gapPercentage: number;
  urgency: 'critical' | 'moderate' | 'aligned' | 'surplus';
  priorityRank: number;
}

export interface GapAnalysisResult {
  roleId: string;
  roleTitle: string;
  overallReadiness: number; // 0 to 100%
  averageMarketDemand: number;
  averageProficiency: number;
  criticalGapsCount: number;
  moderateGapsCount: number;
  alignedCount: number;
  items: SkillGapMetric[];
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  skillId: string;
  skillName: string;
  deliverable: string;
  estimatedHours: number;
  resources: SkillResource[];
  isCompleted: boolean;
}

export interface RoadmapPhase {
  phaseIndex: number;
  title: string;
  durationWeeks: string;
  focus: string;
  milestones: RoadmapMilestone[];
  capstoneProject: {
    title: string;
    description: string;
    architectureOverview: string;
    keyDeliverables: string[];
  };
}

export interface PersonalizedRoadmap {
  id: string;
  roleTitle: string;
  roleId: string;
  createdAt: string;
  updatedAt: string;
  summary: string;
  readinessBefore: number;
  estimatedTotalWeeks: number;
  phases: RoadmapPhase[];
  completedMilestoneIds: string[];
}

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  target_role: string | null;
  experience_level: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MarketTrendInsight {
  technology: string;
  category: string;
  growthRate: number; // percentage
  hiringVelocity: 'High' | 'Very High' | 'Rapidly Accelerating';
  enterpriseAdoption: number; // 0-100%
  salaryPremium: string;
  status: 'Rising' | 'Core Standard' | 'Emerging Frontier';
  summary: string;
}

// AI-Powered Skill Gap Analysis Models
export interface AIGapAnalysisRequest {
  roleId: string;
  roleTitle: string;
  category: string;
  skills: Array<{
    id: string;
    name: string;
    category: string;
    marketDemand: number;
    personalProficiency: number;
    importance: string;
    growthYoY: string;
  }>;
  experienceLevel?: string;
}

export interface AIStrongSkill {
  skillName: string;
  currentProficiency: number;
  rationale: string;
}

export interface AICriticalGap {
  skillName: string;
  marketDemand: number;
  currentProficiency: number;
  gapPercentage: number;
  importanceToRole: string;
  businessImpact: string;
}

export interface AIPriorityItem {
  skillName: string;
  priorityRank: number;
  urgencyReason: string;
  suggestedFocusHours: number;
}

export interface AIWeekPlan {
  weekNumber: number;
  weekTitle: string;
  focusSkills: string[];
  learningObjectives: string[];
  estimatedWeeklyHours: number;
  actionSteps: string[];
}

export interface AIPracticeProject {
  projectTitle: string;
  targetSkills: string[];
  problemStatement: string;
  architectureOutline: string;
  evidenceOfCompetency: string;
}

export interface AIGapAnalysisResult {
  strongestSkills: AIStrongSkill[];
  criticalGaps: AICriticalGap[];
  priorityOrder: AIPriorityItem[];
  weekByWeekPlan: AIWeekPlan[];
  practiceProjects: AIPracticeProject[];
  strategicSummary: string;
  generatedAt: string;
  modelUsed: string;
}
