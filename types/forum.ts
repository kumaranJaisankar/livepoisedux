// User info for created_by
export interface User {
  user_id: string | number;
  name: string;
  role: string; // e.g., "Mentor", "admin", "mentor"
}

// POST /communities request body
export interface CreateCommunityRequest {
  name: string;
  description: string;
  tags: string[];
  created_by: User;
}

// POST /communities response
export interface CreateCommunityResponse {
  _id: string;
  updated_at: string; // ISO date string
  name: string;
  description: string;
  tags: string[];
  created_by: User;
}

// GET /communities response (array of communities)
export interface Community {
  id: string;
  name: string;
  description: string;
  tags: string[];
  created_by: User;
  created_at: string | null; // can be null
  updated_at: string; // ISO date string
}

export type GetCommunitiesResponse = Community[];
