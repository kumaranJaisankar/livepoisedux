/* eslint-disable @typescript-eslint/no-explicit-any */
import { springApiInstance as api } from "./api-instance";
import {
  Goal,
  GoalCreateRequest,
  GoalUpdateRequest,
  CompleteGoalResponse,
  DeleteResponse,
  Milestone,
} from "@/types/goals";

/**
 * Get all goals for a specific mentee
 * @param username - The username of the mentee
 * @returns Promise<Goal[]> - Array of goals with milestones and achievements
 */
export const getGoalsByMentee = async (username: string): Promise<Goal[]> => {
  try {
    const res = await api.get<Goal[]>(`/api/goals/mentee/${username}`);
    return res.data;
  } catch (error: any) {
    console.error(
      "Error fetching goals for mentee:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

/**
 * Create a new goal with optional milestones
 * @param goalData - Goal creation data including milestones
 * @returns Promise<Goal> - Created goal with generated IDs
 */
export const createGoal = async (
  goalData: GoalCreateRequest
): Promise<Goal> => {
  try {
    const res = await api.post<Goal>("/api/goals", goalData, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: any) {
    console.error(
      "Error creating goal:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

/**
 * Update an existing goal
 * Include milestone IDs for existing milestones, omit IDs for new milestones
 * @param goalId - The ID of the goal to update
 * @param updateData - Updated goal data
 * @returns Promise<Goal> - Updated goal
 */
export const updateGoal = async (
  goalId: number,
  updateData: GoalUpdateRequest
): Promise<Goal> => {
  try {
    const res = await api.patch<Goal>(`/api/goals/${goalId}`, updateData, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (error: any) {
    console.error(
      "Error updating goal:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

/**
 * Mark a milestone as completed
 * @param milestoneId - The ID of the milestone to complete
 * @param username - The username of the user completing the milestone
 * @param milestoneDto - The milestone data to update
 * @returns Promise<CompleteGoalResponse> - Success message
 */
export const markGoalCompleted = async (
  milestoneId: number,
  username: string,
  milestoneDto?: any
): Promise<Milestone> => {
  try {
    const res = await api.patch<Milestone>(
      `/api/goals/milestone/${milestoneId}?username=${username}`,
      milestoneDto || { username },
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return res.data;
  } catch (error: any) {
    console.error(
      "Error marking milestone as completed:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

/**
 * Delete a goal by ID
 * @param goalId - The ID of the goal to delete
 * @returns Promise<DeleteResponse> - Success message
 */
export const deleteGoal = async (goalId: number): Promise<DeleteResponse> => {
  try {
    const res = await api.delete<DeleteResponse>(`/api/goals/${goalId}`);
    return res.data;
  } catch (error: any) {
    console.error(
      "Error deleting goal:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

/**
 * Delete a milestone by ID
 * @param milestoneId - The ID of the milestone to delete
 * @returns Promise<DeleteResponse> - Success message
 */
export const deleteMilestone = async (
  milestoneId: number
): Promise<DeleteResponse> => {
  try {
    const res = await api.delete<DeleteResponse>(
      `/api/goals/milestone/${milestoneId}`
    );
    return res.data;
  } catch (error: any) {
    console.error(
      "Error deleting milestone:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

/**
 * Delete an achievement by ID
 * @param achievementId - The ID of the achievement to delete
 * @returns Promise<DeleteResponse> - Success message
 */
export const deleteAchievement = async (
  achievementId: number
): Promise<DeleteResponse> => {
  try {
    const res = await api.delete<DeleteResponse>(
      `/api/goals/achievement/${achievementId}`
    );
    return res.data;
  } catch (error: any) {
    console.error(
      "Error deleting achievement:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

// Utility function to validate date format (YYYY-MM-DD)
export const isValidDateFormat = (dateString: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

// Utility function to format date to YYYY-MM-DD
export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
