/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getGoalsByMentee,
  createGoal,
  updateGoal,
  markGoalCompleted,
  deleteGoal,
  deleteMilestone,
  deleteAchievement,
} from "@/axios/goal-service";
import {
  Goal,
  GoalCreateRequest,
  GoalUpdateRequest,
  Milestone,
} from "@/types/goals";
import { toast } from "sonner";

// Query Keys
export const goalKeys = {
  all: ["goals"] as const,
  lists: () => [...goalKeys.all, "list"] as const,
  list: (username: string) => [...goalKeys.lists(), username] as const,
  details: () => [...goalKeys.all, "detail"] as const,
  detail: (id: number) => [...goalKeys.details(), id] as const,
};

/**
 * Hook to fetch all goals for a mentee
 */
export const useGoals = (username?: string) => {
  return useQuery({
    queryKey: goalKeys.list(username || ""),
    queryFn: () => {
      if (!username) throw new Error("Username is required");
      return getGoalsByMentee(username);
    },
    enabled: !!username,
  });
};

/**
 * Hook to create a new goal
 */
export const useCreateGoal = (username?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: GoalCreateRequest) => createGoal(data),
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: goalKeys.list(username) });
      }
    },
  });
};

/**
 * Hook to update a goal
 */
export const useUpdateGoal = (username?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      goalId,
      data,
    }: {
      goalId: number;
      data: GoalUpdateRequest;
    }) => updateGoal(goalId, data),
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: goalKeys.list(username) });
      }
    },
  });
};

/**
 * Hook to mark a milestone as completed
 */
export const useCompleteGoal = (username?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      milestoneId,
      milestoneDto,
    }: {
      milestoneId: number;
      milestoneDto?: Milestone;
    }) => markGoalCompleted(milestoneId, username!, milestoneDto),
    onSuccess: (data: Milestone) => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: goalKeys.list(username) });
      }
      toast.success("Milestone completed", {
        description: `Congratulations on completing ${data.title}! 🎉`,
        position: "top-right",
      });
    },
    onError: (error: Error) => {
      toast.error("Failed to complete milestone", {
        description: error?.message || "Something went wrong",
        position: "top-right",
      });
    },
  });
};

/**
 * Hook to delete a goal
 */
export const useDeleteGoal = (username?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (goalId: number) => deleteGoal(goalId),
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: goalKeys.list(username) });
      }
    },
  });
};

/**
 * Hook to delete a milestone
 */
export const useDeleteMilestone = (username?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (milestoneId: number) => deleteMilestone(milestoneId),
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: goalKeys.list(username) });
      }
    },
  });
};

/**
 * Hook to delete an achievement
 */
export const useDeleteAchievement = (username?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (achievementId: number) => deleteAchievement(achievementId),
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: goalKeys.list(username) });
      }
    },
  });
};
