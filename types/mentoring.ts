// Mentoring Module Types

export type MentoringRequestStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELED";

export interface CreateMentoringRequestDto {
  mentorUsername: string;
}

export interface MentoringRequestResponseDto {
  id: number;
  menteeUsername: string;
  mentorUsername: string;
  imageUrl?: string;
  status: MentoringRequestStatus;
  createdAt: string; // ISO datetime
  respondedAt: string | null; // ISO datetime or null
}

export interface MentoringConnectionDto {
  id: number;
  menteeUsername: string;
  mentorUsername: string;
  imageUrl?: string;
  connectedAt: string; // ISO datetime
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}
