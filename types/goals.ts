/* eslint-disable @typescript-eslint/no-explicit-any */
// Goal Status Types
export type GoalStatus = "ACTIVE" | "COMPLETED" | "INACTIVE" | "PENDING";
export type MilestoneStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";
export type AchievementStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

// Milestone Types
export interface Milestone {
  id?: number;
  title: string;
  description: string;
  completed?: boolean;
  completionDate: string; // YYYY-MM-DD format
  status: MilestoneStatus;
}

export interface MilestoneCreateRequest extends Omit<Milestone, "id"> {
  title: string;
  description: string;
  completionDate: string;
  completed?: boolean;
  status: MilestoneStatus;
}

export interface MilestoneUpdateRequest extends Milestone {
  id: number;
}

// Achievement Types
export interface Achievement {
  id?: any;
  badgeName?: string;
  awardedAt?: any;
}

// Goal Types
export interface Goal {
  id: number;
  username: string;
  title: string;
  description: string;
  status: GoalStatus;
  startDate: string; // YYYY-MM-DD format
  endDate: string; // YYYY-MM-DD format
  milestones: Milestone[];
  achievements: Achievement[];
}

export interface GoalCreateRequest {
  username: string;
  title: string;
  description: string;
  status: GoalStatus;
  startDate: string; // YYYY-MM-DD format
  endDate: string; // YYYY-MM-DD format
  milestones?: MilestoneCreateRequest[];
}

export interface GoalUpdateRequest {
  username: string;
  title: string;
  description: string;
  status: GoalStatus;
  startDate: string; // YYYY-MM-DD format
  endDate: string; // YYYY-MM-DD format
  milestones?: (MilestoneCreateRequest | MilestoneUpdateRequest)[];
}

// Response Types
export interface CompleteGoalResponse {
  message: string;
}

export interface DeleteResponse {
  message: string;
}

export interface GoalFormData {
  title: string;
  description: string;
  status: GoalStatus;
  startDate: string;
  endDate: string;
  milestones?: MilestoneCreateRequest[];
}
