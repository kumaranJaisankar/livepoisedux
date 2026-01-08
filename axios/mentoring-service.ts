/* eslint-disable @typescript-eslint/no-explicit-any */
import { springApiInstance as api } from "./api-instance";
import type {
  CreateMentoringRequestDto,
  MentoringConnectionDto,
  MentoringRequestResponseDto,
} from "@/types/mentoring";

// Note: Other services in this repo call paths like '/profile', implying
// baseURL likely already contains '/api'. Therefore we use '/mentoring/...'.
const BASE = "/api/mentoring";

export const mentoringService = {
  // 1. Create Mentoring Request (MENTEE)
  createRequest: async (
    payload: CreateMentoringRequestDto
  ): Promise<MentoringRequestResponseDto> => {
    try {
      const res = await api.post<MentoringRequestResponseDto>(
        `${BASE}/requests`,
        payload
      );
      return res.data;
    } catch (error: any) {
      console.error(
        "Error creating mentoring request:",
        error?.response?.data || error?.message
      );
      throw error?.response?.data || error;
    }
  },

  // 2. Get My Requests (as Mentee)
  getMyRequestsAsMentee: async (): Promise<MentoringRequestResponseDto[]> => {
    try {
      const res = await api.get<MentoringRequestResponseDto[]>(
        `${BASE}/requests/me/mentee`
      );
      return res.data;
    } catch (error: any) {
      console.error(
        "Error fetching mentee requests:",
        error?.response?.data || error?.message
      );
      throw error?.response?.data || error;
    }
  },

  // 3. Get Pending Requests (as Mentor)
  getPendingRequestsAsMentor: async (): Promise<
    MentoringRequestResponseDto[]
  > => {
    try {
      const res = await api.get<MentoringRequestResponseDto[]>(
        `${BASE}/requests/me/mentor`
      );
      return res.data;
    } catch (error: any) {
      console.error(
        "Error fetching mentor pending requests:",
        error?.response?.data || error?.message
      );
      throw error?.response?.data || error;
    }
  },

  // 4. Accept Mentoring Request (MENTOR)
  acceptRequest: async (id: number): Promise<MentoringRequestResponseDto> => {
    try {
      console.log(`📤 Sending POST request to ${BASE}/requests/${id}/accept`);
      const res = await api.post<MentoringRequestResponseDto>(
        `${BASE}/requests/${id}/accept`
      );
      console.log("📥 Accept response:", res.data);
      return res.data;
    } catch (error: any) {
      console.error(
        `❌ Error accepting mentoring request ${id}:`,
        error?.response?.data || error?.message
      );
      throw error?.response?.data || error;
    }
  },

  // 5. Reject Mentoring Request (MENTOR)
  rejectRequest: async (id: number): Promise<MentoringRequestResponseDto> => {
    try {
      console.log(`📤 Sending POST request to ${BASE}/requests/${id}/reject`);
      const res = await api.post<MentoringRequestResponseDto>(
        `${BASE}/requests/${id}/reject`
      );
      console.log("📥 Reject response:", res.data);
      return res.data;
    } catch (error: any) {
      console.error(
        `❌ Error rejecting mentoring request ${id}:`,
        error?.response?.data || error?.message
      );
      throw error?.response?.data || error;
    }
  },

  // 6. Get My Connection (as Mentee)
  getMyConnectionAsMentee: async (): Promise<MentoringConnectionDto | null> => {
    try {
      const res = await api.get<MentoringConnectionDto>(
        `${BASE}/connections/me/mentee`
      );
      // Handle 204 No Content
      if (res.status === 204) return null;
      return res.data ?? null;
    } catch (error: any) {
      // Some servers return 204 without data, axios may still resolve; if it throws, map 204
      if (error?.response?.status === 204) return null;
      console.error(
        "Error fetching mentee connection:",
        error?.response?.data || error?.message
      );
      throw error?.response?.data || error;
    }
  },

  // 7. Get My Connections (as Mentor)
  getMyConnectionsAsMentor: async (): Promise<MentoringConnectionDto[]> => {
    try {
      const res = await api.get<MentoringConnectionDto[]>(
        `${BASE}/connections/me/mentor`
      );
      return res.data;
    } catch (error: any) {
      console.error(
        "Error fetching mentor connections:",
        error?.response?.data || error?.message
      );
      throw error?.response?.data || error;
    }
  },
};
