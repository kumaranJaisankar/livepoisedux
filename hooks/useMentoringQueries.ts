/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { mentoringService } from "@/axios/mentoring-service";
import type {
  CreateMentoringRequestDto,
  MentoringConnectionDto,
  MentoringRequestResponseDto,
} from "@/types/mentoring";

// Query Keys
export const mentoringKeys = {
  all: ["mentoring"] as const,
  requests: () => [...mentoringKeys.all, "requests"] as const,
  menteeRequests: () => [...mentoringKeys.requests(), "mentee"] as const,
  mentorRequests: () => [...mentoringKeys.requests(), "mentor"] as const,
  mentorRequestsByStatus: (status: string) =>
    [...mentoringKeys.requests(), "mentor", status] as const,
  connections: () => [...mentoringKeys.all, "connections"] as const,
  menteeConnection: () => [...mentoringKeys.connections(), "mentee"] as const,
  mentorConnections: () => [...mentoringKeys.connections(), "mentor"] as const,
};

// Queries
export const useMenteeRequests = () =>
  useQuery<MentoringRequestResponseDto[]>({
    queryKey: mentoringKeys.menteeRequests(),
    queryFn: mentoringService.getMyRequestsAsMentee,
  });

export const useMentorAllRequests = () =>
  useQuery<MentoringRequestResponseDto[]>({
    queryKey: mentoringKeys.mentorRequests(),
    queryFn: mentoringService.getPendingRequestsAsMentor,
    staleTime: 0, // Always refetch when this hook is called
  });

export const useMentorPendingRequests = () =>
  useQuery<MentoringRequestResponseDto[]>({
    queryKey: mentoringKeys.mentorRequests(),
    queryFn: mentoringService.getPendingRequestsAsMentor,
    staleTime: 0, // Always refetch to ensure fresh data
  });

export const useMenteeConnection = () =>
  useQuery<MentoringConnectionDto | null>({
    queryKey: mentoringKeys.menteeConnection(),
    queryFn: mentoringService.getMyConnectionAsMentee,
  });

export const useMentorConnections = () =>
  useQuery<MentoringConnectionDto[]>({
    queryKey: mentoringKeys.mentorConnections(),
    queryFn: mentoringService.getMyConnectionsAsMentor,
  });

// Mutations with toasts
export const useCreateMentoringRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMentoringRequestDto) =>
      mentoringService.createRequest(payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: mentoringKeys.menteeRequests() });
      toast.success("Mentoring request sent", {
        description: `Request to ${data.mentorUsername} is now ${data.status}.`,
        position: "top-right",
      });
    },
    onError: (error: unknown) => {
      const message = (error as any)?.message || "Failed to send request";
      toast.error("Could not send mentoring request", {
        description: message,
        position: "top-right",
      });
    },
  });
};

export const useAcceptMentoringRequest = (username?: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => {
      console.log("🔄 Accepting mentoring request ID:", id);
      return mentoringService.acceptRequest(id);
    },
    onSuccess: (data) => {
      console.log("✅ Accept success:", data);
      qc.invalidateQueries({ queryKey: mentoringKeys.mentorRequests() });
      qc.invalidateQueries({ queryKey: mentoringKeys.menteeRequests() });
      qc.invalidateQueries({ queryKey: mentoringKeys.menteeConnection() });
      qc.invalidateQueries({ queryKey: mentoringKeys.mentorConnections() });
      if (username) {
        qc.invalidateQueries({ queryKey: ["userprofile", username] });
      }
      toast.success("Request accepted", {
        description: `${data.menteeUsername} is now connected to ${data.mentorUsername}.`,
        position: "top-right",
        duration: 5000,
      });
    },
    onError: (error: unknown) => {
      console.error("❌ Accept error:", error);
      const message = (error as any)?.message || "Failed to accept request";
      toast.error("Could not accept request", {
        description: message,
        position: "top-right",
        duration: 5000,
      });
    },
  });
};

export const useRejectMentoringRequest = (username?: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => {
      console.log("🔄 Rejecting mentoring request ID:", id);
      return mentoringService.rejectRequest(id);
    },
    onSuccess: (data) => {
      console.log("✅ Reject success:", data);
      qc.invalidateQueries({ queryKey: mentoringKeys.mentorRequests() });
      qc.invalidateQueries({ queryKey: mentoringKeys.menteeRequests() });
      if (username) {
        qc.invalidateQueries({ queryKey: ["userprofile", username] });
      }
      toast.success("Request rejected", {
        description: `You rejected ${data.menteeUsername}'s request.`,
        position: "top-right",
      });
    },
    onError: (error: unknown) => {
      console.error("❌ Reject error:", error);
      const message = (error as any)?.message || "Failed to reject request";
      toast.error("Could not reject request", {
        description: message,
        position: "top-right",
      });
    },
  });
};
